import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../../_core/trpc';
import { appointmentSlots, appointments, stripePayments } from '../../../drizzle/schema';
import { eq, gte, lte, and, asc } from 'drizzle-orm';
import { sendNotificationEmail, sendConfirmationEmail } from '../../email';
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

// Schémas de validation
const getAvailableSlotsSchema = z.object({
  date: z.string().datetime(),
});

const bookAppointmentSchema = z.object({
  slotId: z.number(),
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().optional(),
});

export const appointmentRouter = router({
  // Récupérer les créneaux disponibles pour une date
  getAvailableSlots: publicProcedure
    .input(getAvailableSlotsSchema)
    .query(async ({ ctx, input }) => {
      const date = new Date(input.date);
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const slots = await ctx.db
        .select()
        .from(appointmentSlots)
        .where(
          and(
            gte(appointmentSlots.startTime, startOfDay),
            lte(appointmentSlots.startTime, endOfDay),
            eq(appointmentSlots.isAvailable, 1)
          )
        )
        .orderBy(asc(appointmentSlots.startTime));

      return slots;
    }),

  // Récupérer les créneaux disponibles pour une semaine
  getWeekSlots: publicProcedure
    .input(z.object({ startDate: z.string().datetime() }))
    .query(async ({ ctx, input }) => {
      const startDate = new Date(input.startDate);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 7);

      const slots = await ctx.db
        .select()
        .from(appointmentSlots)
        .where(
          and(
            gte(appointmentSlots.startTime, startDate),
            lte(appointmentSlots.startTime, endDate),
            eq(appointmentSlots.isAvailable, 1)
          )
        )
        .orderBy(asc(appointmentSlots.startTime));

      return slots;
    }),

  // Réserver un créneau
  bookSlot: publicProcedure
    .input(bookAppointmentSchema)
    .mutation(async ({ ctx, input }) => {
      // Vérifier que le créneau existe et est disponible
      const slot = await ctx.db
        .select()
        .from(appointmentSlots)
        .where(eq(appointmentSlots.id, input.slotId))
        .limit(1);

      if (!slot || slot.length === 0 || slot[0].isAvailable !== 1) {
        throw new Error('Créneau non disponible');
      }

      // Créer la réservation
      const appointment = await ctx.db
        .insert(appointments)
        .values({
          slotId: input.slotId,
          name: input.name,
          email: input.email,
          phone: input.phone || null,
          message: input.subject || null,
        });

      // Marquer le créneau comme non disponible
      await ctx.db
        .update(appointmentSlots)
        .set({ isAvailable: 0 })
        .where(eq(appointmentSlots.id, input.slotId));

      // Formater la date et l'heure
      const formattedDateTime = new Date(slot[0].startTime).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      // Envoyer l'email de pré-réservation
      try {
        await sendNotificationEmail(
          `Pré-réservation RDV - ${input.name}`,
          `Nouvelle pré-réservation :\n\nNom : ${input.name}\nEmail : ${input.email}\nCréneau : ${formattedDateTime}\nMessage : ${input.subject || 'Aucun'}\n\nLe lien de paiement sera envoyé manuellement.`,
          `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pré-réservation confirmée</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a; }
    .container { max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header img { max-width: 250px; height: auto; display: block; margin: 0 auto 20px; }
    .header h2 { margin: 0; font-size: 32px; font-weight: bold; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; }
    .btn { display: inline-block; background: #8DC63F; color: white; padding: 16px 36px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; margin: 20px 0; box-shadow: 0 4px 12px rgba(141,198,63,0.3); }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0; }
    .info-box strong { color: #0055A5; }
    .footer { background: #0055A5; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
    .footer a { color: #8DC63F; text-decoration: none; font-weight: bold; }
    .footer .social { margin: 20px 0; }
    .footer .social a { margin: 0 15px; font-size: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="https://3000-icheh9bsx5hzltp2kw4wt-d314c9fc.us1.manus.computer/logo-coloredhighlevelbusinessok.png" alt="High Level Business" />
      <h2>Pré-réservation confirmée !</h2>
    </div>
    <div class="content">
      <p>Bonjour ${input.name},</p>
      <p>Merci ! Votre demande de rendez-vous exploratoire a bien été prise en compte et votre créneau est réservé.</p>
      <p>Voici le récapitulatif de vos informations :</p>
      <div class="info-box">
        <strong>Nom :</strong> ${input.name}<br>
        <strong>Email :</strong> ${input.email}<br>
        <strong>Date et heure choisie :</strong> ${formattedDateTime}<br>
        <strong>Message :</strong> ${input.subject || 'Aucun'}
      </div>
      <p><strong>Prochaines étapes :</strong></p>
      <ul>
        <li>Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures pour valider définitivement votre réservation.</li>
        <li>Dès réception du paiement, je vous enverrai la confirmation finale avec le lien Teams.</li>
      </ul>
      <p>Je traite les demandes dans l'ordre d'arrivée et je reviens vers vous très rapidement.</p>
      <a href="https://highlevel.business/masterclass" class="btn">Voir les Masterclass</a>
    </div>
    <div class="footer">
      <p style="margin: 0 0 20px; font-size: 18px; font-weight: 600;">Prêt.e à passer au niveau supérieur ?</p>
      <a href="https://highlevel.business" style="display: inline-block; background: #8DC63F; color: white; padding: 14px 32px; text-decoration: none; border-radius: 12px; font-weight: bold; margin-bottom: 30px;">Découvrir HighLevel Business</a>
      <div class="social">
        <a href="https://www.instagram.com/highlevelbusinessfr">Instagram</a>
        <a href="https://www.linkedin.com/in/samantha-pierre-leandre/">LinkedIn</a>
      </div>
      <p style="margin: 20px 0 0; opacity: 0.8;">© 2026 HighLevel Business • Tous droits réservés</p>
    </div>
  </div>
</body>
</html>`
        );
      } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email de pré-réservation:', error);
      }

      // Récupérer l'ID de la réservation créée
      const [row] = await ctx.db
        .select({ id: appointments.id })
        .from(appointments)
        .where(eq(appointments.email, input.email))
        .orderBy(asc(appointments.createdAt))
        .limit(1);
      
      if (!row) {
        throw new Error('Appointment inserted but not found');
      }
      
      return {
        success: true,
        appointmentId: row.id,
        slot: slot[0],
      };
    }),

  // Annuler une réservation
  cancelAppointment: publicProcedure
    .input(z.object({ appointmentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Récupérer la réservation
      const appointment = await ctx.db
        .select()
        .from(appointments)
        .where(eq(appointments.id, input.appointmentId))
        .limit(1);

      if (!appointment || appointment.length === 0) {
        throw new Error('Réservation non trouvée');
      }

      // Marquer le créneau comme disponible
      await ctx.db
        .update(appointmentSlots)
        .set({ isAvailable: 1 })
        .where(eq(appointmentSlots.id, appointment[0].slotId));

      // Supprimer la réservation
      await ctx.db
        .delete(appointments)
        .where(eq(appointments.id, input.appointmentId));

      return { success: true };
    }),

  // Lister les réservations (admin)
  listAppointments: publicProcedure
    .query(async ({ ctx }) => {
      const allAppointments = await ctx.db
        .select()
        .from(appointments)
        .orderBy(asc(appointments.createdAt));

      return allAppointments;
    }),

  /**
   * Créer une session de paiement pour un rendez-vous
   */
  createCheckoutSession: publicProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        priceHt: z.number().positive().default(99), // 99€ HT par défaut
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Calculer le prix TTC (TVA 8.5%)
        const priceTtc = Math.round(input.priceHt * 1.085 * 100); // en centimes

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
              type: 'appointment',
              appointmentId: input.appointmentId,
              name: input.name,
              phone: input.phone || '',
            }),
          })
          .$returningId();

        // Créer la session Stripe
        console.log('[DEBUG] process.env.APP_URL =', process.env.APP_URL);
        console.log('[DEBUG] ENV.appUrl =', ENV.appUrl);
        
        const appUrl = getAppUrl();
        const successUrl = `${appUrl}/appointment-success?session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${appUrl}/appointment-cancel`;
        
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
          success_url: successUrl,
          cancel_url: cancelUrl,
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
   * Confirmer le paiement d'un rendez-vous
   */
  confirmPayment: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        // Récupérer le paiement
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, input.sessionId));

        if (!payment) {
          throw new Error('Paiement non trouvé');
        }

        // Vérifier que le paiement est complété
        if (session.payment_status !== 'paid') {
          throw new Error('Paiement non complété');
        }

        // Marquer le paiement comme complété
        await db
          .update(stripePayments)
          .set({ status: 'completed' })
          .where(eq(stripePayments.id, payment.id));

        // Récupérer les métadonnées
        const metadata = JSON.parse(payment.metadata || '{}');

        if (metadata.type === 'appointment') {
          // Récupérer le rendez-vous et le créneau
          const [appointment] = await db
            .select()
            .from(appointments)
            .where(eq(appointments.id, metadata.appointmentId));

          if (!appointment) {
            throw new Error('Rendez-vous non trouvé');
          }

          const [slot] = await db
            .select()
            .from(appointmentSlots)
            .where(eq(appointmentSlots.id, appointment.slotId));

          if (!slot) {
            throw new Error('Créneau non trouvé');
          }

          // Formater la date et l'heure
          const formattedDateTime = new Date(slot.startTime).toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          // Envoyer l'email de confirmation au client
          const clientEmailHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation de rendez-vous</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a; }
    .container { max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header h2 { margin: 0; font-size: 32px; font-weight: bold; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; }
    .btn { display: inline-block; background: #8DC63F; color: white; padding: 16px 36px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; margin: 20px 0; box-shadow: 0 4px 12px rgba(141,198,63,0.3); }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0; }
    .info-box strong { color: #0055A5; }
    .footer { background: #0055A5; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
    .footer a { color: #8DC63F; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Rendez-vous confirmé ! 🎉</h2>
    </div>
    <div class="content">
      <p>Bonjour ${metadata.name},</p>
      <p>Merci pour votre paiement ! Votre rendez-vous exploratoire est maintenant confirmé.</p>
      <p>Voici les détails de votre rendez-vous :</p>
      <div class="info-box">
        <strong>Date et heure :</strong> ${formattedDateTime}<br>
        <strong>Durée :</strong> 45 minutes<br>
        <strong>Montant payé :</strong> ${payment.amount}€
      </div>
      <p><strong>Prochaines étapes :</strong></p>
      <ul>
        <li>Vous recevrez un lien Teams 24 heures avant le rendez-vous</li>
        <li>Un rappel vous sera envoyé 1 heure avant le début</li>
      </ul>
      <p style="font-size: 14px; color: #666;">Si vous avez des questions ou besoin de reprogrammer, n'hésitez pas à nous contacter.</p>
      <p>À bientôt !<br><strong>Samantha</strong></p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 20px; font-size: 18px; font-weight: 600;">Prêt.e à passer au niveau supérieur ?</p>
      <a href="https://highlevel.business" style="display: inline-block; background: #8DC63F; color: white; padding: 14px 32px; text-decoration: none; border-radius: 12px; font-weight: bold; margin-bottom: 30px;">Découvrir HighLevel Business</a>
      <p style="margin: 20px 0 0; opacity: 0.8;">© 2026 HighLevel Business • Tous droits réservés</p>
    </div>
  </div>
</body>
</html>`;

          await sendConfirmationEmail(
            payment.email,
            'Confirmation de votre rendez-vous exploratoire',
            clientEmailHtml
          );

          // Envoyer une notification au propriétaire
          const notificationHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Nouveau rendez-vous confirmé</title>
</head>
<body>
  <h2>Nouveau rendez-vous confirmé</h2>
  <p><strong>Client :</strong> ${metadata.name}</p>
  <p><strong>Email :</strong> ${payment.email}</p>
  <p><strong>Téléphone :</strong> ${metadata.phone || 'Non fourni'}</p>
  <p><strong>Date et heure :</strong> ${formattedDateTime}</p>
  <p><strong>Montant payé :</strong> ${payment.amount}€</p>
  <p><strong>Date de paiement :</strong> ${new Date().toLocaleString('fr-FR')}</p>
</body>
</html>`;

          await sendNotificationEmail(
            `Nouveau rendez-vous confirmé - ${metadata.name}`,
            `Nouveau rendez-vous confirmé`,
            notificationHtml
          );
        }

        return {
          success: true,
          message: 'Paiement confirmé et email envoyé',
        };
      } catch (error) {
        console.error('Erreur confirmation paiement rendez-vous:', error);
        throw new Error('Impossible de confirmer le paiement');
      }
    }),

  // List all appointment requests (for admin prospects page)
  listRequests: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      return await ctx.db.query.appointments.findMany({
        with: { slot: true },
        orderBy: (appointments, { desc }) => [desc(appointments.createdAt)],
      });
    }),
});
