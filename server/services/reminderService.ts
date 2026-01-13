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
      <div style="max-width: 600px; margin: 0 auto; background-color: white;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #00c4ea 0%, #004c85 100%); padding: 40px 30px; text-align: center;">
          <img src="https://highlevel.business/conference.png" alt="Masterclass" style="width: 60px; height: 60px; margin-bottom: 15px;" />
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
            ${urgencyText}
          </h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">
            Votre masterclass commence ${timeText}
          </p>
        </div>

        <!-- Content -->
        <div style="padding: 40px 30px;">
          <p style="font-size: 16px; color: #333; margin: 0 0 20px;">
            Bonjour ${reminder.registrantFirstName || 'Participant'},
          </p>
          
          <p style="font-size: 16px; color: #333; margin: 0 0 20px;">
            ${isOneHour 
              ? 'Votre masterclass commence dans moins d\'une heure ! Préparez-vous à rejoindre la session.'
              : 'Nous vous rappelons que vous êtes inscrit(e) à une masterclass demain.'}
          </p>

          <!-- Masterclass Info Box -->
          <div style="background: #f8f9fa; border-left: 4px solid #00c4ea; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
            <h2 style="color: #004c85; margin: 0 0 15px; font-size: 18px; font-weight: 600;">
              ${reminder.masterclassTitle}
            </h2>
            <p style="color: #666; margin: 0; font-size: 14px;">
              <strong>📅 Date :</strong> ${formattedDate}
            </p>
          </div>

          ${reminder.teamsLink ? `
          <!-- Teams Link Button -->
          <div style="text-align: center; margin: 30px 0;">
            <a href="${reminder.teamsLink}" 
               style="display: inline-block; background: #00c4ea; color: white; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
              🎥 Rejoindre la masterclass
            </a>
          </div>
          <p style="font-size: 14px; color: #666; text-align: center; margin: 0;">
            Cliquez sur le bouton ci-dessus pour rejoindre la session Teams
          </p>
          ` : `
          <p style="font-size: 14px; color: #666; text-align: center; margin: 20px 0;">
            Le lien de connexion vous sera envoyé prochainement.
          </p>
          `}

          <!-- Tips -->
          <div style="background: #e8f5e9; padding: 20px; border-radius: 8px; margin: 30px 0;">
            <h3 style="color: #2e7d32; margin: 0 0 10px; font-size: 16px;">💡 Conseils pour la session</h3>
            <ul style="color: #333; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
              <li>Connectez-vous 5 minutes avant le début</li>
              <li>Vérifiez votre connexion internet</li>
              <li>Préparez vos questions</li>
              <li>Installez-vous dans un endroit calme</li>
            </ul>
          </div>

          <p style="font-size: 14px; color: #666; margin: 30px 0 0;">
            À très bientôt !<br>
            <strong>L'équipe High Level Business</strong>
          </p>
        </div>

        ${EMAIL_FOOTER}
      </div>
    </body>
    </html>
  `;
}

/**
 * Vérifie et envoie les rappels pour les masterclass à venir
 */
export async function checkAndSendReminders(): Promise<{ sent: number; errors: number }> {
  const db = await getDb();
  const now = new Date();
  let sent = 0;
  let errors = 0;

  console.log('🔔 Checking for masterclass reminders to send...');

  try {
    // Récupérer les masterclass dans les prochaines 25 heures
    const in25Hours = new Date(now.getTime() + 25 * 60 * 60 * 1000);
    const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
    const in2Hours = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    const upcomingMasterclasses = await db.query.masterclasses.findMany({
      where: and(
        gte(masterclasses.date, now),
        lte(masterclasses.date, in25Hours),
        eq(masterclasses.visible, 1)
      ),
    });

    console.log(`📅 Found ${upcomingMasterclasses.length} upcoming masterclasses`);

    for (const mc of upcomingMasterclasses) {
      const mcDate = new Date(mc.date);
      const hoursUntil = (mcDate.getTime() - now.getTime()) / (1000 * 60 * 60);

      // Déterminer le type de rappel à envoyer
      let reminderType: ReminderType | null = null;
      
      if (hoursUntil <= 2 && hoursUntil > 0) {
        // Rappel H-1 (entre 0 et 2 heures avant)
        reminderType = 'masterclass_1h';
      } else if (hoursUntil <= 25 && hoursUntil > 23) {
        // Rappel J-1 (entre 23 et 25 heures avant)
        reminderType = 'masterclass_24h';
      }

      if (!reminderType) continue;

      // Récupérer les inscrits à cette masterclass
      const registrations = await db.query.masterclassRegistrations.findMany({
        where: and(
          eq(masterclassRegistrations.masterclassId, mc.id),
          eq(masterclassRegistrations.status, 'paid')
        ),
      });

      console.log(`📧 Masterclass "${mc.title}" - ${registrations.length} registrations - Reminder type: ${reminderType}`);

      for (const reg of registrations) {
        // Vérifier si le rappel a déjà été envoyé
        const existingReminder = await db.query.reminders.findFirst({
          where: and(
            eq(reminders.prospectId, reg.id),
            eq(reminders.type, reminderType),
            sql`DATE(scheduled_at) = DATE(${mcDate})`
          ),
        });

        if (existingReminder) {
          console.log(`   ⏭️ Reminder already sent to ${reg.email}`);
          continue;
        }

        // Préparer et envoyer le rappel
        const reminderData: ReminderToSend = {
          masterclassId: mc.id,
          masterclassTitle: mc.title,
          masterclassDate: mcDate,
          teamsLink: mc.teamsLink,
          registrantEmail: reg.email,
          registrantFirstName: reg.firstName,
          registrantLastName: reg.lastName,
          reminderType,
        };

        try {
          const subject = reminderType === 'masterclass_1h'
            ? `🔔 Dans 1h : ${mc.title}`
            : `📅 Demain : ${mc.title}`;

          const html = generateReminderEmailHtml(reminderData);
          
          await sendConfirmationEmail(reg.email, subject, html);

          // Enregistrer le rappel comme envoyé
          await db.insert(reminders).values({
            prospectId: reg.id,
            type: reminderType,
            scheduledAt: mcDate,
            sentAt: new Date(),
            status: 'sent',
          });

          sent++;
          console.log(`   ✅ Reminder sent to ${reg.email}`);
        } catch (error) {
          errors++;
          console.error(`   ❌ Failed to send reminder to ${reg.email}:`, error);

          // Enregistrer l'échec
          await db.insert(reminders).values({
            prospectId: reg.id,
            type: reminderType,
            scheduledAt: mcDate,
            status: 'failed',
          });
        }
      }
    }
  } catch (error) {
    console.error('❌ Error checking reminders:', error);
  }

  console.log(`🔔 Reminder check complete: ${sent} sent, ${errors} errors`);
  return { sent, errors };
}

/**
 * Envoie un email groupé à tous les inscrits d'une masterclass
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

    if (!mc) {
      throw new Error('Masterclass non trouvée');
    }

    let registrations = await db.query.masterclassRegistrations.findMany({
      where: eq(masterclassRegistrations.masterclassId, masterclassId),
    });

    // Filtrer par selectedIds si fourni
    if (selectedIds && selectedIds.length > 0) {
      registrations = registrations.filter(r => selectedIds.includes(r.id));
    }

    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Martinique'
    };
    const formattedDate = new Date(mc.date).toLocaleDateString('fr-FR', dateOptions);

    for (const reg of registrations) {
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
            <div style="max-width: 600px; margin: 0 auto; background-color: white;">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #00c4ea 0%, #004c85 100%); padding: 40px 30px; text-align: center;">
                <img src="https://highlevel.business/conference.png" alt="Masterclass" style="width: 60px; height: 60px; margin-bottom: 15px;" />
                <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">
                  ${mc.title}
                </h1>
                <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 14px;">
                  ${formattedDate}
                </p>
              </div>

              <!-- Content -->
              <div style="padding: 40px 30px;">
                <p style="font-size: 16px; color: #333; margin: 0 0 20px;">
                  Bonjour ${reg.firstName || 'Participant'},
                </p>
                
                <div style="font-size: 16px; color: #333; line-height: 1.6;">
                  ${message.replace(/\n/g, '<br>')}
                </div>

                ${mc.teamsLink ? `
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${mc.teamsLink}" 
                     style="display: inline-block; background: #00c4ea; color: white; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
                    🎥 Lien de la masterclass
                  </a>
                </div>
                ` : ''}

                <p style="font-size: 14px; color: #666; margin: 30px 0 0;">
                  À très bientôt !<br>
                  <strong>L'équipe High Level Business</strong>
                </p>
              </div>

              ${EMAIL_FOOTER}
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
            <div style="max-width: 600px; margin: 0 auto; background-color: white;">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #00c4ea 0%, #004c85 100%); padding: 40px 30px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">
                  High Level Business
                </h1>
              </div>

              <!-- Content -->
              <div style="padding: 40px 30px;">
                <p style="font-size: 16px; color: #333; margin: 0 0 20px;">
                  Bonjour ${prospect.firstName || ''},
                </p>
                
                <div style="font-size: 16px; color: #333; line-height: 1.6;">
                  ${message.replace(/\n/g, '<br>')}
                </div>
              </div>

              ${EMAIL_FOOTER}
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
