import { TransactionalEmailsApi, TransactionalEmailsApiApiKeys, SendSmtpEmail } from '@getbrevo/brevo';

console.log('📧 Brevo Configuration:');
console.log('  API_KEY:', process.env.BREVO_API_KEY ? '✅ Configured' : '❌ Missing');
console.log('  ADMIN_EMAIL:', process.env.ADMIN_EMAIL);
console.log('  SAMANTHA_EMAIL:', process.env.SAMANTHA_EMAIL);

// Créer une instance de l'API avec la clé
const apiInstance = new TransactionalEmailsApi();

// Initialiser correctement avec la clé API
if (process.env.BREVO_API_KEY) {
  try {
    apiInstance.setApiKey(TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY);
    console.log('✅ Brevo API initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize Brevo API:', error);
  }
}

// Expéditeur pour tous les emails
const SENDER = {
  name: 'High Level Business',
  email: 'noreply@highlevel.business'
};

console.log('📧 Sender Info:', SENDER);

// Footer réutilisable pour tous les emails
export const EMAIL_FOOTER = `
  <div class="footer" style="background: #1e4b80; color: white; padding: 40px 30px; text-align: center;">
    <div class="footer-cta" style="margin-bottom: 30px;">
      <p style="margin: 0 0 20px; font-size: 18px; font-weight: 600;">Prêt.e à passer au niveau supérieur ?</p>
      <div class="footer-logo" style="width: 320px; height: 96px; margin: 20px auto;">
        <a href="https://highlevel.business" style="display: inline-block; width: 100%; height: 100%;">
          <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/yklAgMgjdlSWifbK.png" alt="High Level Business" style="width: 100%; height: 100%; object-fit: contain;" />
        </a>
      </div>
    </div>
    <div class="footer-sections" style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin: 30px 0; padding: 30px 0; border-top: 1px solid rgba(255,255,255,0.2); border-bottom: 1px solid rgba(255,255,255,0.2);">
      <div class="footer-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
        <a href="mailto:samantha@highlevel.business" style="color: white; text-decoration: underline; font-size: 14px; margin-bottom: 12px;">Envoyer un message</a>
        <a href="https://calendly.com/samantha" style="color: white; text-decoration: underline; font-size: 14px; margin-bottom: 12px;">Prendre rendez-vous</a>
      </div>
      <div class="footer-section" style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
        <div class="social-icons" style="display: flex; gap: 16px; justify-content: center;">
          <a href="https://www.instagram.com/highlevelbusinessfr" title="Instagram" style="display: inline-flex; width: 36px; height: 36px; align-items: center; justify-content: center; background: transparent; border-radius: 0; margin: 0;">
            <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" style="width: 24px; height: 24px;">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-3.259-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z"/>
            </svg>
          </a>
          <a href="https://www.linkedin.com/in/samantha-pierre-leandre/" title="LinkedIn" style="display: inline-flex; width: 36px; height: 36px; align-items: center; justify-content: center; background: transparent; border-radius: 0; margin: 0;">
            <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" style="width: 24px; height: 24px;">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.004 1.418-.103.249-.129.597-.129.946v5.441h-3.554s.05-8.736 0-9.646h3.554v1.348c-.009.015-.021.029-.033.042h.033v-.042c.537-.827 1.585-2.001 3.86-2.001 2.814 0 4.922 1.84 4.922 5.792v4.509zM5.337 8.855c-1.144 0-1.915-.758-1.915-1.704 0-.951.77-1.704 1.956-1.704 1.187 0 1.915.75 1.948 1.704 0 .946-.76 1.704-1.989 1.704zm1.582 11.597H3.635V9.861h3.284v10.591zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
            </svg>
          </a>
        </div>
        <a href="tel:+33749028341" style="color: white; text-decoration: underline; font-size: 14px; margin-top: 12px;">Tél. : +33 7 49 02 83 41</a>
      </div>
    </div>
    <div class="footer-bottom" style="text-align: center; padding-top: 20px; font-size: 12px; opacity: 0.9;">
      <p style="margin: 8px 0;"><a href="https://highlevel.business" style="color: white; text-decoration: underline;">www.highlevel.business</a></p>
      <p style="margin: 8px 0;">© 2024 High Level Business. Tous droits réservés.</p>
    </div>
  </div>
`;

export const sendNotificationEmail = async (subject: string, text: string, html: string) => {
  try {
    console.log(`📧 Sending notification email via Brevo`);
    console.log(`   To: ${process.env.ADMIN_EMAIL}`);
    console.log(`   CC: ${process.env.SAMANTHA_EMAIL}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   From: ${SENDER.name} <${SENDER.email}>`);

    const sendSmtpEmail = new SendSmtpEmail();
    sendSmtpEmail.subject = subject;
    sendSmtpEmail.to = [{ email: process.env.ADMIN_EMAIL! }];
    sendSmtpEmail.cc = [{ email: process.env.SAMANTHA_EMAIL! }];
    sendSmtpEmail.sender = SENDER;
    sendSmtpEmail.textContent = text;
    sendSmtpEmail.htmlContent = html;

    console.log('📤 Calling Brevo API...');
    const result = await apiInstance.sendTransacEmail(sendSmtpEmail);
    
    console.log(`✅ Notification email sent successfully`);
    console.log(`   Response:`, result);
    return result;
  } catch (error) {
    console.error(`❌ Failed to send notification email: ${subject}`);
    if (error instanceof Error) {
      console.error(`   Error Message: ${error.message}`);
      console.error(`   Stack: ${error.stack}`);
    } else {
      console.error(`   Error: ${String(error)}`);
    }
    throw error;
  }
};

export const sendConfirmationEmail = async (to: string, subject: string, html: string) => {
  try {
    console.log(`📧 Sending confirmation email via Brevo`);
    console.log(`   To: ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   From: ${SENDER.name} <${SENDER.email}>`);

    const sendSmtpEmail = new SendSmtpEmail();
    sendSmtpEmail.subject = subject;
    sendSmtpEmail.to = [{ email: to }];
    sendSmtpEmail.sender = SENDER;
    sendSmtpEmail.htmlContent = html;

    console.log('📤 Calling Brevo API...');
    const result = await apiInstance.sendTransacEmail(sendSmtpEmail);
    
    console.log(`✅ Confirmation email sent successfully to: ${to}`);
    console.log(`   Response:`, result);
    return result;
  } catch (error) {
    console.error(`❌ Failed to send confirmation email to: ${to}`);
    if (error instanceof Error) {
      console.error(`   Error Message: ${error.message}`);
      console.error(`   Stack: ${error.stack}`);
    } else {
      console.error(`   Error: ${String(error)}`);
    }
    throw error;
  }
};

// Formater une date dans un fuseau horaire spécifique
function formatDateInTimezone(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: timezone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const sendReminderEmail = async (data: {
  email: string;
  firstName: string;
  lastName: string;
  masterclassTitle: string;
  masterclassDate: Date;
  teamsLink: string;
  timezone?: string; // Fuseau horaire du visiteur
}) => {
  try {
    const tz = data.timezone || 'Europe/Paris';
    const formattedDate = formatDateInTimezone(data.masterclassDate, tz);

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rappel - Masterclass demain</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a; }
    .container { max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header h2 { margin: 0; font-size: 32px; font-weight: bold; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; }
    .btn { display: inline-block; background: #8DC63F; color: white; padding: 16px 36px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; margin: 20px 0; box-shadow: 0 4px 12px rgba(141,198,63,0.3); }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0; }
    .info-box strong { color: #0055A5; }
    .footer { background: #0055A5; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
    .footer a { color: #8DC63F; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>⏰ Rappel - Demain !</h2>
    </div>
    <div class="content">
      <p>Bonjour ${data.firstName},</p>
      
      <p>Nous vous rappelons que votre masterclass commence <strong>demain</strong> !</p>
      
      <div class="info-box">
        <p><strong>Masterclass :</strong> ${data.masterclassTitle}</p>
        <p><strong>Date et heure :</strong> ${formattedDate}</p>
      </div>
      
      <p>Assurez-vous d'avoir une bonne connexion Internet et de rejoindre la masterclass quelques minutes avant l'heure de début.</p>
      
      <p style="text-align: center;">
        <a href="${data.teamsLink}" class="btn">Rejoindre la masterclass</a>
      </p>
      
      <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
      
      <p>À demain !</p>
      <p><strong>Samantha</strong></p>
    </div>
    ${EMAIL_FOOTER}
  </div>
</body>
</html>`;

    console.log(`📧 Sending reminder email via Brevo`);
    console.log(`   To: ${data.email}`);
    console.log(`   Subject: Rappel - ${data.masterclassTitle} demain`);
    console.log(`   From: ${SENDER.name} <${SENDER.email}>`);

    const sendSmtpEmail = new SendSmtpEmail();
    sendSmtpEmail.subject = `Rappel - ${data.masterclassTitle} demain`;
    sendSmtpEmail.to = [{ email: data.email }];
    sendSmtpEmail.sender = SENDER;
    sendSmtpEmail.htmlContent = html;

    console.log('📤 Calling Brevo API...');
    const result = await apiInstance.sendTransacEmail(sendSmtpEmail);
    
    console.log(`✅ Reminder email sent successfully to: ${data.email}`);
    console.log(`   Response:`, result);
    return result;
  } catch (error) {
    console.error(`❌ Failed to send reminder email to: ${data.email}`);
    if (error instanceof Error) {
      console.error(`   Error Message: ${error.message}`);
      console.error(`   Stack: ${error.stack}`);
    } else {
      console.error(`   Error: ${String(error)}`);
    }
    throw error;
  }
};
