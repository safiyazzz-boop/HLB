// server/api/routers/masterclass.ts
import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../../_core/trpc';
import {
  masterclasses,
  masterclassSessions,
  masterclassRegistrations,
} from '../../../drizzle/schema';
import { and, eq, gte, asc, inArray } from 'drizzle-orm';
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
  listVisible: publicProcedure.query(async ({ ctx }) => {
    const now = new Date();

    // 1) masterclasses visibles
    const mcs = await ctx.db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.isVisible, 1))
      .orderBy(asc(masterclasses.id));

    if (mcs.length === 0) return [];

    const ids = mcs.map((m) => m.id);

    // 2) sessions futures + actives, liées à ces masterclasses
    const sessions = await ctx.db
      .select()
      .from(masterclassSessions)
      .where(
        and(
          inArray(masterclassSessions.masterclassId, ids),
          eq(masterclassSessions.isActive, 1),
          gte(masterclassSessions.startAtUtc, now)
        )
      )
      .orderBy(asc(masterclassSessions.startAtUtc));

    // 3) group by masterclassId
    const byMcId = new Map<number, typeof sessions>();
    for (const s of sessions) {
      const arr = byMcId.get(s.masterclassId) ?? [];
      arr.push(s);
      byMcId.set(s.masterclassId, arr);
    }

    // 4) format identique à ce qu'attend le front (mc.sessions)
    return mcs.map((mc) => ({
      ...mc,
      sessions: byMcId.get(mc.id) ?? [],
    }));
  }),

  getUpcomingSessions: publicProcedure
    .input(z.object({ masterclassId: z.number() }))
    .query(async ({ ctx, input }) => {
      const now = new Date();

      return ctx.db.query.masterclassSessions.findMany({
        where: and(
          eq(masterclassSessions.masterclassId, input.masterclassId),
          eq(masterclassSessions.isActive, 1),
          gte(masterclassSessions.startAtUtc, now)
        ),
        orderBy: (s, { asc }) => [asc(s.startAtUtc)],
      });
    }),

  createCheckoutSession: publicProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        sessionId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [mc] = await ctx.db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, input.masterclassId))
        .limit(1);

      if (!mc) throw new Error('Masterclass non trouvée');
      if (!mc.isVisible) throw new Error('Masterclass non disponible');

      const [session] = await ctx.db
        .select()
        .from(masterclassSessions)
        .where(
          and(
            eq(masterclassSessions.id, input.sessionId),
            eq(masterclassSessions.masterclassId, input.masterclassId),
            eq(masterclassSessions.isActive, 1),
            gte(masterclassSessions.startAtUtc, new Date())
          )
        )
        .limit(1);

      if (!session) throw new Error('Session non disponible');

      const priceCents = mc.priceCents;

      const appUrl = getAppUrl();
      const successUrl = `${appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${appUrl}/masterclass-cancel`;

      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: mc.currency.toLowerCase(),
              product_data: { name: mc.title },
              unit_amount: priceCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        customer_email: input.email,
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          type: 'masterclass',
          masterclassId: input.masterclassId.toString(),
          sessionId: input.sessionId.toString(),
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
        },
      });

      return { url: stripeSession.url, sessionId: stripeSession.id };
    }),

  confirmPayment: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      const stripeSession = await stripe.checkout.sessions.retrieve(input.sessionId);

      if (stripeSession.payment_status !== 'paid') throw new Error('Paiement non complété');

      const metadata = stripeSession.metadata;
      if (!metadata || metadata.type !== 'masterclass') return { ok: true };

      const masterclassId = Number(metadata.masterclassId);
      const sessionId = Number(metadata.sessionId);

      const [mc] = await db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, masterclassId));

      if (!mc) throw new Error('Masterclass non trouvée');

      const [sess] = await db
        .select()
        .from(masterclassSessions)
        .where(eq(masterclassSessions.id, sessionId));

      if (!sess) throw new Error('Session non trouvée');

      // Vérifier si l'email est déjà inscrit à cette session (unicité)
      const [existing] = await db
        .select()
        .from(masterclassRegistrations)
        .where(
          and(
            eq(masterclassRegistrations.email, metadata.email),
            eq(masterclassRegistrations.sessionId, sessionId)
          )
        );

      if (!existing) {
        await db.insert(masterclassRegistrations).values({
          masterclassId: masterclassId,
          sessionId: sessionId,
          firstName: metadata.firstName,
          lastName: metadata.lastName,
          email: metadata.email,
          stripeCheckoutSessionId: input.sessionId,
          status: 'confirmed',
        });
      }

      const meetingUrl = sess.meetingUrl || 'https://teams.microsoft.com';

      await sendConfirmationEmail(
        metadata.email,
        `Confirmation d'inscription - ${mc.title}`,
        `<p>Votre inscription est confirmée.</p><p>Lien de la session: <a href="${meetingUrl}">${meetingUrl}</a></p>`
      );

      return { ok: true };
    }),

  // List all masterclass registrations (for admin prospects page)
  listRegistrations: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      return await ctx.db.query.masterclassRegistrations.findMany({
        with: { session: true },
        orderBy: (registrations, { desc }) => [desc(registrations.createdAt)],
      });
    }),
});
