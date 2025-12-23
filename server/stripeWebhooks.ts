import Stripe from "stripe";
import sgMail from "@sendgrid/mail";
import { getMasterclassPaymentByStripeSessionId, updateMasterclassPaymentStatus, getMasterclassById, getAppointmentByStripeSessionId, updateAppointmentStatus, updateAppointmentTeamsLink } from "./db";
import { getMasterclassConfirmationEmail } from "./emailTemplates";
import { ENV } from "./_core/env";
import { updateCalendlyEvent, cancelCalendlyEvent } from "./_core/calendly";
import { scheduleReminder } from "./reminderService";

let stripe: InstanceType<typeof Stripe> | null = null;



function getStripe() {
  if (!stripe && ENV.stripeSecretKey) {
    stripe = new Stripe(ENV.stripeSecretKey);
  }
  return stripe;
}

/**
 * Handle Stripe webhook events
 * This should be called from an Express endpoint at POST /api/webhooks/stripe
 */
export async function handleStripeWebhook(event: Stripe.Event) {
  console.log(`[Stripe Webhook] Event type: ${event.type}`);

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "payment_intent.succeeded":
        console.log("[Stripe Webhook] Payment intent succeeded");
        break;

      case "payment_intent.payment_failed":
        console.log("[Stripe Webhook] Payment intent failed");
        break;

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    console.error("[Stripe Webhook] Error handling event:", error);
    throw error;
  }
}

/**
 * Handle checkout.session.completed event
 * Send confirmation email when payment is successful
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log(`[Stripe Webhook] Checkout session completed: ${session.id}`);

  try {
    // Check if this is an appointment or masterclass
    const appointment = await getAppointmentByStripeSessionId(session.id);
    if (appointment) {
      // Handle appointment payment
      await updateAppointmentStatus(appointment.id, "paid", new Date());
      console.log(`[Stripe Webhook] Appointment status updated to paid for ID: ${appointment.id}`);
      
      // Update Calendly event with Teams link if event URI is available
      const teamsLink = process.env.TEAMS_LINK_MASTERCLASS_1 || "https://teams.microsoft.com";
      if (appointment.calendlySlot) {
        try {
          // Parse the calendlySlot JSON to get the event URI
          const slotData = JSON.parse(appointment.calendlySlot);
          if (slotData.uri) {
            await updateCalendlyEvent(slotData.uri, teamsLink);
            console.log(`[Stripe Webhook] Calendly event updated with Teams link for appointment ID: ${appointment.id}`);
          }
        } catch (error) {
          console.warn(`[Stripe Webhook] Could not update Calendly event: ${error}`);
        }
      }
      
      // Send confirmation email with Teams link
      if (!process.env.SENDGRID_API_KEY) {
        console.error("[Stripe Webhook] SENDGRID_API_KEY not configured");
        return;
      }

      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      
      const htmlContent = `
        <html>
          <body style="font-family: Arial, sans-serif; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #004c85;">Confirmation de votre rendez-vous exploratoire</h1>
              <p>Bonjour ${appointment.firstName},</p>
              <p>Merci pour votre paiement ! Votre rendez-vous exploratoire est confirmé.</p>
              <p><strong>Détails du rendez-vous :</strong></p>
              <ul>
                <li>Créneau : ${appointment.calendlySlot || 'À confirmer'}</li>
                <li>Durée : 20 minutes</li>
                <li>Lien Teams : <a href="${teamsLink}">${teamsLink}</a></li>
              </ul>
              <p>Un rappel vous sera envoyé 24 heures avant le rendez-vous.</p>
              <p>Cordialement,<br>Samantha PIERRE-LEANDRE</p>
            </div>
          </body>
        </html>
      `;
      
      await sgMail.send({
        to: appointment.email,
        from: "noreply@highlevel.business",
        subject: "Confirmation de votre rendez-vous exploratoire",
        html: htmlContent,
      });

      await updateAppointmentTeamsLink(appointment.id, teamsLink);
      console.log(`[Stripe Webhook] Confirmation email sent to ${appointment.email}`);
      
      // Schedule reminder email 24 hours before appointment
      try {
        if (appointment.scheduledAt) {
          const reminderTime = new Date(appointment.scheduledAt.getTime() - 24 * 60 * 60 * 1000);
          scheduleReminder({
            type: "appointment",
            email: appointment.email,
            firstName: appointment.firstName,
            eventTitle: "Rendez-vous exploratoire",
            eventDate: appointment.scheduledAt.toISOString().split('T')[0],
            eventTime: appointment.scheduledAt.toISOString().split('T')[1].substring(0, 5),
            eventLink: teamsLink,
            scheduledFor: reminderTime,
          });
          console.log(`[Stripe Webhook] Reminder scheduled for ${appointment.email} for appointment`);
        }
      } catch (error) {
        console.warn(`[Stripe Webhook] Failed to schedule appointment reminder: ${error}`);
      }
      return;
    }

    // Original masterclass handling
    const payment = await getMasterclassPaymentByStripeSessionId(session.id);
    if (!payment) {
      console.error(`[Stripe Webhook] Payment not found for session: ${session.id}`);
      return;
    }

    // Update payment status to paid
    await updateMasterclassPaymentStatus(payment.id, "paid", new Date());
    console.log(`[Stripe Webhook] Payment status updated to paid for payment ID: ${payment.id}`);

    // Get masterclass details
    const masterclass = await getMasterclassById(payment.masterclassId);
    if (!masterclass) {
      console.error(`[Stripe Webhook] Masterclass not found for ID: ${payment.masterclassId}`);
      return;
    }

    // Send confirmation email
    if (!process.env.SENDGRID_API_KEY) {
      console.error("[Stripe Webhook] SENDGRID_API_KEY not configured");
      return;
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    // Format date and time
    const masterclassDate = masterclass.date;
    const masterclassTime = `${masterclass.timeHour}:${masterclass.timeMinute}`;

    // Get Teams link (placeholder if not available)
    const teamsLink = masterclass.teamsLink || "https://teams.microsoft.com";

    const htmlContent = getMasterclassConfirmationEmail({
      recipientName: payment.firstName,
      masterclassTitle: masterclass.title,
      masterclassDate: masterclassDate,
      masterclassTime: masterclassTime,
      zoomLink: teamsLink,
      sessionId: session.id,
    });

    await sgMail.send({
      to: payment.email,
      from: "noreply@highlevel.business",
      subject: `Confirmation: ${masterclass.title}`,
      html: htmlContent,
    });

    console.log(`[Stripe Webhook] Confirmation email sent to ${payment.email}`);
    
    // Schedule reminder email 24 hours before masterclass
    try {
      scheduleReminder({
        type: "masterclass",
        email: payment.email,
        firstName: payment.firstName,
        eventTitle: masterclass.title,
        eventDate: masterclass.date,
        eventTime: `${masterclass.timeHour}:${masterclass.timeMinute}`,
        eventLink: teamsLink,
        scheduledFor: new Date(new Date(`${masterclass.date}T${masterclass.timeHour}:${masterclass.timeMinute}`).getTime() - 24 * 60 * 60 * 1000),
      });
      console.log(`[Stripe Webhook] Reminder scheduled for ${payment.email} for masterclass: ${masterclass.title}`);
    } catch (error) {
      console.warn(`[Stripe Webhook] Failed to schedule reminder: ${error}`);
    }
  } catch (error) {
    console.error("[Stripe Webhook] Error handling checkout.session.completed:", error);
    throw error;
  }
}

/**
 * Verify Stripe webhook signature
 * This should be called before processing the webhook
 */
export function verifyStripeWebhookSignature(
  body: string,
  signature: string,
  secret: string
): Stripe.Event | null {
  const stripeClient = getStripe();
  if (!stripeClient) {
    console.error("[Stripe Webhook] Stripe client not initialized");
    return null;
  }

  try {
    const event = stripeClient.webhooks.constructEvent(body, signature, secret);
    return event;
  } catch (error) {
    console.error("[Stripe Webhook] Signature verification failed:", error);
    return null;
  }
}
