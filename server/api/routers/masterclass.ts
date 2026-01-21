// server/api/routers/masterclass.ts
import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import {
  masterclasses,
  masterclassSessions,
  masterclassRegistrations,
  stripePayments,
} from '../../../drizzle/schema';
import { and, eq, gt } from 'drizzle-orm';
import Stripe from 'stripe';
import { getDb } from '../../db';
import { ENV } from '../../_core/env';
import { sendConfirmationEmail } from '../../email';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '');

function getAppUrl() {
  const url = ENV.appUrl;
  if (!url) throw new Error('APP_URL is missing');
  return url.replace(/\/$/, '');
}

export const masterclassRouter = router({
  getMasterclasses: publicProcedure.query(async ({ ctx }) => {
    const now = new Date();

    const rows = await ctx.db.query.masterclasses.findMany({
      where: eq(masterclasses.visible, 1),
      with: {
        sessions: {
          where: and(gt(masterclassSessions.startAtUtc, now), eq(masterclassSessions.isActive, 1)),
          orderBy: (s, { asc }) => [asc(s.startAtUtc)],
        },
      },
      orderBy: (m, { asc }) => [asc(m.id)],
    });

    return rows.filter((m) => (m.sessions?.length ?? 0) > 0);
  }),

  createCheckoutSession: publicProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        sessionId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        phone: z.string().optional(),
        email: z.string().email(),
        companyType: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [mc] = await ctx.db.select().from(masterclasses).where(eq(masterclasses.id, input.masterclassId)).limit(1);
      if (!mc) throw new Error('Masterclass non trouvée');

      const [session] = await ctx.db
        .select()
        .from(masterclassSessions)
        .where(and(eq(masterclassSessions.id, input.sessionId), eq(masterclassSessions.masterclassId, input.masterclassId)))
        .limit(1);

      if (!session) throw new Error('Session non trouvée');
      if (session.isActive !== 1) throw new Error('Session inactive');

      if ((session.placesAvailable ?? 0) <= 0) throw new Error('Plus de places disponibles');

      const priceHt = Number(mc.priceHt);
      const priceTtcCents = Math.round(priceHt * 1.085 * 100);

      const db = await getDb();
      const [payment] = await db.insert(stripePayments).values({
        email: input.email,
        amount: (priceTtcCents / 100).toString(),
        currency: 'EUR',
        status: 'pending',
        metadata: JSON.stringify({
          type: 'masterclass',
          masterclassId: input.masterclassId,
          sessionId: input.sessionId,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone || '',
          companyType: input.companyType || '',
        }),
      }).$returningId();

      const appUrl = getAppUrl();
      const successUrl = `${appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${appUrl}/masterclass-cancel`;

      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'eur',
            product_data: { name: mc.title },
            unit_amount: priceTtcCents,
          },
          quantity: 1,
        }],
        mode: 'payment',
        customer_email: input.email,
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          paymentId: payment.id.toString(),
          type: 'masterclass',
          masterclassId: input.masterclassId.toString(),
          sessionId: input.sessionId.toString(),
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone || '',
        },
      });

      await db.update(stripePayments).set({ sessionId: stripeSession.id }).where(eq(stripePayments.id, payment.id));
      return { url: stripeSession.url, sessionId: stripeSession.id };
    }),

  confirmPayment: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      const stripeSession = await stripe.checkout.sessions.retrieve(input.sessionId);

      const [payment] = await db.select().from(stripePayments).where(eq(stripePayments.sessionId, input.sessionId));
      if (!payment) throw new Error('Paiement non trouvé');
      if (stripeSession.payment_status !== 'paid') throw new Error('Paiement non complété');

      await db.update(stripePayments).set({ status: 'completed' }).where(eq(stripePayments.id, payment.id));

      const meta = JSON.parse(payment.metadata || '{}');
      if (meta.type !== 'masterclass') return { ok: true };

      const [mc] = await db.select().from(masterclasses).where(eq(masterclasses.id, meta.masterclassId));
      if (!mc) throw new Error('Masterclass non trouvée');

      const [sess] = await db
        .select()
        .from(masterclassSessions)
        .where(eq(masterclassSessions.id, meta.sessionId));

      if (!sess) throw new Error('Session non trouvée');

      const [existing] = await db
        .select()
        .from(masterclassRegistrations)
        .where(and(eq(masterclassRegistrations.email, payment.email), eq(masterclassRegistrations.sessionId, meta.sessionId)));

      if (!existing) {
        await db.insert(masterclassRegistrations).values({
          masterclassId: meta.masterclassId,
          sessionId: meta.sessionId,
          firstName: meta.firstName,
          lastName: meta.lastName,
          email: payment.email,
          phone: meta.phone || null,
          companyType: meta.companyType || null,
          status: 'confirmed',
        });

        await db
          .update(masterclassSessions)
          .set({ placesAvailable: Math.max((sess.placesAvailable ?? 0) - 1, 0) })
          .where(eq(masterclassSessions.id, meta.sessionId));
      }

      const teamsLink = sess.teamsLink || 'https://teams.microsoft.com';

      await sendConfirmationEmail(
        payment.email,
        `Confirmation d'inscription - ${mc.title}`,
        `<p>Votre inscription est confirmée.</p><p>Lien Teams: <a href="${teamsLink}">${teamsLink}</a></p>`
      );

      return { ok: true };
    }),
});
