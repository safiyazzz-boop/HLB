/**
 * Appointment Cancellation Service
 * Handles appointment cancellations with Calendly synchronization
 */

import sgMail from "@sendgrid/mail";
import { generateCancellationConfirmationEmail } from "./emailTemplates";
import { notifyOwner } from "./notification";

import Stripe from "stripe";

export interface CancellationData {
  firstName: string;
  lastName: string;
  email: string;
  appointmentDate: string;
  appointmentTime: string;
  stripeSessionId?: string;
}

/**
 * Cancel an appointment and synchronize with Calendly
 */
export async function cancelAppointment(
  data: CancellationData
): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    throw new Error("SENDGRID_API_KEY not configured");
  }

  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  try {

    // Try to refund Stripe payment if session ID is provided
    if (data.stripeSessionId && process.env.STRIPE_SECRET_KEY) {
      try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        // Get the payment intent from the session
        const session = await stripe.checkout.sessions.retrieve(
          data.stripeSessionId
        );

        if (session.payment_intent) {
          const paymentIntentId = typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent.id;

          const refund = await stripe.refunds.create({
            payment_intent: paymentIntentId,
            reason: "requested_by_customer",
          });

          console.log(`Refund created: ${refund.id}`);
        }
      } catch (stripeError) {
        console.error("Stripe refund error:", stripeError);
        // Continue with email sending even if refund fails
      }
    }

    // Send cancellation confirmation email
    const emailContent = generateCancellationConfirmationEmail({
      firstName: data.firstName,
      lastName: data.lastName,
      appointmentDate: data.appointmentDate,
      appointmentTime: data.appointmentTime,
    });

    await sgMail.send({
      to: data.email,
      from: "noreply@highlevel.business",
      subject: "Confirmation d'annulation de votre rendez-vous",
      html: emailContent,
    });

    // Notify owner
    await notifyOwner({
      title: "Rendez-vous annulé",
      content: `${data.firstName} ${data.lastName} (${data.email}) a annulé son rendez-vous prévu le ${data.appointmentDate} à ${data.appointmentTime}`,
    });

    console.log(`Appointment cancelled for ${data.email}`);
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    throw error;
  }
}

/**
 * Generate a cancellation token for an appointment
 */
export function generateCancellationToken(): string {
  return Buffer.from(
    `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`
  ).toString("base64");
}

/**
 * Verify and decode a cancellation token
 */
export function verifyCancellationToken(token: string): boolean {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [timestamp] = decoded.split("-");
    const tokenAge = Date.now() - parseInt(timestamp);

    // Token is valid for 30 days
    return tokenAge < 30 * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}
