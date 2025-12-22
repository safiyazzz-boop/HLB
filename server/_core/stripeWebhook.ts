import Stripe from "stripe";
import { updateCalendlyEvent, findCalendlyEventByEmail, getCalendlyUserUri } from "./calendly";
import sgMail from "@sendgrid/mail";
import { createAppointment } from "../db";

let stripe: Stripe | null = null;

function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_CLE_SECRETE || process.env.STRIPE_SECRET_KEY;
  if (!stripe && secretKey) {
    stripe = new Stripe(secretKey);
  }
  if (!stripe) {
    throw new Error("STRIPE_CLE_SECRETE or STRIPE_SECRET_KEY not configured");
  }
  return stripe;
}

export async function handleStripeWebhook(
  body: string,
  signature: string
): Promise<void> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event: Stripe.Event;

  try {
    const stripeClient = getStripe();
    
    // In development with Stripe CLI, use the webhook secret
    // In production, require the webhook secret
    if (webhookSecret) {
      event = stripeClient.webhooks.constructEvent(body, signature, webhookSecret);
    } else if (process.env.NODE_ENV === "development") {
      // In development, parse the body directly if no secret is configured
      // This is only safe in development with Stripe CLI
      event = JSON.parse(body) as Stripe.Event;
      console.warn("⚠️  Warning: Webhook signature verification skipped (development mode)");
    } else {
      throw new Error("STRIPE_WEBHOOK_SECRET not configured");
    }
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    throw error;
  }

  // Handle checkout.session.completed event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    console.log("Checkout session completed:", JSON.stringify(session, null, 2));
    
    // Check if this is a masterclass payment
    if (session.metadata?.masterclassId && session.metadata?.firstName && session.metadata?.email) {
      await handleMasterclassPaymentConfirmation(session);
    }
    // Check if this is an appointment payment
    else if (session.metadata?.firstName && session.metadata?.email && session.metadata?.appointmentDate) {
      await handleAppointmentPaymentConfirmation(session);
    } else {
      console.warn("Missing metadata for payment. Metadata:", session.metadata);
    }
  }
}

async function handleMasterclassPaymentConfirmation(
  session: Stripe.Checkout.Session
): Promise<void> {
  const firstName = session.metadata?.firstName || "";
  const lastName = session.metadata?.lastName || "";
  const email = session.metadata?.email || "";
  const phone = session.metadata?.phone || "";
  const companyName = session.metadata?.companyName || "";
  const companyType = session.metadata?.companyType || "";
  const masterclassId = session.metadata?.masterclassId || "";

  if (!email) {
    console.warn("Missing email for masterclass payment confirmation");
    return;
  }

  try {
    // Update masterclass payment status to paid
    console.log(`Masterclass payment confirmed for ${email}`);

    if (!process.env.SENDGRID_API_KEY) {
      throw new Error("SENDGRID_API_KEY not configured");
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    // Send confirmation email
    await sgMail.send({
      to: email,
      from: "noreply@highlevel.business",
      subject: "Confirmation de votre inscription à la masterclass",
      html: `<p>Bonjour ${firstName} ${lastName},</p><p>Merci pour votre paiement! Vous êtes maintenant inscrit à la masterclass.</p><p>Vous recevrez bientôt un email avec le lien de connexion à la masterclass en visio (Teams).</p><p>A bientot!</p>`,
    });

    console.log(`Masterclass confirmation email sent to ${email}`);
  } catch (error) {
    console.error("Error handling masterclass payment confirmation:", error);
    throw error;
  }
}

async function handleAppointmentPaymentConfirmation(
  session: Stripe.Checkout.Session
): Promise<void> {
  const firstName = session.metadata?.firstName || "";
  const lastName = session.metadata?.lastName || "";
  const email = session.metadata?.email || "";
  const phone = session.metadata?.phone || "";
  const appointmentDate = session.metadata?.appointmentDate || "";
  const appointmentTime = session.metadata?.appointmentTime || "";
  const teamsLink = session.metadata?.teamsLink || "";
  const stripeSessionId = session.id || "";
  const stripePaymentId = session.payment_intent?.toString() || "";

  if (!email || !appointmentDate || !appointmentTime || !teamsLink) {
    console.warn("Missing required metadata for appointment confirmation");
    return;
  }

  try {
    // Save appointment to database
    await createAppointment({
      firstName,
      lastName,
      email,
      phone,
      subject: "Rendez-vous exploratoire",
      stripeSessionId,
      stripePaymentId,
      amount: session.amount_total || 0,
      status: "paid",
      teamsLink,
      teamsLinkSent: 1,
      paidAt: new Date(),
    });
    console.log(`Appointment saved to database for ${email}`);

    if (!process.env.SENDGRID_API_KEY) {
      throw new Error("SENDGRID_API_KEY not configured");
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    // Update Calendly event with Teams link
    try {
      const userUri = await getCalendlyUserUri();
      const eventUri = await findCalendlyEventByEmail(userUri, email, appointmentDate);
      
      if (eventUri) {
        await updateCalendlyEvent(eventUri, teamsLink);
        console.log("Calendly event updated with Teams link via webhook");
      }
    } catch (calendlyError) {
      console.error("Calendly update error:", calendlyError);
    }

    // Generate .ics file
    const icsContent = generateIcsFile({
      firstName,
      lastName,
      email,
      teamsLink,
      date: appointmentDate,
      time: appointmentTime,
    });

    // Send confirmation email
    await sgMail.send({
      to: email,
      from: "noreply@highlevel.business",
      subject: "Confirmation de votre rendez-vous exploratoire",
      html: `<p>Bonjour ${firstName} ${lastName},</p><p>Merci pour votre paiement! Voici les details de votre rendez-vous exploratoire:</p><p><strong>Date:</strong> ${appointmentDate}</p><p><strong>Heure:</strong> ${appointmentTime}</p><p><strong>Lien Teams:</strong> <a href="${teamsLink}">${teamsLink}</a></p><p>Vous trouverez ci-joint un fichier calendrier (.ics) que vous pouvez importer dans votre calendrier.</p><p>A bientot!</p>`,
      attachments: [
        {
          content: Buffer.from(icsContent).toString("base64"),
          filename: "rendez-vous.ics",
          type: "text/calendar",
          disposition: "attachment",
        },
      ],
    });

    console.log(`Appointment confirmation email sent to ${email}`);
  } catch (error) {
    console.error("Error handling appointment payment confirmation:", error);
    throw error;
  }
}

function generateIcsFile(data: {
  firstName: string;
  lastName: string;
  email: string;
  teamsLink: string;
  date: string;
  time: string;
}): string {
  const startDateTime = `${data.date.replace(/-/g, "")}T${data.time.replace(/:/g, "")}00`;
  const endDateTime = `${data.date.replace(/-/g, "")}T${String(parseInt(data.time.split(":")[0]) + 1).padStart(2, "0")}${data.time.split(":")[1]}00`;

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//High Level Business//Rendez-vous Exploratoire//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:${Date.now()}@highlevel.business
DTSTART:${startDateTime}
DTEND:${endDateTime}
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
CREATED:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
DESCRIPTION:Rendez-vous exploratoire avec Samantha PIERRE-LEANDRE\\\\n\\\\nLien Teams: ${data.teamsLink}
LAST-MODIFIED:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
LOCATION:${data.teamsLink}
SEQUENCE:0
STATUS:CONFIRMED
SUMMARY:Rendez-vous exploratoire - High Level Business
TRANSP:OPAQUE
END:VEVENT
END:VCALENDAR`;
}
