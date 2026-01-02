/**
 * Routeur tRPC pour la gestion des réservations de rendez-vous
 */

import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createAppointment } from "./db";
import { notifyOwner } from "./_core/notification";
import { ENV } from "./_core/env";
import Stripe from "stripe";
import sgMail from "@sendgrid/mail";
import { getDb } from "./db";
import { calendlySlots, appointmentReservations, availableSlots } from "../drizzle/schema";
import { eq, gte, lt } from "drizzle-orm";

let stripe: InstanceType<typeof Stripe> | null = null;

function getStripe() {
  if (!stripe && ENV.stripeSecretKey) {
    stripe = new Stripe(ENV.stripeSecretKey);
  }
  return stripe;
}

/**
 * Génère l'email HTML de pré-réservation formaté
 */
function generatePreReservationEmail(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  slotDate: string;
  slotTime: string;
}): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pré-réservation de votre rendez-vous - HighLevel Business</title>
  <style>
    body { margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1a1a1a; line-height: 1.6; }
    .container { max-width: 620px; margin: 30px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header img { max-width: 224px; height: auto; display: block; margin: 0 auto 15px; }
    .header h1 { margin: 10px 0 0; font-size: 28px; }
    .content { padding: 40px 30px; font-size: 16px; }
    .btn { display: inline-block; background: #00D4B5; color: white; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; margin: 20px 0; }
    .btn:hover { background: #00BFA0; }
    .info-box { background: #f0f9ff; border: 2px solid #00D4B5; border-radius: 12px; padding: 20px; margin: 25px 0; }
    .footer { background: #0055A5; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="https://i.ibb.co/0yRTndPz/logo-colored-high-level-business-ok.png" alt="HighLevel Business" />
      <h1>Pré-réservation confirmée !</h1>
    </div>
    
    <div class="content">
      <p>Bonjour ${data.firstName},</p>
      
      <p>Merci ! Votre demande de rendez-vous exploratoire a bien été prise en compte et votre créneau est réservé.</p>
      
      <p>Voici le récapitulatif de vos informations :</p>
      
      <div class="info-box">
        <strong>Prénom :</strong> ${data.firstName}<br>
        <strong>Nom :</strong> ${data.lastName}<br>
        <strong>Email :</strong> ${data.email}<br>
        <strong>Téléphone :</strong> ${data.phone}<br>
        <strong>Date et heure choisie :</strong> ${data.slotDate} à ${data.slotTime}<br>
        <strong>Sujet / Message :</strong><br>${data.subject || "Aucun sujet spécifié"}
      </div>
      
      <p><strong>Prochaines étapes :</strong></p>
      <ul>
        <li><strong>Je vais personnellement vous envoyer le lien de paiement sécurisé</strong> dans les prochaines heures pour valider définitivement votre réservation.</li>
        <li>Dès réception du paiement, <strong>je vous enverrai la confirmation finale</strong> avec le lien Teams pour notre appel.</li>
      </ul>
      
      <p>Je traite les demandes dans l'ordre d'arrivée et je reviens vers vous très rapidement.</p>
      
      <p>En attendant, n'hésitez pas à découvrir nos ressources :</p>
      <a href="https://highlevel.business/masterclass" class="btn">Voir les Masterclass</a>
    </div>
    
    <div class="footer">
      <p style="margin: 0 0 15px; font-size: 16px; font-weight: 600;">
        Prêt.e à passer au niveau supérieur ?
      </p>
      <a href="https://highlevel.business" style="display: inline-block; background: #00D4B5; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-bottom: 20px;">
        Découvrir HighLevel Business
      </a>
      
      <div style="margin: 20px 0;">
        <a href="https://www.instagram.com/highlevelbusinessfr" style="color: white; text-decoration: none; margin: 0 15px;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="24" height="24" rx="6" fill="#ffffff" fill-opacity="0.1"/>
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.418 0-8-3.582-8-8s3.582-8 8-8 8 3.582 8 8-3.582 8-8 8zm5-12h-1.414l-1.293-1.293A1 1 0 0013.586 6H10.414a1 1 0 00-.707 1.707L8.414 8H7a1 1 0 00-1 1v6a1 1 0 001 1h10a1 1 0 001-1V9a1 1 0 00-1-1zm-3 7c-2.761 0-5-2.239-5-5s2.239-5 5-5 5 2.239 5 5-2.239 5-5 5zm0-8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3z" fill="#ffffff"/>
          </svg>
        </a>
        <a href="https://www.linkedin.com/in/samantha-pierre-leandre/" style="color: white; text-decoration: none; margin: 0 15px;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="24" height="24" rx="6" fill="#ffffff" fill-opacity="0.1"/>
            <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM9 17H7v-7h2v7zm-1-8a1 1 0 110-2 1 1 0 010 2zm9 8h-2v-4c0-1.1-.9-2-2-2s-2 .9-2 2v4H9v-7h2v1c.3-.6 1-1 1.7-1 1.7 0 3 1.3 3 3v4z" fill="#ffffff"/>
          </svg>
        </a>
      </div>
      
      <p style="margin: 10px 0 0; opacity: 0.9;">
        © 2026 HighLevel Business • Tous droits réservés
      </p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Génère les créneaux disponibles localement selon les horaires du propriétaire
 * Créneaux de 45mn avec 15mn de pause entre chaque (donc 1h par créneau)
 * Lundi, mardi, jeudi : 9h-15h
 * Mercredi : fermé
 * Vendredi : 9h-11h, 14h-18h
 * Timezone: Martinique (UTC-4)
 */
function generateAvailableSlots(daysAhead: number = 30): Array<{ id: string; startTime: string; endTime: string; date: string }> {
  const slots: Array<{ id: string; startTime: string; endTime: string; date: string }> = [];
  
  // Jours fériés en Martinique (format YYYY-MM-DD)
  const holidays = [
    '2026-01-01', // Jour de l'an
    '2026-04-13', // Lundi de Pâques
    '2026-05-01', // Fête du Travail
    '2026-05-08', // Victoire 1945
    '2026-05-18', // Ascension
    '2026-05-29', // Lundi de Pentecôte
    '2026-07-14', // Fête nationale
    '2026-08-15', // Assomption
    '2026-11-01', // Toussaint
    '2026-11-11', // Armistice
    '2026-12-25', // Noël
  ];

  // Définir les horaires d'ouverture par jour de la semaine (0=dimanche, 6=samedi)
  const scheduleByDay: Record<number, Array<[number, number]>> = {
    1: [[9, 15]], // Lundi: 9h-15h
    2: [[9, 15]], // Mardi: 9h-15h
    3: [], // Mercredi: fermé
    4: [[9, 15]], // Jeudi: 9h-15h
    5: [[9, 11], [14, 18]], // Vendredi: 9h-11h et 14h-18h
    0: [], // Dimanche: fermé
    6: [], // Samedi: fermé
  };

  // Obtenir la date actuelle
  const now = new Date();
  
  // Créer une date de référence pour le début d'aujourd'hui (00:00)
  const startDate = new Date(now);
  startDate.setHours(0, 0, 0, 0);

  for (let i = 0; i < daysAhead; i++) {
    // Créer une date pour ce jour
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + i);
    
    // Vérifier si c'est un jour férié
    const dateStr = currentDate.toISOString().split('T')[0];
    if (holidays.includes(dateStr)) {
      continue;
    }
    
    const dayOfWeek = currentDate.getDay();
    const daySchedule = scheduleByDay[dayOfWeek] || [];

    // Générer les créneaux pour ce jour
    for (const [startHour, endHour] of daySchedule) {
      for (let hour = startHour; hour < endHour; hour++) {
        // Créer l'heure de début
        const slotStart = new Date(currentDate);
        slotStart.setHours(hour, 0, 0, 0);
        
        // Créer l'heure de fin (45 minutes plus tard)
        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + 45);

        // Ne pas proposer de créneaux dans le passé
        if (slotStart > now) {
          slots.push({
            id: `${dateStr}-${hour}:00`,
            startTime: slotStart.toISOString(),
            endTime: slotEnd.toISOString(),
            date: currentDate.toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }),
          });
        }
      }
    }
  }

  return slots;
}

export const appointmentRouter = router({
  /**
   * Récupère les créneaux disponibles en excluant les réservations existantes
   */
  getAvailableSlots: publicProcedure.query(async () => {
    try {
      const db = getDb();
      const slots = generateAvailableSlots(60);
      
      // Récupérer les réservations existantes
      const reservations = await db.query.appointmentReservations.findMany();
      const reservedSlots = new Set(
        reservations.map((r) => `${r.reservedDate}-${r.reservedTime}`)
      );

      // Filtrer les créneaux réservés
      const availableSlotsList = slots
        .filter((slot) => {
          const dateStr = slot.date.split(' ')[0]; // Extraire la date
          const timeStr = slot.startTime.split('T')[1].substring(0, 5); // Extraire l'heure
          return !reservedSlots.has(`${dateStr}-${timeStr}`);
        })
        .map((slot) => ({
          date: slot.date,
          time: slot.startTime.split('T')[1].substring(0, 5),
        }));

      return availableSlotsList;
    } catch (error) {
      console.error("[Appointment] Error generating available slots:", error);
      return [];
    }
  }),

  /**
   * Crée une pré-réservation et envoie les notifications
   */
  createReservation: publicProcedure
    .input(
      z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        subject: z.string(),
        reservedDate: z.string(), // 'YYYY-MM-DD'
        reservedTime: z.string(), // 'HH:MM'
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = getDb();

        // Insérer la réservation en base
        await db.insert(appointmentReservations).values({
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          subject: input.subject,
          reservedDate: input.reservedDate,
          reservedTime: input.reservedTime,
          status: 'pre-reserved',
        });

        // Envoyer l'email de confirmation au client
        const sendgridApiKey = process.env.SENDGRID_API_KEY;
        if (sendgridApiKey) {
          try {
            sgMail.setApiKey(sendgridApiKey);
            const emailHTML = generatePreReservationEmail({
              firstName: input.firstName,
              lastName: input.lastName,
              email: input.email,
              phone: input.phone,
              subject: input.subject,
              slotDate: input.reservedDate,
              slotTime: input.reservedTime,
            });

            await sgMail.send({
              to: input.email,
              from: 'contact@highlevel.business',
              subject: 'Pré-réservation confirmée - HighLevel Business',
              html: emailHTML,
            });
          } catch (emailError) {
            console.error('[Email] Error sending confirmation email:', emailError);
          }
        }

        // Envoyer les notifications aux emails administrateur
        const adminEmails = ['samantha@highlevel.business', 'direction@highlevel.business'];
        if (sendgridApiKey) {
          try {
            sgMail.setApiKey(sendgridApiKey);
            await sgMail.send({
              to: adminEmails,
              from: 'contact@highlevel.business',
              subject: 'Nouvelle pré-réservation de rendez-vous',
              html: `
                <h2>Nouvelle pré-réservation</h2>
                <p><strong>Nom :</strong> ${input.firstName} ${input.lastName}</p>
                <p><strong>Email :</strong> ${input.email}</p>
                <p><strong>Téléphone :</strong> ${input.phone}</p>
                <p><strong>Date :</strong> ${input.reservedDate}</p>
                <p><strong>Heure :</strong> ${input.reservedTime}</p>
                <p><strong>Sujet :</strong> ${input.subject}</p>
              `,
            });
          } catch (emailError) {
            console.error('[Email] Error sending admin notification:', emailError);
          }
        }

        return { success: true };
      } catch (error) {
        console.error('[Appointment] Error creating reservation:', error);
        throw error;
      }
    }),

  /**
   * Récupère toutes les réservations (admin)
   */
  getReservations: publicProcedure.query(async () => {
    try {
      const db = getDb();
      const reservations = await db.query.appointmentReservations.findMany();
      return reservations;
    } catch (error) {
      console.error('[Appointment] Error fetching reservations:', error);
      return [];
    }
  }),

  /**
   * Récupère les créneaux disponibles configurés (admin)
   */
  getAvailableSlotsAdmin: publicProcedure.query(async () => {
    try {
      const db = getDb();
      const slots = await db.query.availableSlots.findMany();
      return slots;
    } catch (error) {
      console.error('[Appointment] Error fetching available slots:', error);
      return [];
    }
  }),

  /**
   * Met à jour le statut d'une réservation
   */
  updateReservationStatus: publicProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(['pre-reserved', 'reserved', 'cancelled']),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = getDb();
        await db.update(appointmentReservations)
          .set({ status: input.status, updatedAt: new Date().toISOString() })
          .where(eq(appointmentReservations.id, input.id));
        return { success: true };
      } catch (error) {
        console.error('[Appointment] Error updating reservation status:', error);
        throw error;
      }
    }),

  /**
   * Supprime une réservation
   */
  deleteReservation: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = getDb();
        await db.delete(appointmentReservations)
          .where(eq(appointmentReservations.id, input.id));
        return { success: true };
      } catch (error) {
        console.error('[Appointment] Error deleting reservation:', error);
        throw error;
      }
    }),

  /**
   * Ajoute un créneau disponible
   */
  addAvailableSlot: publicProcedure
    .input(
      z.object({
        dayOfWeek: z.string(),
        startTime: z.string(),
        endTime: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = getDb();
        await db.insert(availableSlots).values({
          dayOfWeek: input.dayOfWeek,
          startTime: input.startTime,
          endTime: input.endTime,
          isActive: 1,
        });
        return { success: true };
      } catch (error) {
        console.error('[Appointment] Error adding available slot:', error);
        throw error;
      }
    }),

  /**
   * Supprime un créneau disponible
   */
  removeAvailableSlot: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = getDb();
        await db.delete(availableSlots)
          .where(eq(availableSlots.id, input.id));
        return { success: true };
      } catch (error) {
        console.error('[Appointment] Error removing available slot:', error);
        throw error;
      }
    }),
});
