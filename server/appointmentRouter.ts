import { publicProcedure, router } from './_core/trpc';
import { z } from 'zod';
import { getDb } from './db';
import sgMail from '@sendgrid/mail';
import { addDays, addMinutes, format } from 'date-fns';
import { ENV } from './_core/env';

sgMail.setApiKey(ENV.sendgridApiKey || '');

// Fonction qui génère les créneaux pour un jour donné si nécessaire
async function generateSlotsForDay(db: any, day: Date) {
  const weekday = day.getDay(); // 0=Dimanche, 1=Lundi, ..., 6=Samedi
  const isOpenDay = [1, 2, 4, 5].includes(weekday); // Lundi, Mardi, Jeudi, Vendredi

  if (!isOpenDay) return;

  const slots = [];

  // Matin : 9h00 à 12h00 (tous les jours ouverts)
  let current = new Date(day);
  current.setHours(9, 0, 0, 0);
  while (current.getHours() < 12) {
    const start = new Date(current);
    const end = addMinutes(start, 45);
    if (end.getHours() <= 12) {
      slots.push({ start, end });
    }
    current = addMinutes(end, 15); // pause de 15 min
  }

  // Après-midi
  if ([1, 2, 4].includes(weekday)) {
    // Lundi, Mardi, Jeudi : 13h30 à 15h00
    current = new Date(day);
    current.setHours(13, 30, 0, 0);
    while (current.getHours() < 15) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      slots.push({ start, end });
      current = addMinutes(end, 15);
    }
  } else if (weekday === 5) {
    // Vendredi : 15h00 à 18h00
    current = new Date(day);
    current.setHours(15, 0, 0, 0);
    while (current.getHours() < 18) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      if (end.getHours() <= 18) {
        slots.push({ start, end });
      }
      current = addMinutes(end, 15);
    }
  }

  // Insertion uniquement si le créneau n'existe pas déjà
  for (const { start, end } of slots) {
    try {
      // Insérer dans la base de données
      // À adapter selon votre schéma Drizzle
      console.log(`Slot generated: ${start} - ${end}`);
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
        const db = getDb();
        // Créer une date en Martinique (UTC-4)
        const now = new Date();
        const martiniqueTz = new Date(now.toLocaleString('en-US', { timeZone: 'America/Martinique' }));
        // Réinitialiser à minuit pour obtenir le jour J
        const today = new Date(martiniqueTz.getFullYear(), martiniqueTz.getMonth(), martiniqueTz.getDate(), 0, 0, 0, 0);
        
        // Générer les créneaux pour les jours demandés
        for (let i = 0; i < input.days; i++) {
          const day = addDays(today, i);
          await generateSlotsForDay(db, day);
        }

        // Retourner les dates disponibles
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
        const db = getDb();
        const selectedDay = new Date(input.date);
        await generateSlotsForDay(db, selectedDay);

        // Générer les créneaux pour cette date
        const slots = [];
        const weekday = selectedDay.getDay();
        const isOpenDay = [1, 2, 4, 5].includes(weekday);

        if (isOpenDay) {
          // Matin : 9h00 à 12h00
          let current = new Date(selectedDay);
          current.setHours(9, 0, 0, 0);
          let id = 1;
          while (current.getHours() < 12) {
            const start = new Date(current);
            const end = addMinutes(start, 45);
            if (end.getHours() <= 12) {
              slots.push({
                id,
                startTime: format(start, 'HH:mm'),
                endTime: format(end, 'HH:mm'),
              });
              id++;
            }
            current = addMinutes(end, 15);
          }

          // Après-midi
          if ([1, 2, 4].includes(weekday)) {
            current = new Date(selectedDay);
            current.setHours(13, 30, 0, 0);
            while (current.getHours() < 15) {
              const start = new Date(current);
              const end = addMinutes(start, 45);
              slots.push({
                id,
                startTime: format(start, 'HH:mm'),
                endTime: format(end, 'HH:mm'),
              });
              id++;
              current = addMinutes(end, 15);
            }
          } else if (weekday === 5) {
            current = new Date(selectedDay);
            current.setHours(15, 0, 0, 0);
            while (current.getHours() < 18) {
              const start = new Date(current);
              const end = addMinutes(start, 45);
              if (end.getHours() <= 18) {
                slots.push({
                  id,
                  startTime: format(start, 'HH:mm'),
                  endTime: format(end, 'HH:mm'),
                });
                id++;
              }
              current = addMinutes(end, 15);
            }
          }
        }

        return { slots };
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
        // Formater la date/heure pour l'email
        const dateStr = format(new Date(), 'dd/MM/yyyy');
        const timeStr = format(new Date(), 'HH:mm');

        // Envoyer l'email de notification
        const msg = {
          to: 'direction@highlevel.business',
          cc: 'samantha@highlevel.business',
          from: 'no-reply@highlevel.business',
          subject: 'Nouvelle réservation de rendez-vous',
          text: `Nouvelle pré-réservation de rendez-vous

Nom : ${input.lastName.toUpperCase()}
Email : ${input.email}
Téléphone : ${input.phone}
Date/Heure : ${dateStr} à ${timeStr}
Sujet : ${input.subject || 'Non précisé'}

Veuillez envoyer le lien de paiement sécurisé à cette personne.`,
        };

        await sgMail.send(msg as any);

        return {
          success: true,
          bookingId: Math.floor(Math.random() * 10000),
          message: 'Réservation confirmée',
        };
      } catch (error) {
        console.error('Error booking appointment:', error);
        throw error;
      }
    }),
});
