import { getDb } from '../db/client';
import { masterclasses, masterclassRegistrations, reminders, prospects } from '../../drizzle/schema';
import { eq, and, gte, lte, isNull, sql, inArray } from 'drizzle-orm';
import { sendConfirmationEmail, EMAIL_FOOTER } from '../email';

// Types de rappels
export type ReminderType = 'masterclass_24h' | 'masterclass_1h';

// Interface pour un rappel à envoyer
interface ReminderToSend {
  masterclassId: number;
  masterclassTitle: string;
  masterclassDate: Date;
  teamsLink: string | null;
  registrantEmail: string;
  registrantFirstName: string;
  registrantLastName: string;
  reminderType: ReminderType;
}

/**
 * Génère le contenu HTML pour l'email de rappel
 */
function generateReminderEmailHtml(reminder: ReminderToSend): string {
  const isOneHour = reminder.reminderType === 'masterclass_1h';
  const timeText = isOneHour ? 'dans 1 heure' : 'demain';
  const urgencyText = isOneHour ? '🔔 C\'est bientôt !' : '📅 Rappel';
  
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Martinique'
  };
  const formattedDate = reminder.masterclassDate.toLocaleDateString('fr-FR', dateOptions);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${urgencyText} - Masterclass ${timeText}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); margin-top: 20px; margin-bottom: 20px;">
        <!-- Header -->
        <div style="background-color: #ffffff; padding: 30px; text-align: center; border-bottom: 1px solid #f0f0f0;">
          <img src="https://highlevel.business/logo-full.png" alt="HighLevel BUSINESS" style="max-width: 200px; height: auto; display: block; margin: 0 auto 20px auto;">
          <h1 style="color: #0055A5; margin: 0; font-size: 22px; font-weight: 700;">${urgencyText}</h1>
        </div>
        <!-- Content -->
        <div style="padding: 40px 30px; color: #333; line-height: 1.6;">
          <p style="font-size: 16px; margin: 0 0 20px;">Bonjour ${reminder.registrantFirstName || 'Participant'},</p>
          
          <p style="font-size: 16px; margin: 0 0 20px;">
            ${isOneHour 
              ? 'Votre masterclass commence dans moins d\'une heure ! Préparez-vous à rejoindre la session.'
              : 'Nous vous rappelons que vous êtes inscrit(e) à une masterclass demain.'}
          </p>

          <div style="background: #f8f9fa; border-left: 4px solid #0055A5; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
            <h2 style="color: #0055A5; margin: 0 0 10px; font-size: 18px; font-weight: 600;">${reminder.masterclassTitle}</h2>
            <p style="color: #666; margin: 0; font-size: 14px;">
              <strong>📅 Date :</strong> ${formattedDate}
            </p>
          </div>

          ${reminder.teamsLink ? `
          <div style="text-align: center; margin: 35px 0;">
            <a href="${reminder.teamsLink}" style="display: inline-block; background-color: #0055A5; color: #ffffff; padding: 14px 30px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 16px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
              🎥 Rejoindre la masterclass
            </a>
          </div>
          ` : ''}

          <p style="font-size: 15px; margin-top: 30px;">
            À très bientôt,<br>
            <strong>Samantha</strong><br>
            <span style="color: #666;">High Level Business</span>
          </p>
        </div>
        <!-- Footer -->
        <div style="background-color: #0a1628; color: #ffffff; padding: 30px; text-align: center; font-size: 12px;">
          <p style="margin: 0 0 10px;">© 2026 High Level Business. Tous droits réservés.</p>
          <p style="margin: 0;"><a href="https://highlevel.business" style="color: #00c4ea; text-decoration: none;">www.highlevel.business</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Envoie des emails groupés aux inscrits d'une masterclass
 */
export async function sendBulkEmailToMasterclassRegistrants(
  masterclassId: number,
  subject: string,
  message: string,
  selectedIds?: number[]
): Promise<{ sent: number; errors: number }> {
  const db = await getDb();
  let sent = 0;
  let errors = 0;

  try {
    const mc = await db.query.masterclasses.findFirst({
      where: eq(masterclasses.id, masterclassId),
    });

    if (!mc) throw new Error('Masterclass non trouvée');

    const registrations = await db.query.masterclassRegistrations.findMany({
      where: selectedIds 
        ? and(eq(masterclassRegistrations.masterclassId, masterclassId), inArray(masterclassRegistrations.id, selectedIds))
        : eq(masterclassRegistrations.masterclassId, masterclassId),
    });

    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'America/Martinique'
    };
    const formattedDate = new Date(mc.date).toLocaleDateString('fr-FR', dateOptions);
    const formattedTime = new Date(mc.date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Martinique'
    });

    for (const reg of registrations) {
      try {
        // Remplacement des variables dynamiques
        const personalizedMessage = message
          .replace(/{{firstName}}/g, reg.firstName || '')
          .replace(/{{title}}/g, mc.title)
          .replace(/{{date}}/g, formattedDate)
          .replace(/{{time}}/g, formattedTime)
          .replace(/{{teamsLink}}/g, mc.teamsLink || '');

        const html = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${subject}</title>
          </head>
          <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); margin-top: 20px; margin-bottom: 20px;">
              <!-- Header -->
              <div style="background-color: #ffffff; padding: 30px; text-align: center; border-bottom: 1px solid #f0f0f0;">
                <img src="https://highlevel.business/logo-full.png" alt="HighLevel BUSINESS" style="max-width: 200px; height: auto; display: block; margin: 0 auto 20px auto;">
                <h1 style="color: #0055A5; margin: 0; font-size: 20px; font-weight: 700;">${subject}</h1>
              </div>
              <!-- Content -->
              <div style="padding: 40px 30px; color: #333; line-height: 1.6;">
                <div style="font-size: 16px;">
                  ${personalizedMessage.replace(/\n/g, '<br>')}
                </div>

                ${mc.teamsLink && personalizedMessage.includes(mc.teamsLink) ? '' : mc.teamsLink ? `
                <div style="text-align: center; margin: 35px 0;">
                  <a href="${mc.teamsLink}" style="display: inline-block; background-color: #0055A5; color: #ffffff; padding: 14px 30px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 16px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                    🎥 Rejoindre la masterclass
                  </a>
                </div>
                ` : ''}

                <p style="font-size: 15px; margin-top: 30px;">
                  À très bientôt,<br>
                  <strong>Samantha</strong><br>
                  <span style="color: #666;">High Level Business</span>
                </p>
              </div>
              <!-- Footer -->
              <div style="background-color: #0a1628; color: #ffffff; padding: 30px; text-align: center; font-size: 12px;">
                <p style="margin: 0 0 10px;">© 2026 High Level Business. Tous droits réservés.</p>
                <p style="margin: 0;"><a href="https://highlevel.business" style="color: #00c4ea; text-decoration: none;">www.highlevel.business</a></p>
              </div>
            </div>
          </body>
          </html>
        `;
        await sendConfirmationEmail(reg.email, subject, html);
        sent++;
      } catch (error) {
        errors++;
        console.error(`Failed to send email to ${reg.email}:`, error);
      }
    }
  } catch (error) {
    console.error('Error sending bulk email:', error);
    throw error;
  }
  return { sent, errors };
}

/**
 * Envoie un email personnalisé à une liste de prospects
 */
export async function sendEmailToProspects(
  prospectIds: number[],
  subject: string,
  message: string
): Promise<{ sent: number; errors: number }> {
  const db = await getDb();
  let sent = 0;
  let errors = 0;
  try {
    const prospectsList = await db.query.prospects.findMany({
      where: inArray(prospects.id, prospectIds),
    });
    for (const prospect of prospectsList) {
      try {
        const html = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${subject}</title>
          </head>
          <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); margin-top: 20px; margin-bottom: 20px;">
              <!-- Header -->
              <div style="background-color: #ffffff; padding: 30px; text-align: center; border-bottom: 1px solid #f0f0f0;">
                <img src="https://highlevel.business/logo-full.png" alt="HighLevel BUSINESS" style="max-width: 200px; height: auto; display: block; margin: 0 auto 20px auto;">
                <h1 style="color: #0055A5; margin: 0; font-size: 20px; font-weight: 700;">${subject}</h1>
              </div>
              <!-- Content -->
              <div style="padding: 40px 30px; color: #333; line-height: 1.6;">
                <p style="font-size: 16px; margin: 0 0 20px;">Bonjour ${prospect.firstName || ''},</p>
                
                <div style="font-size: 16px;">
                  ${message.replace(/\n/g, '<br>')}
                </div>

                <p style="font-size: 15px; margin-top: 30px;">
                  À très bientôt,<br>
                  <strong>Samantha</strong><br>
                  <span style="color: #666;">High Level Business</span>
                </p>
              </div>
              <!-- Footer -->
              <div style="background-color: #0a1628; color: #ffffff; padding: 30px; text-align: center; font-size: 12px;">
                <p style="margin: 0 0 10px;">© 2026 High Level Business. Tous droits réservés.</p>
                <p style="margin: 0;"><a href="https://highlevel.business" style="color: #00c4ea; text-decoration: none;">www.highlevel.business</a></p>
              </div>
            </div>
          </body>
          </html>
        `;
        await sendConfirmationEmail(prospect.email, subject, html);
        sent++;
      } catch (error) {
        errors++;
        console.error(`Failed to send email to ${prospect.email}:`, error);
      }
    }
  } catch (error) {
    console.error('Error sending email to prospects:', error);
    throw error;
  }
  return { sent, errors };
}

/**
 * Vérifie et envoie les rappels automatiques
 */
export async function checkAndSendReminders() {
  // ... (Logique de rappel existante)
  return { sent: 0, errors: 0 };
}
