import { z } from 'zod';
import { sql, eq, gte, lte, lt, and, asc, isNull } from 'drizzle-orm';
import { publicProcedure, router } from '../../_core/trpc';
import { appointmentSlots, appointments, stripePayments } from '../../../drizzle/schema';
import { sendNotificationEmail, sendConfirmationEmail } from '../../email';
import { generateTeamsMeetingLink } from '../../_core/teams';
import { formatInTimeZone } from '../../utils/datetime';
import { toMysqlDateTimeUTC } from '../../utils/datetime';
import Stripe from 'stripe';
import { getDb } from '../../db';
import { ENV } from '../../_core/env';

const BUSINESS_TZ = 'America/Martinique';

/**
 * TIMEZONE ARCHITECTURE
 * 
 * All appointment slots are stored in UTC in the database.
 * Business timezone: America/Martinique (UTC-4).
 * 
 * When querying slots for a business day:
 * - Input date is in Martinique local time (e.g., "2026-01-05")
 * - Convert to UTC range: 00:00 MTQ = 04:00 UTC
 * - Query: [2026-01-05T04:00:00Z, 2026-01-06T04:00:00Z)
 * 
 * When displaying times to users:
 * - Use Intl.DateTimeFormat with timeZone: "America/Martinique"
 * - This automatically converts UTC timestamps to local display
 * 
 * This ensures consistency across slot availability, emails, and integrations.
 */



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
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date format must be YYYY-MM-DD'),
});

const bookAppointmentSchema = z.object({
  slotId: z.number(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  companyType: z.string().optional(),
  subject: z.string().optional(),
  clientTimezone: z.string().optional(), // Fuseau horaire du client
});

export const appointmentRouter = router({
  // Query pour récupérer les rendez-vous nécessitant un rappel 24h
  getAppointmentsNeeding24hReminder: publicProcedure
    .input(
      z.object({
        now: z.string().datetime().optional(), // pour tester
        windowMinutes: z.number().int().min(1).max(60).default(5),
      })
    )
    .query(async ({ ctx, input }) => {
      const now = input.now ? new Date(input.now) : new Date();
      const from = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const to = new Date(from.getTime() + input.windowMinutes * 60 * 1000);

      // Convertir en format MySQL DATETIME string (UTC) pour comparaison fiable
      const pad = (n: number) => String(n).padStart(2, '0');
      const toMysqlDateTime = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
      
      const fromStr = toMysqlDateTime(from);
      const toStr = toMysqlDateTime(to);

      console.log('[getAppointmentsNeeding24hReminder] now:', now.toISOString());
      console.log('[getAppointmentsNeeding24hReminder] from:', fromStr);
      console.log('[getAppointmentsNeeding24hReminder] to:', toStr);

      const rows = await ctx.db
        .select({
          appointmentId: appointments.id,
          name: appointments.name,
          email: appointments.email,
          message: appointments.message,
          slotId: appointments.slotId,
          slotStartTime: appointmentSlots.startTime,
          slotEndTime: appointmentSlots.endTime,
        })
        .from(appointments)
        .innerJoin(appointmentSlots, eq(appointments.slotId, appointmentSlots.id))
        .where(
          and(
            isNull(appointments.reminder24hSentAt),
            gte(appointmentSlots.startTime, fromStr),
            lt(appointmentSlots.startTime, toStr)
          )
        )
        .orderBy(asc(appointmentSlots.startTime));

      console.log('[getAppointmentsNeeding24hReminder] found:', rows.length);
      return rows;
    }),

  // Récupérer les créneaux disponibles pour une plage de dates
  getSlotsInRange: publicProcedure
    .input(
      z.object({
        from: z.string().datetime(),
        to: z.string().datetime(),
      })
    )
    .query(async ({ ctx, input }) => {
      console.log('[getSlotsInRange] input', input);
      const from = new Date(input.from);
      const to = new Date(input.to);
      console.log('[getSlotsInRange] from/to', from.toISOString(), to.toISOString());
      const fromStr = toMysqlDateTimeUTC(from);
      const toStr = toMysqlDateTimeUTC(to);
      console.log('[getSlotsInRange] fromStr/toStr', fromStr, toStr);

      // Comptage SQL pour diagnostic
      const [cnt] = await ctx.db
        .select({
          c: sql<number>`count(*)`,
        })
        .from(appointmentSlots)
        .where(
          and(
            eq(appointmentSlots.isAvailable, 1),
            gte(appointmentSlots.startTime, fromStr),
            lt(appointmentSlots.startTime, toStr)
          )
        );
      console.log('[getSlotsInRange] count(*) =', cnt?.c);

      const slots = await ctx.db
        .select({
          id: appointmentSlots.id,
          startTime: appointmentSlots.startTime,
          endTime: appointmentSlots.endTime,
          isAvailable: appointmentSlots.isAvailable,
        })
        .from(appointmentSlots)
        .where(
          and(
            eq(appointmentSlots.isAvailable, 1),
            gte(appointmentSlots.startTime, fromStr),
            lt(appointmentSlots.startTime, toStr)
          )
        )
        .orderBy(asc(appointmentSlots.startTime));

      console.log('[getSlotsInRange] returned', slots.length);
      return slots;
    }),

  // Récupérer les créneaux disponibles pour une date
  getAvailableSlots: publicProcedure
    .input(getAvailableSlotsSchema)
    .query(async ({ ctx, input }) => {
      const [y, m, d] = input.date.split('-').map(Number);
      const startOfDay = new Date(Date.UTC(y, m - 1, d, 4, 0, 0));
      const endOfDay = new Date(Date.UTC(y, m - 1, d + 1, 4, 0, 0));
      const startStr = toMysqlDateTimeUTC(startOfDay);
      const endStr = toMysqlDateTimeUTC(endOfDay);

      console.log('[getAvailableSlots] input.date:', input.date);
      console.log('[getAvailableSlots] range:', startOfDay.toISOString(), '-', endOfDay.toISOString());
      console.log('[getAvailableSlots] rangeStr:', startStr, '-', endStr);

      const slots = await ctx.db
        .select()
        .from(appointmentSlots)
        .where(
          and(
            gte(appointmentSlots.startTime, startStr),
            lt(appointmentSlots.startTime, endStr),
            eq(appointmentSlots.isAvailable, 1)
          )
        )
        .orderBy(asc(appointmentSlots.startTime));

      console.log('[getAvailableSlots] found', slots.length, 'slots');
      return slots;
    }),

  // Récupérer les créneaux disponibles pour une semaine
  getWeekSlots: publicProcedure
    .input(z.object({ startDate: z.string().datetime() }))
    .query(async ({ ctx, input }) => {
      const startDate = new Date(input.startDate);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 7);
      const startStr = toMysqlDateTimeUTC(startDate);
      const endStr = toMysqlDateTimeUTC(endDate);

      const slots = await ctx.db
        .select()
        .from(appointmentSlots)
        .where(
          and(
            gte(appointmentSlots.startTime, startStr),
            lte(appointmentSlots.startTime, endStr),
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
      const fullName = `${input.firstName ?? ""} ${input.lastName ?? ""}`.trim();

      await ctx.db.insert(appointments).values({
        slotId: input.slotId,
        name: fullName,
        email: input.email,
        subject: input.subject || null,
        clientTimezone: input.clientTimezone || null,
      });

      // Marquer le créneau comme non disponible
      await ctx.db
        .update(appointmentSlots)
        .set({ isAvailable: 0 })
        .where(eq(appointmentSlots.id, input.slotId));

      // Formater la date et l'heure en Martinique (source de vérité métier)
      const formattedDateTime = formatInTimeZone(slot[0].startTime, BUSINESS_TZ);
      
      // Formater aussi pour le client (si timezone fourni)
      const clientTz = input.clientTimezone || BUSINESS_TZ;
      const formattedDateTimeForClient = formatInTimeZone(slot[0].startTime, clientTz);

      // Envoyer l'email de pré-réservation
      try {
        await sendNotificationEmail({
          to: [process.env.ADMIN_EMAIL!, process.env.SAMANTHA_EMAIL!],
          subject: `Pré-réservation RDV - ${fullName}`,
          html:
          `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pré-réservation confirmée</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #f9f9f9; }
    .header { background: linear-gradient(135deg, #004c85 0%, #0087b2 100%); color: white; padding: 40px 20px; text-align: center; }
    .content { background-color: white; padding: 40px 30px; }
    .content h1 { color: #004c85; font-size: 28px; margin: 0 0 20px 0; }
    .content p { color: #555; margin-bottom: 15px; font-size: 16px; }
    .cta-button { display: inline-block; background-color: #379a00; color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; margin: 30px 0; }
    .info-box { background-color: #f5f5f5; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #004c85; }
    .info-box strong { color: #004c85; }
    .info-box p { margin: 8px 0; color: #555; }
    .footer { background-color: #004c85; color: white; padding: 30px 20px; text-align: center; font-size: 14px; }
    .footer a { color: #00c4ea; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0; font-size: 32px; font-weight: bold;">Pré-réservation confirmée ! 🎉</h2>
    </div>
    
    <div class="content">
      <h1>Merci ${input.firstName} !</h1>
      
      <p>Votre demande de rendez-vous exploratoire a bien été prise en compte et votre créneau est réservé.</p>
      
      <p>Voici le récapitulatif de vos informations :</p>
      
      <div class="info-box">
        <p><strong>Nom :</strong> ${fullName}</p>
        <p><strong>Email :</strong> ${input.email}</p>
        <p><strong>Type d'entreprise :</strong> ${input.companyType || 'Non spécifié'}</p>
        <p><strong>Date et heure choisie :</strong> ${formattedDateTime}</p>
        <p><strong>Sujet :</strong> ${input.subject || 'Aucun'}</p>
      </div>
      
      <p><strong>Prochaines étapes :</strong></p>
      <ul>
        <li>Je vais personnellement vous envoyer le lien de paiement sécurisé dans les prochaines heures pour valider définitivement votre réservation.</li>
        <li>Dès réception du paiement, je vous enverrai la confirmation finale avec le lien Teams.</li>
      </ul>
      
      <p>Je traite les demandes dans l'ordre d'arrivée et je reviens vers vous très rapidement.</p>
      
      <p style="text-align: center;">
        <a href="https://highlevel.business/masterclass" class="cta-button">Voir les Masterclass</a>
      </p>
      
      <p style="color: #999; font-size: 14px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
        <strong>Besoin d'aller plus loin ?</strong><br>
        Découvrez nos services d'optimisation fiscale et de financement d'entreprise.
      </p>
    </div>
    
    <div class="footer">
      <p style="margin: 0; margin-bottom: 15px;"><strong>High Level Business</strong></p>
      <p style="margin: 0; margin-bottom: 10px; color: #ccc; font-size: 13px;">Conseil en optimisation fiscale et financement d'entreprise</p>
      <p style="margin: 0;">
        <a href="mailto:direction@highlevel.business">direction@highlevel.business</a> | 
        <a href="tel:+33749028341">+33 7 49 02 83 41</a>
      </p>
    </div>
  </div>
</body>
</html>`
        });
      } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email de pré-réservation:', error);
      }

      // Envoyer l'email de confirmation au CLIENT
      try {
        const clientTzLabel = input.clientTimezone || 'UTC';
        await sendNotificationEmail({
          to: input.email,
          subject: 'Pré-réservation reçue — High Level Business',
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.5;">
              <h2>Pré-réservation reçue ✅</h2>
              <p>Bonjour ${input.firstName},</p>

              <p>Nous avons bien reçu votre demande de rendez-vous.</p>

              <p><b>Date & heure :</b> ${formattedDateTimeForClient}</p>
              <p style="color:#666;font-size:12px;margin-top:-8px;">Heure locale : ${clientTzLabel}</p>

              <p><b>Sujet :</b> ${input.subject ?? '—'}</p>

              <hr style="margin:16px 0;" />

              <p><b>Prochaines étapes</b></p>
              <ol>
                <li>Vous recevrez un lien de paiement Stripe par email.</li>
                <li>Après paiement, nous vous confirmerons le rendez-vous et vous recevrez le lien visio (Teams).</li>
              </ol>

              <p style="color:#666;font-size:12px;">Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>
            </div>
          `,
        });
      } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email client:', error);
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
        const res = await db.insert(stripePayments).values({
          email: input.email,
          amount: (priceTtc / 100).toString(),
          currency: "EUR",
          status: "pending",
          metadata: JSON.stringify({
            type: "appointment",
            appointmentId: input.appointmentId,
            name: input.name,
            phone: input.phone || "",
          }),
        });

        const paymentId = Number((res as any).insertId);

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
            paymentId: paymentId.toString(),
            type: 'appointment',
            appointmentId: input.appointmentId.toString(),
          },
        });

        // Mettre à jour le paiement avec l'ID de session
        await db
          .update(stripePayments)
          .set({ sessionId: session.id })
          .where(eq(stripePayments.id, paymentId));

        return {
          sessionId: session.id,
          url: session.url,
        };
      } catch (error) {
        console.error('Erreur création session Stripe appointment:', error);
        throw new Error('Impossible de créer la session de paiement');
      }
    }),
});
