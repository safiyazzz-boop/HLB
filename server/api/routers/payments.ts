import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import {
  masterclasses,
  masterclassSessions,
  masterclassRegistrations,
} from '../../../drizzle/schema';
import { and, eq, gte, count } from 'drizzle-orm';
import { getStripe } from '../../services/stripe';
import { ENV } from '../../_core/env';

function getAppUrl() {
  const url = ENV.appUrl;
  if (!url) throw new Error('APP_URL is missing');
  return url.replace(/\/$/, '');
}

export const paymentsRouter = router({
  createMasterclassCheckout: publicProcedure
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
      const stripe = await getStripe();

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

      // Vérifier la capacité
      const registrationCount = await ctx.db
        .select({ count: count() })
        .from(masterclassRegistrations)
        .where(eq(masterclassRegistrations.sessionId, input.sessionId));

      const currentCount = registrationCount[0]?.count || 0;
      if (currentCount >= session.capacity) {
        throw new Error('Session complète');
      }

      const priceCents = mc.priceCents;
      // Ajouter 8,5% de TVA
      const vatRate = 0.085;
      const priceTtcCents = Math.round(priceCents * (1 + vatRate));

      const appUrl = getAppUrl();
      const successUrl = `${appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${appUrl}/masterclass-cancel`;

      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: mc.currency.toLowerCase(),
              product_data: {
                name: mc.title,
                description: mc.description || undefined,
              },
              unit_amount: priceTtcCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        customer_email: input.email,
        metadata: {
          masterclassId: input.masterclassId.toString(),
          sessionId: input.sessionId.toString(),
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
        },
      });

      return { url: stripeSession.url };
    }),
});
