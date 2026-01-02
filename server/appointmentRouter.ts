import { publicProcedure, router } from './_core/trpc';
import { z } from 'zod';
import { getDb } from './db';
import sgMail from '@sendgrid/mail';
import { addDays, addMinutes, format, parseISO } from 'date-fns';
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { ENV } from './_core/env';
import { appointmentSlots, appointmentBookings } from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

sgMail.setApiKey(ENV.sendgridApiKey || '');

/**
 * Génère les créneaux horaires pour un jour donné selon les règles HighLevel Business
 * Les créneaux sont générés en UTC et stockés en base
 * - Lundi, Mardi, Jeudi : 9h–12h + 13h30–15h
 * - Vendredi : 9h–12h + 15h–18h
 * - Autres jours : fermé
 * Créneaux de 45 min + 15 min pause
 */
async function generateSlotsForDay(db: any, dateStr: string) {
  // Créer une date à minuit UTC pour la date donnée
  const [year, month, day] = dateStr.split('-').map(Number);
  const dayUTC = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  
  const weekday = dayUTC.getUTCDay(); // 0=Dimanche, 1=Lundi, ..., 6=Samedi
  const isOpenDay = [1, 2, 4, 5].includes(weekday); // Lundi, Mardi, Jeudi, Vendredi

  if (!isOpenDay) return;

  const slots: { start: Date; end: Date }[] = [];

  // === Matin : 9h00 → 12h00 (tous les jours ouverts) ===
  let current = new Date(dayUTC);
  current.setUTCHours(9, 0, 0, 0);
  while (current.getUTCHours() < 12) {
    const start = new Date(current);
    const end = addMinutes(start, 45);
    if (end.getUTCHours() <= 12) {
      slots.push({ start, end });
    }
    current = addMinutes(end, 15); // pause 15 min
  }

  // === Après-midi ===
  if ([1, 2, 4].includes(weekday)) {
    // Lundi, Mardi, Jeudi : 13h30 → 15h00
    current = new Date(dayUTC);
    current.setUTCHours(13, 30, 0, 0);
    while (current.getUTCHours() < 15) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      slots.push({ start, end });
      current = addMinutes(end, 15);
    }
  } else if (weekday === 5) {
    // Vendredi : 15h00 → 18h00
    current = new Date(dayUTC);
    current.setUTCHours(15, 0, 0, 0);
    while (current.getUTCHours() < 18) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      if (end.getUTCHours() <= 18) {
        slots.push({ start, end });
      }
      current = addMinutes(end, 15);
    }
  }

  // Insertion uniquement si le créneau n'existe pas déjà (évite doublons)
  for (const { start, end } of slots) {
    try {
      // Convertir les dates en ISO string pour stockage en base
      const startStr = start.toISOString();
      const endStr = end.toISOString();
      
      // Vérifier si le créneau existe déjà
      const existing = await db.select().from(appointmentSlots)
        .where(
          and(
            eq(appointmentSlots.startTime, startStr),
            eq(appointmentSlots.endTime, endStr)
          )
        )
        .limit(1);

      if (existing.length === 0) {
        // Insérer le nouveau créneau
        await db.insert(appointmentSlots).values({
          startTime: startStr,
          endTime: endStr,
          isAvailable: 1,
        });
      }
    } catch (error) {
      console.error('Error inserting slot:', error);
    }
  }
}

export const appointmentRouter = router({
  getAvailableDates: publicProcedure
    .input(z.object({ days: z.number().optional().default(30) }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error('Database not available');

        const today = new Date();
        
        // Générer les créneaux pour les jours demandés
        for (let i = 0; i < input.days; i++) {
          const day = addDays(today, i);
          const dateStr = format(day, 'yyyy-MM-dd');
          await generateSlotsForDay(db, dateStr);
        }

        // Retourner les dates disponibles (jours ouverts uniquement)
        const dates = [];
        for (let i = 0; i < input.days; i++) {
          const day = addDays(today, i);
          const weekday = day.getDay();
          if ([1, 2, 4, 5].includes(weekday)) {
            dates.push(format(day, 'yyyy-MM-dd'));
          }
        }

        return { dates };
      } catch (error) {
        console.error('Error getting available dates:', error);
        throw error;
      }
    }),

  getAvailableSlots: publicProcedure
    .input(z.object({ date: z.string() })) // format YYYY-MM-DD
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error('Database not available');

        // Générer les créneaux pour cette date
        await generateSlotsForDay(db, input.date);

        // Récupérer TOUS les créneaux disponibles
        const allSlots = await db.select().from(appointmentSlots)
          .where(eq(appointmentSlots.isAvailable, 1))
          .orderBy(appointmentSlots.startTime);

        // Filtrer les slots pour la date sélectionnée
        // Les créneaux sont en UTC, donc on compare les dates UTC
        const [year, month, day] = input.date.split('-').map(Number);
        const dateStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
        const dateEnd = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

        const filteredSlots = allSlots.filter((slot: any) => {
          const startStr = typeof slot.startTime === 'string' ? slot.startTime : slot.startTime.toISOString();
          const slotDate = new Date(startStr);
          return slotDate >= dateStart && slotDate <= dateEnd;
        });

        return {
          slots: filteredSlots.map((row: any) => ({
            id: row.id,
            startTime: typeof row.startTime === 'string' ? row.startTime : row.startTime.toISOString(),
            endTime: typeof row.endTime === 'string' ? row.endTime : row.endTime.toISOString(),
          }))
        };
      } catch (error) {
        console.error('Error getting available slots:', error);
        throw error;
      }
    }),

  book: publicProcedure
    .input(z.object({
      slotId: z.number(),
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      subject: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error('Database not available');

        // === Récupérer le créneau et vérifier sa disponibilité ===
        const slots = await db.select().from(appointmentSlots)
          .where(
            and(
              eq(appointmentSlots.id, input.slotId),
              eq(appointmentSlots.isAvailable, 1)
            )
          )
          .limit(1);

        if (slots.length === 0) {
          throw new Error('Ce créneau n\'est plus disponible');
        }

        const slot = slots[0];
        const slotStartStr = typeof slot.startTime === 'string' ? slot.startTime : slot.startTime.toISOString();
        const slotDate = new Date(slotStartStr);

        // === Créer la réservation dans appointment_bookings ===
        const booking = await db.insert(appointmentBookings).values({
          slotId: input.slotId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          subject: input.subject || '',
          status: 'pending',
        });

        // === Marquer le créneau comme réservé ===
        await db.update(appointmentSlots)
          .set({ isAvailable: 0 })
          .where(eq(appointmentSlots.id, input.slotId));

        // === Envoi email avec heure Martinique (UTC-4) ===
        const martiniqueTimeZone = 'America/Martinique';

        const dateStr = formatInTimeZone(slotDate, martiniqueTimeZone, 'dd/MM/yyyy');
        const timeStr = formatInTimeZone(slotDate, martiniqueTimeZone, 'HH:mm');

        const msg = {
          to: 'direction@highlevel.business',
          cc: 'samantha@highlevel.business',
          from: 'no-reply@highlevel.business',
          subject: 'Nouvelle réservation de rendez-vous',
          text: `Nouvelle pré-réservation de rendez-vous

Nom : ${input.lastName.toUpperCase()} ${input.firstName}
Email : ${input.email}
Téléphone : ${input.phone}
Date/Heure : ${dateStr} à ${timeStr}
Sujet : ${input.subject || 'Non précisé'}

Veuillez envoyer le lien de paiement sécurisé à cette personne.`,
          html: `<p><strong>Nouvelle pré-réservation de rendez-vous</strong></p>
                 <ul>
                   <li><strong>Nom :</strong> ${input.lastName.toUpperCase()} ${input.firstName}</li>
                   <li><strong>Email :</strong> ${input.email}</li>
                   <li><strong>Téléphone :</strong> ${input.phone}</li>
                   <li><strong>Date/Heure :</strong> ${dateStr} à ${timeStr}</li>
                   <li><strong>Sujet :</strong> ${input.subject || 'Non précisé'}</li>
                 </ul>
                 <p>Veuillez envoyer le lien de paiement sécurisé à cette personne.</p>`,
        };

        await sgMail.send(msg as any);

        return {
          success: true,
          bookingId: (booking as any).insertId || slot.id,
          message: 'Réservation confirmée avec succès',
        };
      } catch (error) {
        console.error('Error booking appointment:', error);
        throw error;
      }
    }),
});
