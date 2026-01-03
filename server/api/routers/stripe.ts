import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import Stripe from 'stripe';
import { getDb } from '../../db-client';
import { stripePayments, masterclassRegistrations, appointments } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '', {
  apiVersion: '2024-12-15.acacia',
});

const STRIPE_SUCCESS_URL = process.env.STRIPE_SUCCESS_URL || 'http://localhost:3000/payment-success';
const STRIPE_CANCEL_URL = process.env.STRIPE_CANCEL_URL || 'http://localhost:3000/payment-cancel';

export const stripeRouter = router({
  /**
   * Créer une session de paiement pour une masterclass
   */
  createMasterclassCheckout: publicProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        companyType: z.string().optional(),
        priceHt: z.number().positive(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Calculer le prix TTC (TVA 8.5%)
        const priceTtc = Math.round(input.priceHt * 1.085 * 100); // en centimes

        // Créer l'enregistrement de paiement Stripe
        const db = getDb();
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
              phone: input.phone,
              companyType: input.companyType,
            }),
          })
          .$returningId();

        // Créer la session Stripe
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: 'eur',
                product_data: {
                  name: `Masterclass #${input.masterclassId}`,
                  description: `Inscription à la masterclass pour ${input.firstName} ${input.lastName}`,
                },
                unit_amount: priceTtc,
              },
              quantity: 1,
            },
          ],
          mode: 'payment',
          customer_email: input.email,
          success_url: `${STRIPE_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: STRIPE_CANCEL_URL,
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
          sessionId: session.id,
          url: session.url,
        };
      } catch (error) {
        console.error('Erreur création session Stripe masterclass:', error);
        throw new Error('Impossible de créer la session de paiement');
      }
    }),

  /**
   * Créer une session de paiement pour un rendez-vous
   */
  createAppointmentCheckout: publicProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        priceHt: z.number().positive(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Calculer le prix TTC (TVA 8.5%)
        const priceTtc = Math.round(input.priceHt * 1.085 * 100); // en centimes

        // Créer l'enregistrement de paiement Stripe
        const db = getDb();
        const [payment] = await db
          .insert(stripePayments)
          .values({
            email: input.email,
            amount: (priceTtc / 100).toString(),
            currency: 'EUR',
            status: 'pending',
            metadata: JSON.stringify({
              type: 'appointment',
              appointmentId: input.appointmentId,
              name: input.name,
              phone: input.phone,
            }),
          })
          .$returningId();

        // Créer la session Stripe
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: 'eur',
                product_data: {
                  name: 'Rendez-vous exploratoire',
                  description: `Rendez-vous pour ${input.name}`,
                },
                unit_amount: priceTtc,
              },
              quantity: 1,
            },
          ],
          mode: 'payment',
          customer_email: input.email,
          success_url: `${STRIPE_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: STRIPE_CANCEL_URL,
          metadata: {
            paymentId: payment.id.toString(),
            type: 'appointment',
            appointmentId: input.appointmentId.toString(),
          },
        });

        // Mettre à jour le paiement avec l'ID de session
        await db
          .update(stripePayments)
          .set({ sessionId: session.id })
          .where(eq(stripePayments.id, payment.id));

        return {
          sessionId: session.id,
          url: session.url,
        };
      } catch (error) {
        console.error('Erreur création session Stripe appointment:', error);
        throw new Error('Impossible de créer la session de paiement');
      }
    }),

  /**
   * Récupérer le statut d'une session de paiement
   */
  getSessionStatus: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      try {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        const db = getDb();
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
