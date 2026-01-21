// server/api/routers/payments.ts
import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import {
  masterclasses,
  masterclassSessions,
  masterclassRegistrations,
} from '../../../drizzle/schema';
import { and, eq, gte } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { ENV } from '../../_core/env';

// Lazy Stripe initialization
function getStripe() {
  const Stripe = require('stripe');
  return new Stripe.default(process.env.STRIPE_CLE_SECRETE || '', {
    apiVersion: '2023-10-16',
  });
}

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
      const now = new Date();

      // Sécurité: vérifier que la session existe et est disponible
      const [session] = await ctx.db
        .select()
        .from(masterclassSessions)
        .where(
          and(
            eq(masterclassSessions.id, input.sessionId),
            eq(masterclassSessions.masterclassId, input.masterclassId),
            eq(masterclassSessions.isActive, 1),
            gte(masterclassSessions.startAtUtc, now)
          )
        )
        .limit(1);

      if (!session) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Session non disponible',
        });
      }

      // Vérifier que la masterclass existe et est visible
      const [mc] = await ctx.db
        .select()
        .from(masterclasses)
        .where(
          and(
            eq(masterclasses.id, input.masterclassId),
            eq(masterclasses.isVisible, 1)
          )
        )
        .limit(1);

      if (!mc) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Masterclass non disponible',
        });
      }

      // Vérifier les places disponibles
      if (session.placesAvailable <= 0) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Plus de places disponibles',
        });
      }

      const stripe = getStripe();
      const appUrl = getAppUrl();

      const checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: mc.currency.toLowerCase(),
              product_data: {
                name: mc.title,
                description: mc.subtitle || mc.description,
              },
              unit_amount: mc.priceCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        customer_email: input.email,
        success_url: `${appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/masterclass-cancel`,
        metadata: {
          type: 'masterclass',
          masterclassId: input.masterclassId.toString(),
          sessionId: input.sessionId.toString(),
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
        },
      });

      return {
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
      };
    }),

  confirmPayment: publicProcedure
    .input(z.object({ checkoutSessionId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const stripe = getStripe();

      // Récupérer la session Stripe
      const stripeSession = await stripe.checkout.sessions.retrieve(input.checkoutSessionId);

      if (stripeSession.payment_status !== 'paid') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Paiement non complété',
        });
      }

      const metadata = stripeSession.metadata;
      if (!metadata || metadata.type !== 'masterclass') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Métadonnées invalides',
        });
      }

      const masterclassId = Number(metadata.masterclassId);
      const sessionId = Number(metadata.sessionId);

      // Vérifier que la masterclass et la session existent
      const [mc] = await ctx.db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, masterclassId))
        .limit(1);

      if (!mc) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Masterclass non trouvée',
        });
      }

      const [sess] = await ctx.db
        .select()
        .from(masterclassSessions)
        .where(eq(masterclassSessions.id, sessionId))
        .limit(1);

      if (!sess) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Session non trouvée',
        });
      }

      // Vérifier l'unicité email + session
      const [existing] = await ctx.db
        .select()
        .from(masterclassRegistrations)
        .where(
          and(
            eq(masterclassRegistrations.email, metadata.email),
            eq(masterclassRegistrations.sessionId, sessionId)
          )
        )
        .limit(1);

      if (existing) {
        // L'inscription existe déjà, c'est OK (idempotent)
        return { ok: true, alreadyRegistered: true };
      }

      // Créer l'inscription
      await ctx.db.insert(masterclassRegistrations).values({
        masterclassId: masterclassId,
        sessionId: sessionId,
        firstName: metadata.firstName,
        lastName: metadata.lastName,
        email: metadata.email,
        stripeCheckoutSessionId: input.checkoutSessionId,
        status: 'confirmed',
      });

      // Décrémenter les places disponibles
      await ctx.db
        .update(masterclassSessions)
        .set({
          placesAvailable: Math.max(0, (sess.placesAvailable || 0) - 1),
        })
        .where(eq(masterclassSessions.id, sessionId));

      return { ok: true, alreadyRegistered: false };
    }),
});
