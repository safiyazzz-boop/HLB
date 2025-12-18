import sgMail from "@sendgrid/mail";
import { getMasterclassPaymentByStripeSessionId, getMasterclassById } from "./db";
import { ENV } from "./_core/env";

/**
 * Service for scheduling and sending reminder notifications
 * Sends reminders 24 hours before masterclass or appointment
 */

interface ReminderTask {
  type: "masterclass" | "appointment";
  email: string;
  firstName: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventLink: string;
  scheduledFor: Date;
}

const scheduledReminders = new Map<string, NodeJS.Timeout>();

/**
 * Schedule a reminder for an event
 */
export function scheduleReminder(task: ReminderTask): void {
  const taskId = `${task.type}-${task.email}-${task.eventDate}`;

  // Cancel existing reminder if any
  if (scheduledReminders.has(taskId)) {
    clearTimeout(scheduledReminders.get(taskId)!);
  }

  const now = new Date();
  const delayMs = task.scheduledFor.getTime() - now.getTime();

  if (delayMs <= 0) {
    console.warn(`[ReminderService] Reminder time is in the past for ${taskId}`);
    sendReminder(task).catch(error => {
      console.error(`[ReminderService] Failed to send immediate reminder:`, error);
    });
    return;
  }

  console.log(`[ReminderService] Scheduled reminder for ${taskId} in ${Math.round(delayMs / 1000)}s`);

  const timeout = setTimeout(async () => {
    try {
      await sendReminder(task);
      scheduledReminders.delete(taskId);
    } catch (error) {
      console.error(`[ReminderService] Failed to send reminder for ${taskId}:`, error);
    }
  }, delayMs);

  scheduledReminders.set(taskId, timeout);
}

/**
 * Send reminder email
 */
async function sendReminder(task: ReminderTask): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    console.error("[ReminderService] SENDGRID_API_KEY not configured");
    return;
  }

  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const reminderHtml = generateReminderEmail(task);

  try {
    await sgMail.send({
      to: task.email,
      from: "noreply@highlevel.business",
      subject: `Rappel: ${task.eventTitle} demain à ${task.eventTime}`,
      html: reminderHtml,
    });

    console.log(`[ReminderService] Reminder sent to ${task.email} for ${task.eventTitle}`);
  } catch (error) {
    console.error(`[ReminderService] Failed to send email:`, error);
    throw error;
  }
}

/**
 * Generate reminder email HTML
 */
function generateReminderEmail(task: ReminderTask): string {
  const eventTypeLabel = task.type === "masterclass" ? "Masterclass" : "Rendez-vous";
  const eventTypeColor = task.type === "masterclass" ? "#FF9500" : "#0087B2";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #f9f9f9; }
    .header { background: linear-gradient(135deg, #004c85 0%, #0087b2 100%); color: white; padding: 40px 20px; text-align: center; }
    .content { background-color: white; padding: 40px 30px; }
    .reminder-box { background-color: ${eventTypeColor}15; border-left: 4px solid ${eventTypeColor}; padding: 20px; border-radius: 4px; margin: 20px 0; }
    .reminder-box h2 { color: ${eventTypeColor}; margin: 0 0 10px 0; }
    .event-details { background-color: #f5f5f5; padding: 15px; border-radius: 4px; margin: 20px 0; }
    .event-details p { margin: 8px 0; }
    .event-details strong { color: #004c85; }
    .cta-button { display: inline-block; background-color: ${eventTypeColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 20px 0; }
    .footer { background-color: #004c85; color: white; padding: 30px 20px; text-align: center; font-size: 14px; }
    .footer a { color: #00c4ea; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0; font-size: 32px; font-weight: bold;">Rappel Important ⏰</h2>
    </div>
    <div class="content">
      <p>Bonjour ${task.firstName},</p>
      
      <div class="reminder-box">
        <h2>Votre ${eventTypeLabel} est demain !</h2>
        <p>Ne l'oubliez pas, votre ${eventTypeLabel.toLowerCase()} a lieu demain à ${task.eventTime}.</p>
      </div>

      <div class="event-details">
        <p><strong>Événement :</strong> ${task.eventTitle}</p>
        <p><strong>Date :</strong> ${task.eventDate}</p>
        <p><strong>Heure :</strong> ${task.eventTime}</p>
      </div>

      <p>Assurez-vous d'avoir une bonne connexion internet et que votre appareil est chargé.</p>

      <div style="text-align: center;">
        <a href="${task.eventLink}" class="cta-button">Accéder à la ${eventTypeLabel.toLowerCase()}</a>
      </div>

      <p style="color: #999; font-size: 14px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
        Si vous avez des questions ou besoin d'aide, n'hésitez pas à nous contacter à <a href="mailto:direction@highlevel.business" style="color: #00c4ea; text-decoration: none;">direction@highlevel.business</a>
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0; margin-bottom: 15px;"><strong>High Level Business</strong></p>
      <p style="margin: 0; margin-bottom: 10px; color: #ccc; font-size: 13px;">Conseil en optimisation fiscale et financement d'entreprise</p>
      <p style="margin: 0;"><a href="mailto:direction@highlevel.business">direction@highlevel.business</a> | <a href="tel:+33749028341">+33 7 49 02 83 41</a></p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Cancel a scheduled reminder
 */
export function cancelReminder(taskId: string): void {
  if (scheduledReminders.has(taskId)) {
    clearTimeout(scheduledReminders.get(taskId)!);
    scheduledReminders.delete(taskId);
    console.log(`[ReminderService] Reminder cancelled for ${taskId}`);
  }
}

/**
 * Get all scheduled reminders
 */
export function getScheduledReminders(): string[] {
  return Array.from(scheduledReminders.keys());
}

/**
 * Clear all scheduled reminders (useful for testing)
 */
export function clearAllReminders(): void {
  scheduledReminders.forEach(timeout => clearTimeout(timeout));
  scheduledReminders.clear();
  console.log("[ReminderService] All reminders cleared");
}
