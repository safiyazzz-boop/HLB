/**
 * Routeur tRPC pour la gestion des réservations de rendez-vous
 * Gère le flux complet: création, pré-réservation, paiement, confirmation
 */

import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createAppointmentReservation,
  getAppointmentReservationById,
  cancelAppointmentReservation,
  isCalendlySlotAvailable,
  cleanupExpiredReservations,
} from "./appointmentReservations";
import {
  getAvailableSlots,
  createCalendlyEvent,
  updateCalendlyEventWithTeamsLink,
} from "./_core/calendlyService";
import { createAppointment } from "./db";
import { notifyOwner } from "./_core/notification";
import { ENV } from "./_core/env";
import Stripe from "stripe";
import sgMail from "@sendgrid/mail";
import { getAppointmentConfirmationEmail } from "./emailTemplates";

let stripe: InstanceType<typeof Stripe> | null = null;

function getStripe() {
  if (!stripe && ENV.stripeSecretKey) {
    stripe = new Stripe(ENV.stripeSecretKey);
  }
  return stripe;
}

export const appointmentRouter = router({
  /**
   * Récupère les créneaux disponibles pour une période donnée
   */
  getAvailableSlots: publicProcedure
    .input(
      z.object({
        startDate: z.string(),
        endDate: z.string(),
      })
    )
    .query(async ({ input }) => {
      try {
        await cleanupExpiredReservations();
        const slots = await getAvailableSlots(input.startDate, input.endDate);

        const availableSlots = [];
        for (const slot of slots) {
          const isAvailable = await isCalendlySlotAvailable(slot.id);
          if (isAvailable) {
            availableSlots.push(slot);
          }
        }

        return availableSlots;
      } catch (error) {
        console.error("[Appointment] Error getting available slots:", error);
        return [];
      }
    }),

  /**
   * Crée une pré-réservation temporaire
   */
  createReservation: publicProcedure
    .input(
      z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        company: z.string().optional(),
        subject: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const reservation = await createAppointmentReservation({
          calendlySlotId: "",
          calendlySlotStart: "",
          calendlySlotEnd: "",
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          company: input.company,
          subject: input.subject,
        });

        if (!reservation) {
          throw new Error("Failed to create reservation");
        }

        return {
          id: reservation.id,
          expiresAt: reservation.expiresAt,
        };
      } catch (error) {
        console.error("[Appointment] Error creating reservation:", error);
        throw error;
      }
    }),

  /**
   * Pré-réserve un créneau Calendly
   */
  preReserveSlot: publicProcedure
    .input(
      z.object({
        reservationId: z.number(),
        calendlySlotId: z.string(),
        calendlySlotStart: z.string(),
        calendlySlotEnd: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const isAvailable = await isCalendlySlotAvailable(input.calendlySlotId);
        if (!isAvailable) {
          throw new Error("Slot is no longer available");
        }

        const reservation = await getAppointmentReservationById(input.reservationId);
        if (!reservation) {
          throw new Error("Reservation not found");
        }

        const updatedReservation = await createAppointmentReservation({
          calendlySlotId: input.calendlySlotId,
          calendlySlotStart: input.calendlySlotStart,
          calendlySlotEnd: input.calendlySlotEnd,
          firstName: reservation.firstName,
          lastName: reservation.lastName,
          email: reservation.email,
          phone: reservation.phone,
          company: reservation.company || undefined,
          subject: reservation.subject,
        });

        if (reservation.id !== updatedReservation?.id) {
          await cancelAppointmentReservation(reservation.id);
        }

        return {
          success: true,
          reservationId: updatedReservation?.id,
        };
      } catch (error) {
        console.error("[Appointment] Error pre-reserving slot:", error);
        throw error;
      }
    }),

  /**
   * Crée une session de paiement Stripe
   */
  createPaymentSession: publicProcedure
    .input(z.object({ reservationId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const reservation = await getAppointmentReservationById(input.reservationId);
        if (!reservation) {
          throw new Error("Reservation not found");
        }

        const stripeClient = getStripe();
        if (!stripeClient) {
          throw new Error("Stripe not configured");
        }

        const session = await stripeClient.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "eur",
                product_data: {
                  name: "Rendez-vous exploratoire (20 min)",
                  description: `Rendez-vous avec ${reservation.firstName} ${reservation.lastName}`,
                },
                unit_amount: 4900,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${process.env.VITE_FRONTEND_URL || "https://highlevel.business"}/appointment-success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${process.env.VITE_FRONTEND_URL || "https://highlevel.business"}`,
          customer_email: reservation.email,
          metadata: {
            reservationId: reservation.id.toString(),
            firstName: reservation.firstName,
            lastName: reservation.lastName,
            calendlySlotId: reservation.calendlySlotId,
          },
        });

        return {
          sessionId: session.id,
          checkoutUrl: session.url,
        };
      } catch (error) {
        console.error("[Appointment] Error creating payment session:", error);
        throw error;
      }
    }),

  /**
   * Confirme le paiement et crée l'événement Calendly
   */
  confirmPayment: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const stripeClient = getStripe();
        if (!stripeClient) {
          throw new Error("Stripe not configured");
        }

        const session = await stripeClient.checkout.sessions.retrieve(input.sessionId);
        if (!session) {
          throw new Error("Session not found");
        }

        const reservationId = session.metadata?.reservationId
          ? parseInt(session.metadata.reservationId)
          : null;

        if (!reservationId) {
          throw new Error("Reservation ID not found in session");
        }

        const reservation = await getAppointmentReservationById(reservationId);
        if (!reservation) {
          throw new Error("Reservation not found");
        }

        // Créer l'événement Calendly
        const eventUri = await createCalendlyEvent({
          title: `Rendez-vous exploratoire - ${reservation.firstName} ${reservation.lastName}`,
          description: `Sujet: ${reservation.subject}`,
          startTime: reservation.calendlySlotStart,
          endTime: reservation.calendlySlotEnd,
          inviteeEmail: reservation.email,
          inviteeName: `${reservation.firstName} ${reservation.lastName}`,
        });

        if (!eventUri) {
          throw new Error("Failed to create Calendly event");
        }

        // Créer l'enregistrement de rendez-vous
        const appointment = await createAppointment({
          firstName: reservation.firstName,
          lastName: reservation.lastName,
          email: reservation.email,
          phone: reservation.phone,
          company: reservation.company || undefined,
          subject: reservation.subject,
          calendlySlot: `${reservation.calendlySlotStart}/${reservation.calendlySlotEnd}`,
          calendlyEventId: eventUri,
          stripeSessionId: input.sessionId,
          stripePaymentId: session.payment_intent?.toString() || "",
          amount: 4900,
          status: "paid",
          paidAt: new Date(),
        });

        if (!appointment) {
          throw new Error("Failed to create appointment");
        }

        // Générer un lien Teams
        const teamsLink = generateTeamsLink(
          `${reservation.firstName} ${reservation.lastName}`,
          new Date(reservation.calendlySlotStart)
        );

        // Mettre à jour l'événement Calendly avec le lien Teams
        await updateCalendlyEventWithTeamsLink(eventUri, teamsLink);

        // Envoyer l'email de confirmation
        await sendAppointmentConfirmationEmail({
          firstName: reservation.firstName,
          lastName: reservation.lastName,
          email: reservation.email,
          appointmentDate: reservation.calendlySlotStart,
          teamsLink,
          sessionId: input.sessionId,
        });

        // Notifier le propriétaire
        await notifyOwner({
          title: "Nouveau rendez-vous exploratoire réservé",
          content: `${reservation.firstName} ${reservation.lastName} (${reservation.email}) a réservé un rendez-vous pour le ${new Date(reservation.calendlySlotStart).toLocaleDateString("fr-FR")}`,
        });

        return {
          success: true,
          teamsLink,
        };
      } catch (error) {
        console.error("[Appointment] Error confirming payment:", error);
        throw error;
      }
    }),

  /**
   * Annule une réservation
   */
  cancelReservation: publicProcedure
    .input(z.object({ reservationId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        await cancelAppointmentReservation(input.reservationId);
        return { success: true };
      } catch (error) {
        console.error("[Appointment] Error cancelling reservation:", error);
        throw error;
      }
    }),
});

/**
 * Génère un lien Teams pour le rendez-vous
 */
function generateTeamsLink(participantName: string, appointmentDate: Date): string {
  return `https://teams.microsoft.com/l/meetup-join/19:meeting_${Date.now()}@thread.v2/0?context=%7B%22Tid%22:%22...%22,%22Oid%22:%22...%22%7D`;
}

/**
 * Envoie l'email de confirmation du rendez-vous
 */
async function sendAppointmentConfirmationEmail(data: {
  firstName: string;
  lastName: string;
  email: string;
  appointmentDate: string;
  teamsLink: string;
  sessionId: string;
}): Promise<void> {
  const sendgridApiKey = process.env.SENDGRID_API_KEY;
  if (!sendgridApiKey) {
    console.warn("[Email] SendGrid API key not configured");
    return;
  }

  try {
    sgMail.setApiKey(sendgridApiKey);

    const appointmentDate = new Date(data.appointmentDate);

    const html = getAppointmentConfirmationEmail({
      recipientName: `${data.firstName} ${data.lastName}`,
      appointmentDate: appointmentDate.toLocaleDateString("fr-FR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      appointmentTime: appointmentDate.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      teamsLink: data.teamsLink,
      sessionId: data.sessionId,
    });

    await sgMail.send({
      to: data.email,
      from: "contact@highlevel.business",
      subject: "Confirmation de votre rendez-vous exploratoire",
      html,
    });
  } catch (error) {
    console.error("[Email] Error sending confirmation email:", error);
  }
}
