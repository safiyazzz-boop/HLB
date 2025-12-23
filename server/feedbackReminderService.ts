import sgMail from "@sendgrid/mail";
import { getMasterclassPaymentByStripeSessionId, getMasterclassById } from "./db";
import { getMasterclassFeedbackEmail } from "./emailTemplates/masterclassFeedback";

export async function scheduleFeedbackReminder(data: {
  email: string;
  firstName: string;
  masterclassId: number;
  masterclassTitle: string;
  masterclassDate: string;
  masterclassTime: string;
}) {
  try {
    // Parse masterclass date and time
    const [year, month, day] = data.masterclassDate.split('-').map(Number);
    const [hour, minute] = data.masterclassTime.split(':').map(Number);
    
    const masterclassDateTime = new Date(year, month - 1, day, hour, minute);
    
    // Schedule feedback email for 24 hours after masterclass
    const feedbackTime = new Date(masterclassDateTime.getTime() + 24 * 60 * 60 * 1000);
    const now = new Date();
    const delayMs = feedbackTime.getTime() - now.getTime();

    if (delayMs > 0) {
      setTimeout(async () => {
        try {
          if (!process.env.SENDGRID_API_KEY) {
            console.error("[Feedback Reminder] SENDGRID_API_KEY not configured");
            return;
          }

          sgMail.setApiKey(process.env.SENDGRID_API_KEY);

          const baseUrl = process.env.VITE_APP_ID 
            ? `https://${process.env.VITE_APP_ID}.manus.space` 
            : 'https://highlevel.business';
          
          const feedbackLink = `${baseUrl}/masterclass-feedback?masterclassId=${data.masterclassId}&title=${encodeURIComponent(data.masterclassTitle)}&email=${encodeURIComponent(data.email)}`;

          const htmlContent = getMasterclassFeedbackEmail({
            firstName: data.firstName,
            masterclassTitle: data.masterclassTitle,
            feedbackLink: feedbackLink,
          });

          await sgMail.send({
            to: [data.email, "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: `Feedback: ${data.masterclassTitle} - Votre avis nous intéresse !`,
            html: htmlContent,
          });

          console.log(`[Feedback Reminder] Email sent to ${data.email} for masterclass ${data.masterclassTitle}`);
        } catch (error) {
          console.error("[Feedback Reminder] Failed to send feedback email:", error);
        }
      }, delayMs);

      console.log(`[Feedback Reminder] Scheduled feedback email for ${data.email} in ${Math.round(delayMs / 1000 / 60)} minutes`);
    } else {
      console.log(`[Feedback Reminder] Masterclass already happened, sending feedback email immediately`);
      
      if (!process.env.SENDGRID_API_KEY) {
        console.error("[Feedback Reminder] SENDGRID_API_KEY not configured");
        return;
      }

      sgMail.setApiKey(process.env.SENDGRID_API_KEY);

      const baseUrl = process.env.VITE_APP_ID 
        ? `https://${process.env.VITE_APP_ID}.manus.space` 
        : 'https://highlevel.business';
      
      const feedbackLink = `${baseUrl}/masterclass-feedback?masterclassId=${data.masterclassId}&title=${encodeURIComponent(data.masterclassTitle)}&email=${encodeURIComponent(data.email)}`;

      const htmlContent = getMasterclassFeedbackEmail({
        firstName: data.firstName,
        masterclassTitle: data.masterclassTitle,
        feedbackLink: feedbackLink,
      });

      await sgMail.send({
        to: [data.email, "safiyazzz@gmail.com"],
        from: "noreply@highlevel.business",
        subject: `Feedback: ${data.masterclassTitle} - Votre avis nous intéresse !`,
        html: htmlContent,
      });

      console.log(`[Feedback Reminder] Feedback email sent immediately to ${data.email}`);
    }
  } catch (error) {
    console.error("[Feedback Reminder] Error scheduling feedback reminder:", error);
  }
}
