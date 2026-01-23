import nodemailer from 'nodemailer';
import { getDb, schema } from '../db';
import { eq, and, gte, lte, inArray } from 'drizzle-orm';
import { addEmailLog } from './emailHistoryService';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_PORT === '465',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendReminderEmail(email: string, masterclassTitle: string, masterclassDate: Date, hoursUntil: number) {
  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(masterclassDate);

  const logoUrl = process.env.VITE_APP_LOGO || 'https://high-level-business.com/logo.png';
  const reminderText = hoursUntil === 24 
    ? `Rappel : Votre masterclass commence dans 24 heures`
    : `Rappel : Votre masterclass commence dans 1 heure`;

  const htmlContent = `
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; }
          .logo { max-width: 150px; height: auto; }
          .content { padding: 20px 0; }
          .footer { background-color: #003366; color: white; padding: 20px; text-align: center; margin-top: 30px; }
          .button { display: inline-block; background-color: #003366; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="${logoUrl}" alt="High Level Business" class="logo">
          </div>
          
          <div class="content">
            <h2>${reminderText}</h2>
            <p>Bonjour,</p>
            <p>Nous vous rappelons que votre masterclass <strong>"${masterclassTitle}"</strong> aura lieu :</p>
            <p><strong>${formattedDate}</strong></p>
            <p>Préparez-vous et assurez-vous d'avoir une bonne connexion internet pour rejoindre la session.</p>
            <p>À très bientôt,<br>
            <strong>Samantha</strong><br>
            <strong>Équipe High Level Business</strong></p>
          </div>
          
          <div class="footer">
            <p>&copy; 2026 High Level Business. Tous droits réservés.</p>
            <p>Optimisation fiscale • Financement privé • Conseil aux entrepreneurs</p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `Rappel : ${masterclassTitle} - ${formattedDate}`,
      html: htmlContent,
    });
    console.log(`✅ Reminder email sent to ${email}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send reminder to ${email}:`, error);
    return false;
  }
}

export async function checkAndSendReminders() {
  console.log('🔔 Checking for masterclass reminders...');
  
  const db = await getDb();
  const now = new Date();
  
  // Vérifier les sessions dans 24 heures
  const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in25Hours = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  
  const sessions24h = await db
    .select()
    .from(schema.masterclassSessions)
    .where(
      and(
        gte(schema.masterclassSessions.startAtUtc, in24Hours),
        lte(schema.masterclassSessions.startAtUtc, in25Hours)
      )
    )
    .innerJoin(schema.masterclasses, eq(schema.masterclassSessions.masterclassId, schema.masterclasses.id));

  // Vérifier les sessions dans 1 heure
  const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
  const in2Hours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  
  const sessions1h = await db
    .select()
    .from(schema.masterclassSessions)
    .where(
      and(
        gte(schema.masterclassSessions.startAtUtc, in1Hour),
        lte(schema.masterclassSessions.startAtUtc, in2Hours)
      )
    )
    .innerJoin(schema.masterclasses, eq(schema.masterclassSessions.masterclassId, schema.masterclasses.id));

  // Envoyer les rappels 24h
  for (const row of sessions24h) {
    const registrations = await db
      .select()
      .from(schema.masterclassRegistrations)
      .where(eq(schema.masterclassRegistrations.sessionId, row.masterclass_sessions.id));

    for (const registration of registrations) {
      await sendReminderEmail(registration.email, row.masterclasses.title, new Date(row.masterclass_sessions.startAtUtc), 24);
    }
  }

  // Envoyer les rappels 1h
  for (const row of sessions1h) {
    const registrations = await db
      .select()
      .from(schema.masterclassRegistrations)
      .where(eq(schema.masterclassRegistrations.sessionId, row.masterclass_sessions.id));

    for (const registration of registrations) {
      await sendReminderEmail(registration.email, row.masterclasses.title, new Date(row.masterclass_sessions.startAtUtc), 1);
    }
  }

  console.log('✅ Reminder check completed');
}

export async function sendBulkEmailToMasterclassRegistrants(
  masterclassId: number,
  subject: string,
  message: string,
  selectedIds?: number[]
) {
  const db = await getDb();
  
  let registrations = await db
    .select()
    .from(schema.masterclassRegistrations)
    .where(eq(schema.masterclassRegistrations.masterclassId, masterclassId));

  if (selectedIds && selectedIds.length > 0) {
    registrations = registrations.filter(r => selectedIds.includes(r.id));
  }

  let sent = 0;
  let errors = 0;

  for (const registration of registrations) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: registration.email,
        subject,
        html: `<html><body><p>${message}</p><p>À très bientôt,<br><strong>Samantha</strong><br><strong>Équipe High Level Business</strong></p></body></html>`,
      });
      sent++;
      
      // Log the successful email send
      addEmailLog({
        sessionId: 0,
        masterclassId,
        recipientId: registration.id,
        recipientEmail: registration.email,
        recipientName: `${registration.firstName} ${registration.lastName}`,
        subject,
        templateType: 'custom',
        status: 'sent',
        sentAt: new Date(),
      });
    } catch (error) {
      console.error(`Failed to send email to ${registration.email}:`, error);
      errors++;
      
      // Log the failed email send
      addEmailLog({
        sessionId: 0,
        masterclassId,
        recipientId: registration.id,
        recipientEmail: registration.email,
        recipientName: `${registration.firstName} ${registration.lastName}`,
        subject,
        templateType: 'custom',
        status: 'failed',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        sentAt: new Date(),
      });
    }
  }

  return { sent, errors };
}

export async function sendEmailToProspects(
  prospectIds: number[],
  subject: string,
  message: string
) {
  const db = await getDb();
  
  const prospects = await db
    .select()
    .from(schema.prospects)
    .where(inArray(schema.prospects.id, prospectIds));

  let sent = 0;
  let errors = 0;

  for (const prospect of prospects) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: prospect.email,
        subject,
        html: `<html><body><p>${message}</p><p>À très bientôt,<br><strong>Samantha</strong><br><strong>Équipe High Level Business</strong></p></body></html>`,
      });
      sent++;
    } catch (error) {
      console.error(`Failed to send email to ${prospect.email}:`, error);
      errors++;
    }
  }

  return { sent, errors };
}
