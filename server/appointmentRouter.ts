import { publicProcedure, router } from './_core/trpc';
import { z } from 'zod';
import { getDb } from './db';
import sgMail from '@sendgrid/mail';
import { addDays, addMinutes, format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { ENV } from './_core/env';
import { appointmentSlots, appointmentBookings } from '../drizzle/schema';
import { eq, and, gte, lt, sql } from 'drizzle-orm';

sgMail.setApiKey(ENV.sendgridApiKey || '');

/**
 * Génère les créneaux pour UN SEUL jour ouvert (optimisé)
 * - Lundi, Mardi, Jeudi : 9h–12h + 13h30–15h
 * - Vendredi : 9h–12h + 15h–18h
 * - Autres jours : fermé
 * Créneaux de 45 min + 15 min pause
 */
async function generateSlotsForOpenDay(day: Date, dbInstance: any) {
  const weekday = day.getDay(); // 0=dimanche, 1=lundi, ..., 6=samedi
  const openWeekdays = [1, 2, 4, 5]; // lundi, mardi, jeudi, vendredi

  if (!openWeekdays.includes(weekday)) return;

  const slots: { start: Date; end: Date }[] = [];

  // Matin 9h-12h
  let current = new Date(day);
  current.setHours(9, 0, 0, 0);
  while (current.getHours() < 12) {
    const start = new Date(current);
    const end = addMinutes(start, 45);
    if (end.getHours() <= 12) slots.push({ start, end });
    current = addMinutes(end, 15);
  }

  // Après-midi selon jour
  if ([1, 2, 4].includes(weekday)) {
    // lundi, mardi, jeudi : 13h30-15h
    current = new Date(day);
    current.setHours(13, 30, 0, 0);
    while (current.getHours() < 15) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      slots.push({ start, end });
      current = addMinutes(end, 15);
    }
  } else if (weekday === 5) {
    // vendredi : 15h-18h
    current = new Date(day);
    current.setHours(15, 0, 0, 0);
    while (current.getHours() < 18) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      if (end.getHours() <= 18) slots.push({ start, end });
      current = addMinutes(end, 15);
    }
  }

  // Insertion en bulk avec vérification de doublons
  for (const { start, end } of slots) {
    try {
      const startStr = start.toISOString();
      const endStr = end.toISOString();
      
      // Vérifier si le créneau existe déjà
      const existing = await dbInstance.select().from(appointmentSlots)
        .where(
          and(
            eq(appointmentSlots.startTime, startStr),
            eq(appointmentSlots.endTime, endStr)
          )
        )
        .limit(1);

      if (existing.length === 0) {
        await dbInstance.insert(appointmentSlots).values({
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
        const today = new Date();
        const endDate = addDays(today, input.days);

        // 1. Récupère les dates déjà ayant des créneaux disponibles dans les 30 jours
              const dbInstance = await getDb();
        if (!dbInstance) throw new Error('Database not available');

        const existingDates = await dbInstance
          .selectDistinct({ 
            date: sql`DATE(${appointmentSlots.startTime})` as any
          })
          .from(appointmentSlots)
          .where(
            and(
              eq(appointmentSlots.isAvailable, 1),
              gte(appointmentSlots.startTime, today.toISOString()),
              lt(appointmentSlots.startTime, endDate.toISOString())
            )
          );

        const existingDateSet = new Set(
          existingDates.map((row: any) => {
            const dateVal = row.date;
            if (typeof dateVal === 'string') {
              return dateVal.split('T')[0]; // ISO string format
            } else if (dateVal instanceof Date) {
              return format(dateVal, 'yyyy-MM-dd');
            }
            return '';
          })
        );

        // 2. Génère uniquement les jours ouverts manquants
        const openWeekdays = [1, 2, 4, 5];
        for (let i = 0; i < input.days; i++) {
          const day = addDays(today, i);
          const dateStr = format(day, 'yyyy-MM-dd');
          if (openWeekdays.includes(day.getDay()) && !existingDateSet.has(dateStr)) {
            await generateSlotsForOpenDay(day, dbInstance);
            existingDateSet.add(dateStr);
          }
        }

        // 3. Retourne les dates disponibles (seulement celles avec créneaux)
        const finalDates = await dbInstance
          .selectDistinct({ 
            date: sql`DATE(${appointmentSlots.startTime})` as any
          })
          .from(appointmentSlots)
          .where(
            and(
              eq(appointmentSlots.isAvailable, 1),
              gte(appointmentSlots.startTime, today.toISOString()),
              lt(appointmentSlots.startTime, endDate.toISOString())
            )
          )
          .orderBy(sql`date`);

        return {
          dates: finalDates.map((row: any) => {
            const dateVal = row.date;
            if (typeof dateVal === 'string') {
              return dateVal.split('T')[0];
            } else if (dateVal instanceof Date) {
              return format(dateVal, 'yyyy-MM-dd');
            }
            return '';
          }).filter(d => d !== ''),
        };
      } catch (error) {
        console.error('Error getting available dates:', error);
        throw error;
      }
    }),

  getAvailableSlots: publicProcedure
    .input(z.object({ date: z.string() }))
    .query(async ({ input }) => {
      try {
        const dbInstance = await getDb();
        if (!dbInstance) throw new Error('Database not available');

        const day = new Date(input.date);

        // Génère si nécessaire (seulement ce jour)
        const hasSlots = await dbInstance
          .select({ count: sql`COUNT(*)` as any })
          .from(appointmentSlots)
          .where(sql`DATE(${appointmentSlots.startTime}) = ${input.date}`);

        const count = (hasSlots[0]?.count as any) || 0;
        if (count === 0) {
          await generateSlotsForOpenDay(day, dbInstance);
        }

        const slots = await dbInstance
          .select({
            id: appointmentSlots.id,
            startTime: appointmentSlots.startTime,
            endTime: appointmentSlots.endTime,
          })
          .from(appointmentSlots)
          .where(
            and(
              sql`DATE(${appointmentSlots.startTime}) = ${input.date}`,
              eq(appointmentSlots.isAvailable, 1)
            )
          )
          .orderBy(appointmentSlots.startTime);

        return {
          slots: slots.map(s => ({
            id: s.id,
            startTime: s.startTime as string,
            endTime: s.endTime as string,
          })),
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
        const dbInstance = await getDb();
        if (!dbInstance) throw new Error('Database not available');

        // === Récupérer le créneau et vérifier sa disponibilité ===
        const slots = await dbInstance.select().from(appointmentSlots)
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
        const slotStartStr = slot.startTime as string;
        const slotDate = new Date(slotStartStr);

        // === Créer la réservation dans appointment_bookings ===
        const booking = await dbInstance.insert(appointmentBookings).values({
          slotId: input.slotId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          subject: input.subject || '',
          status: 'pending',
        });

        // === Marquer le créneau comme réservé ===
        await dbInstance.update(appointmentSlots)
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
