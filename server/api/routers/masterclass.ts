import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import { masterclassRegistrations, masterclasses, stripePayments } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';
import Stripe from 'stripe';
import { getDb } from '../../db';
import { ENV } from '../../_core/env';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '');

// Helper pour obtenir l'URL de l'app
function getAppUrl() {
  const url = ENV.appUrl;
  if (!url) throw new Error('APP_URL is missing');
  return url.replace(/\/$/, ''); // enlève un éventuel slash final
}

// Log au démarrage
console.log('[boot] APP_URL =', ENV.appUrl);

export const masterclassRouter = router({
  getMasterclasses: publicProcedure.query(async ({ ctx }) => {
    return await ctx.db.select().from(masterclasses);
  }),

  createCheckoutSession: publicProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        phone: z.string().optional(),
        email: z.string().email(),
        companyType: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Vérifier les places disponibles
      const masterclass = await ctx.db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, input.masterclassId))
        .limit(1);

      if (!masterclass[0]) {
        throw new Error('Masterclass not found');
      }

      if (masterclass[0].placesAvailable! <= 0) {
        throw new Error('Plus de places disponibles');
      }

      // Calculer le prix TTC (TVA 8.5%)
      const priceHt = Number(masterclass[0].priceHt);
      const priceTtc = Math.round(priceHt * 1.085 * 100); // en centimes

      // Créer l'enregistrement de paiement Stripe
      const db = await getDb();
      const [payment] = await db
        .insert(stripePayments)
        .values({
          email: input.email,
          amount: (priceTtc / 100).toString(),
          currency: 'EUR',
          status: 'pending',
          metadata: JSON.stringify({
            type: 'masterclass',
            masterclassId: input.masterclassId,
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone || '',
            companyType: input.companyType || '',
          }),
        })
        .$returningId();

      // Créer la session Stripe
      console.log('[DEBUG] process.env.APP_URL =', process.env.APP_URL);
      console.log('[DEBUG] ENV.appUrl =', ENV.appUrl);
      
      const appUrl = getAppUrl();
      const successUrl = `${appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${appUrl}/masterclass-cancel`;
      
      console.log('[stripe] APP_URL =', appUrl);
      console.log('[stripe] success_url =', successUrl);
      console.log('[stripe] cancel_url =', cancelUrl);
      console.log('[stripe] Full config:', { appUrl, successUrl, cancelUrl, nodeEnv: process.env.NODE_ENV });
      
      console.log('[stripe] Creating session with:', { successUrl, cancelUrl });
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'eur',
              product_data: {
                name: masterclass[0].title,
                description: `Masterclass pour ${input.firstName} ${input.lastName}`,
              },
              unit_amount: priceTtc,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        customer_email: input.email,
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          paymentId: payment.id.toString(),
          type: 'masterclass',
          masterclassId: input.masterclassId.toString(),
        },
      });

      // Mettre à jour le paiement avec l'ID de session
      await db
        .update(stripePayments)
        .set({ sessionId: session.id })
        .where(eq(stripePayments.id, payment.id));

      return { 
        url: session.url,
        sessionId: session.id,
      };
    }),

  /**
   * Vérifier le statut d'une session de paiement
   */
  getSessionStatus: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      try {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        const db = await getDb();
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, input.sessionId));

        return {
          status: session.payment_status,
          paymentStatus: payment?.status,
          email: session.customer_email,
        };
      } catch (error) {
        console.error('Erreur récupération statut session:', error);
        throw new Error('Impossible de récupérer le statut de paiement');
      }
    }),
});
