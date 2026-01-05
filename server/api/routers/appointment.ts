import { z } from 'zod';
import { sql, eq, gte, lte, lt, and, asc, isNull } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import type { ResultSetHeader } from 'mysql2';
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

  // Vérifier si un slot est toujours dispo (anti-stale)
  getSlotById: publicProcedure
    .input(z.object({ slotId: z.number() }))
    .query(async ({ ctx, input }) => {
      const slot = await ctx.db
        .select({
          id: appointmentSlots.id,
          startTime: appointmentSlots.startTime,
          endTime: appointmentSlots.endTime,
          isAvailable: appointmentSlots.isAvailable,
        })
        .from(appointmentSlots)
        .where(eq(appointmentSlots.id, input.slotId))
        .limit(1);

      if (!slot.length) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: `Slot introuvable (id=${input.slotId}).`,
        });
      }

      return slot[0];
    }),

  // Réserver un créneau
  bookSlot: publicProcedure
    .input(bookAppointmentSchema)
    .mutation(async ({ ctx, input }) => {
      const fullName = `${input.firstName ?? ""} ${input.lastName ?? ""}`.trim();
      let slot: any = null;

      let appointmentId: number | null = null;

      // Transaction atomique avec update conditionnel
      await ctx.db.transaction(async (tx) => {
        // 1) Lock atomique : on met le slot à 0 seulement s'il est encore dispo (isAvailable=1)
        const res = await tx
          .update(appointmentSlots)
          .set({ isAvailable: 0 })
          .where(
            and(
              eq(appointmentSlots.id, input.slotId),
              eq(appointmentSlots.isAvailable, 1)
            )
          );

        // drizzle + mysql2: res est souvent un ResultSetHeader
        const affected = (res as unknown as ResultSetHeader).affectedRows ?? 0;
        console.log('[bookSlot] slotId', input.slotId, 'affectedRows', affected);

        if (affected === 0) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Ce créneau n'est plus disponible. Merci d'en choisir un autre.",
          });
        }

        // 2) Récupérer les infos du slot pour les emails
        const slotData = await tx
          .select()
          .from(appointmentSlots)
          .where(eq(appointmentSlots.id, input.slotId))
          .limit(1);

        if (!slotData || slotData.length === 0) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Impossible de récupérer les informations du créneau.",
          });
        }

        slot = slotData[0];
        console.log('[bookSlot] slot after update', { id: slot.id, isAvailable: slot.isAvailable, startTime: slot.startTime });

        // 3) Créer la pré-réservation
        const insertResult = await tx
          .insert(appointments)
          .values({
            slotId: input.slotId,
            name: fullName,
            email: input.email,
            subject: input.subject || null,
            clientTimezone: input.clientTimezone || null,
          });

        // Récupérer l'ID inséré (MySQL LAST_INSERT_ID)
        const [idRow] = await tx.execute(
          sql`SELECT LAST_INSERT_ID() as id`
        ) as any;
        appointmentId = idRow?.id ?? null;
      });

      // Formater la date et l'heure en Martinique (source de vérité métier)
      const formattedDateTime = formatInTimeZone(slot!.startTime, BUSINESS_TZ);
      
      // Formater aussi pour le client (si timezone fourni)
      const clientTz = input.clientTimezone || BUSINESS_TZ;
      const formattedDateTimeForClient = formatInTimeZone(slot!.startTime, clientTz);


      // Envoyer l'email de pré-réservation (admin + Samantha)
      try {
                const adminEmailHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nouvelle pré-réservation - RDV</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background: #f8fafc;
      margin: 0;
      padding: 20px;
      color: #1a1a1a;
    }
    .email-container {
      max-width: 620px;
      margin: 40px auto;
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 6px 24px rgba(0,0,0,0.1);
    }
    .header {
      background: #0055A5;
      color: white;
      padding: 50px 30px;
      text-align: center;
    }
    .header-logo {
      width: 120px;
      height: 36px;
      margin: 0 auto 20px;
    }
    .header-logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .header h1 {
      margin: 0;
      font-size: 32px;
      font-weight: bold;
    }
    .content {
      padding: 40px 30px;
      font-size: 16px;
      line-height: 1.6;
    }
    .content h2 {
      color: #0055A5;
      font-size: 20px;
      margin: 24px 0 16px 0;
    }
    .content p {
      margin-bottom: 16px;
      color: #555;
    }
    .info-box {
      background: #f0f9ff;
      border-left: 4px solid #00D4B5;
      padding: 24px;
      margin: 24px 0;
      border-radius: 0 12px 12px 0;
    }
    .info-box strong {
      color: #0055A5;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid rgba(0,85,165,0.1);
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label {
      font-weight: 600;
      color: #0055A5;
    }
    .detail-value {
      color: #555;
    }
    .footer {
      background: #1e4b80;
      color: white;
      padding: 40px 30px;
      text-align: center;
      font-size: 13px;
    }
    .footer-cta {
      margin-bottom: 24px;
    }
    .footer-cta p {
      margin: 0 0 16px;
      font-size: 15px;
      font-weight: 600;
    }
    .footer-logo {
      width: 320px;
      height: 96px;
      margin: 16px auto;
    }
    .footer-logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .footer-sections {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin: 24px 0;
      padding: 24px 0;
      border-top: 1px solid rgba(255,255,255,0.2);
      border-bottom: 1px solid rgba(255,255,255,0.2);
    }
    .footer-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .footer-section a {
      color: white;
      text-decoration: none;
      font-size: 13px;
      margin-bottom: 10px;
    }
    .social-icons {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .social-icons a {
      display: inline-flex;
      width: 32px;
      height: 32px;
      align-items: center;
      justify-content: center;
      background: transparent;
      border-radius: 0;
      margin: 0;
    }
    .social-icons svg {
      width: 20px;
      height: 20px;
    }
    .footer-bottom {
      text-align: center;
      padding-top: 16px;
      font-size: 11px;
      opacity: 0.85;
    }
    .footer-bottom p {
      margin: 6px 0;
    }
    .footer-bottom a {
      color: white;
      text-decoration: none;
    }
    @media (max-width: 600px) {
      .content, .header, .footer {
        padding: 24px 20px;
      }
      .footer-sections {
        grid-template-columns: 1fr;
        gap: 20px;
      }
      .header h1 {
        font-size: 24px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- HEADER -->
    <div class="header">
      <div class="header-logo">
        <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/vUTJVTuOrVAuBzxg.png" alt="High Level Business" />
      </div>
      <h1>Nouvelle pré-réservation 📋</h1>
    </div>
    
    <!-- CONTENT -->
    <div class="content">
      <h2>Détails du contact</h2>
      <div class="info-box">
        <div class="detail-row">
          <span class="detail-label">Nom</span>
          <span class="detail-value">${fullName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Email</span>
          <span class="detail-value">${input.email}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Téléphone</span>
          <span class="detail-value">${input.phone || 'Non fourni'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Type d'entreprise</span>
          <span class="detail-value">${input.companyType || 'Non spécifié'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Sujet</span>
          <span class="detail-value">${input.subject || 'Non spécifié'}</span>
        </div>
      </div>
      
      <h2>Rendez-vous</h2>
      <div class="info-box">
        <div class="detail-row">
          <span class="detail-label">Date et heure</span>
          <span class="detail-value">${formattedDateTime}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Durée</span>
          <span class="detail-value">45 minutes</span>
        </div>
      </div>
      
      <p style="color: #666; font-size: 14px; margin-top: 24px;">
        <strong>Statut :</strong> Pré-réservation confirmée. En attente de paiement et confirmation.
      </p>
    </div>
    
    <!-- FOOTER -->
    <div class="footer">
      <!-- CTA Section -->
      <div class="footer-cta">
        <p>Prêt.e à passer au niveau supérieur ?</p>
        <div class="footer-logo">
          <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/yklAgMgjdlSWifbK.png" alt="High Level Business" />
        </div>
      </div>
      
      <!-- Contact & Social -->
      <div class="footer-sections">
        <div class="footer-section">
          <a href="mailto:samantha@highlevel.business">Envoyer un message</a>
          <a href="https://calendly.com/samantha">Prendre rendez-vous</a>
        </div>
        
        <div class="footer-section">
          <div class="social-icons">
            <a href="https://www.instagram.com/highlevelbusinessfr" title="Instagram">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-3.259-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/samantha-pierre-leandre/" title="LinkedIn">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.004 1.418-.103.249-.129.597-.129.946v5.441h-3.554s.05-8.736 0-9.646h3.554v1.348c-.009.015-.021.029-.033.042h.033v-.042c.537-.827 1.585-2.001 3.86-2.001 2.814 0 4.922 1.84 4.922 5.792v4.509zM5.337 8.855c-1.144 0-1.915-.758-1.915-1.704 0-.951.77-1.704 1.956-1.704 1.187 0 1.915.75 1.948 1.704 0 .946-.76 1.704-1.989 1.704zm1.582 11.597H3.635V9.861h3.284v10.591zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
              </svg>
            </a>
          </div>
          <a href="tel:+33749028341" style="margin-top: 10px;">Tél. : +33 7 49 02 83 41</a>
        </div>
      </div>
      
      <!-- Bottom -->
      <div class="footer-bottom">
        <p><a href="https://highlevel.business">www.highlevel.business</a></p>
        <p>© 2024 High Level Business. Tous droits réservés.</p>
      </div>
    </div>
  </div>
</body>
</html>`;
        
        const adminTo = process.env.SAMANTHA_EMAIL || process.env.ADMIN_EMAIL || "samantha@highlevel.business";
        const adminCc = process.env.NOREPLY_EMAIL || "noreply@highlevel.business";

        await sendNotificationEmail({
          to: adminTo,
          cc: adminCc,
          subject: `Pré-réservation RDV - ${fullName}`,
          html: adminEmailHtml,
        });
      } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email de pré-réservation:', error);
      }

      // Envoyer l'email de confirmation au CLIENT avec le bon template
      try {
        const clientTzLabel = input.clientTimezone || 'UTC';
        
        // Construire les lignes conditionnelles
        const subjectRow = input.subject ? `
        <div class="detail-row">
          <span class="detail-label">Sujet</span>
          <span class="detail-value">${input.subject}</span>
        </div>` : '';
        const companyTypeRow = input.companyType ? `
        <div class="detail-row">
          <span class="detail-label">Type d'entreprise</span>
          <span class="detail-value">${input.companyType}</span>
        </div>` : '';
        
        // TEST: Simple HTML to isolate email issue
        const clientEmailHtml = `
          <div style="font-family:Arial,sans-serif">
            <p>Pré-réservation reçue ✅</p>
            <p>Nom: ${fullName}</p>
            <p>Email: ${input.email}</p>
            <p>SlotId: ${input.slotId}</p>
          </div>
        `;
        
        /* COMMENTED OUT - Original template
        const clientEmailHtmlOrig = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pré-réservation confirmée</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; 
      background: #f5f5f5; 
      padding: 20px;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #1e4b80 0%, #2d5fa3 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    .header-logo {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
    }
    .header-logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .header h1 {
      font-size: 28px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .header-subtitle {
      font-size: 14px;
      opacity: 0.9;
      margin-top: 8px;
    }
    .content {
      padding: 40px 30px;
      font-size: 15px;
      line-height: 1.7;
      color: #333;
    }
    .content p {
      margin-bottom: 16px;
    }
    .greeting {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 24px;
    }
    .confirmation-box {
      background: #f0f7ff;
      border-left: 4px solid #53982b;
      padding: 20px;
      margin: 24px 0;
      border-radius: 4px;
    }
    .confirmation-box .label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 4px;
    }
    .confirmation-box .value {
      font-size: 18px;
      font-weight: 600;
      color: #1e4b80;
      margin-bottom: 12px;
    }
    .confirmation-box .timezone {
      font-size: 13px;
      color: #666;
      margin-top: 8px;
    }
    .details-section {
      background: #f9f9f9;
      padding: 20px;
      border-radius: 6px;
      margin: 24px 0;
    }
    .details-section h3 {
      font-size: 14px;
      font-weight: 600;
      color: #1e4b80;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;
      font-size: 14px;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label {
      color: #666;
      font-weight: 500;
    }
    .detail-value {
      color: #333;
      font-weight: 600;
    }
    .next-steps {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 20px;
      margin: 24px 0;
      border-radius: 4px;
    }
    .next-steps h3 {
      font-size: 14px;
      font-weight: 600;
      color: #856404;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .next-steps ol {
      margin-left: 20px;
      color: #333;
      font-size: 14px;
      line-height: 1.8;
    }
    .next-steps li {
      margin-bottom: 8px;
    }
    .footer {
      background: #1e4b80;
      color: white;
      padding: 40px 30px;
      text-align: center;
      font-size: 13px;
    }
    .footer-cta {
      margin-bottom: 24px;
    }
    .footer-cta p {
      margin: 0 0 16px;
      font-size: 15px;
      font-weight: 600;
    }
    .footer-logo {
      width: 320px;
      height: 96px;
      margin: 16px auto;
    }
    .footer-logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .footer-sections {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin: 24px 0;
      padding: 24px 0;
      border-top: 1px solid rgba(255,255,255,0.2);
      border-bottom: 1px solid rgba(255,255,255,0.2);
    }
    .footer-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .footer-section a {
      color: white;
      text-decoration: none;
      font-size: 13px;
      margin-bottom: 10px;
      transition: color 0.2s;
    }
    .footer-section a:hover {
      color: #53982b;
    }
    .social-icons {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .social-icons a {
      display: inline-flex;
      width: 32px;
      height: 32px;
      align-items: center;
      justify-content: center;
      background: transparent;
      border-radius: 0;
      margin: 0;
    }
    .social-icons svg {
      width: 20px;
      height: 20px;
    }
    .footer-bottom {
      text-align: center;
      padding-top: 16px;
      font-size: 11px;
      opacity: 0.85;
    }
    .footer-bottom p {
      margin: 6px 0;
    }
    .footer-bottom a {
      color: white;
      text-decoration: none;
    }
    .footer-bottom a:hover {
      color: #53982b;
    }
    @media (max-width: 600px) {
      .content, .header, .footer {
        padding: 24px 20px;
      }
      .footer-sections {
        grid-template-columns: 1fr;
        gap: 20px;
      }
      .header h1 {
        font-size: 24px;
      }
      .confirmation-box .value {
        font-size: 16px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- HEADER -->
    <div class="header">
      <div class="header-logo">
        <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/vUTJVTuOrVAuBzxg.png" alt="High Level Business" />
      </div>
      <h1>Pré-réservation confirmée ✅</h1>
      <p class="header-subtitle">Votre rendez-vous a été enregistré</p>
    </div>
    
    <!-- CONTENT -->
    <div class="content">
      <p class="greeting">Bonjour ${input.firstName},</p>
      
      <p>Merci pour votre intérêt ! Nous avons bien reçu votre demande de rendez-vous avec Samantha.</p>
      
      <!-- CONFIRMATION BOX -->
      <div class="confirmation-box">
        <div class="label">📅 Date et heure</div>
        <div class="value">${formattedDateTimeForClient}</div>
        <div class="timezone">Heure locale : ${clientTzLabel}</div>
      </div>
      
      <!-- DETAILS SECTION -->
      <div class="details-section">
        <h3>Détails de votre réservation</h3>
        <div class="detail-row">
          <span class="detail-label">Nom</span>
          <span class="detail-value">${input.firstName} ${input.lastName}</span>
        </div>
        ${subjectRow}
        ${companyTypeRow}
        <div class="detail-row">
          <span class="detail-label">Durée</span>
          <span class="detail-value">45 minutes</span>
        </div>
      </div>
      
      <!-- NEXT STEPS -->
      <div class="next-steps">
        <h3>⏭️ Prochaines étapes</h3>
        <ol>
          <li><strong>Paiement :</strong> Vous recevrez un lien de paiement Stripe par email. Le rendez-vous sera confirmé après paiement.</li>
          <li><strong>Confirmation :</strong> Nous vous enverrons un email de confirmation avec le lien de visioconférence (Teams).</li>
          <li><strong>Rappel :</strong> Vous recevrez un rappel 24h avant le rendez-vous.</li>
        </ol>
      </div>
      
      <p style="color: #666; font-size: 13px; margin-top: 24px;">
        Si vous avez des questions ou souhaitez modifier votre rendez-vous, n'hésitez pas à nous contacter.
      </p>
    </div>
    
    <!-- FOOTER -->
    <div class="footer">
      <!-- CTA Section -->
      <div class="footer-cta">
        <p>Prêt.e à passer au niveau supérieur ?</p>
        <div class="footer-logo">
          <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/yklAgMgjdlSWifbK.png" alt="High Level Business" />
        </div>
      </div>
      
      <!-- Contact & Social -->
      <div class="footer-sections">
        <div class="footer-section">
          <a href="mailto:samantha@highlevel.business">Envoyer un message</a>
          <a href="https://calendly.com/samantha">Prendre rendez-vous</a>
        </div>
        
        <div class="footer-section">
          <div class="social-icons">
            <a href="https://www.instagram.com/highlevelbusinessfr" title="Instagram">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-3.259-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/samantha-pierre-leandre/" title="LinkedIn">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.004 1.418-.103.249-.129.597-.129.946v5.441h-3.554s.05-8.736 0-9.646h3.554v1.348c-.009.015-.021.029-.033.042h.033v-.042c.537-.827 1.585-2.001 3.86-2.001 2.814 0 4.922 1.84 4.922 5.792v4.509zM5.337 8.855c-1.144 0-1.915-.758-1.915-1.704 0-.951.77-1.704 1.956-1.704 1.187 0 1.915.75 1.948 1.704 0 .946-.76 1.704-1.989 1.704zm1.582 11.597H3.635V9.861h3.284v10.591zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
              </svg>
            </a>
          </div>
          <a href="tel:+33749028341" style="margin-top: 10px;">Tél. : +33 7 49 02 83 41</a>
        </div>
      </div>
      
      <!-- Bottom -->
      <div class="footer-bottom">
        <p><a href="https://highlevel.business">www.highlevel.business</a></p>
        <p>© 2024 High Level Business. Tous droits réservés.</p>
      </div>
    </div>
  </div>
</body>
</html>
`;
        */
        
        await sendNotificationEmail({
          to: input.email,
          subject: 'Pré-réservation reçue — High Level Business',
          html: clientEmailHtml,
        });
      } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email client:', error);
      }

      // ✅ Retourner le succès même si appointmentId est null (best-effort)
      // La pré-réservation est déjà en DB, on peut continuer
      return {
        success: true,
        appointmentId: appointmentId ?? undefined,
        slot,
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
