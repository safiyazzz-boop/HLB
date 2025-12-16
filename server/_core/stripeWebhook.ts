import Stripe from "stripe";
import { updateCalendlyEvent, findCalendlyEventByEmail, getCalendlyUserUri } from "./calendly";
import sgMail from "@sendgrid/mail";

let stripe: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripe && process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  if (!stripe) {
    throw new Error("STRIPE_SECRET_KEY not configured");
  }
  return stripe;
}

export async function handleStripeWebhook(
  body: string,
  signature: string
): Promise<void> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  }

  let event: Stripe.Event;

  try {
    const stripeClient = getStripe();
    event = stripeClient.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    throw error;
  }

  // Handle checkout.session.completed event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    
    // Check if this is an appointment payment
    if (session.metadata?.firstName && session.metadata?.email) {
      await handleAppointmentPaymentConfirmation(session);
    }
  }
}

async function handleAppointmentPaymentConfirmation(
  session: Stripe.Checkout.Session
): Promise<void> {
  const firstName = session.metadata?.firstName || "";
  const lastName = session.metadata?.lastName || "";
  const email = session.metadata?.email || "";
  const appointmentDate = session.metadata?.appointmentDate || "";
  const appointmentTime = session.metadata?.appointmentTime || "";
  const teamsLink = session.metadata?.teamsLink || "";

  if (!email || !appointmentDate || !appointmentTime || !teamsLink) {
    console.warn("Missing required metadata for appointment confirmation");
    return;
  }

  try {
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
