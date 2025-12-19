import Stripe from "stripe";
import sgMail from "@sendgrid/mail";
import { getMasterclassPaymentByStripeSessionId, updateMasterclassPaymentStatus, getMasterclassById } from "./db";
import { getMasterclassConfirmationEmail } from "./emailTemplates";
import { ENV } from "./_core/env";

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
    // Get payment record from database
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
