/**
 * Email Templates
 * HTML email templates harmonized with High Level Business branding
 */

const BRAND_COLORS = {
  primary: "#004c85",
  secondary: "#0087b2",
  accent: "#fc8200",
  success: "#379a00",
  light: "#00c4ea",
  background: "#f8f9fa",
  text: "#333333",
  lightText: "#666666",
};

const EMAIL_HEADER = `
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, ${BRAND_COLORS.primary} 0%, ${BRAND_COLORS.secondary} 100%); padding: 40px 0;">
    <tr>
      <td align="center">
        <img src="https://highlevel.business/logoHighLeveleBusiness-long.png" alt="High Level Business" style="height: 50px; width: auto; margin-bottom: 20px;">
        <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">High Level Business</h1>
      </td>
    </tr>
  </table>
`;

const EMAIL_FOOTER = `
  <table width="100%" cellpadding="0" cellspacing="0" style="background: ${BRAND_COLORS.primary}; color: white; padding: 40px 20px;">
    <tr>
      <td align="center">
        <p style="margin: 0 0 15px 0; font-size: 14px;">
          <strong>High Level Business</strong><br>
          Conseil en optimisation fiscale et financement d'entreprise
        </p>
        <p style="margin: 0 0 15px 0; font-size: 13px; color: #b3d9ff;">
          <a href="mailto:direction@highlevel.business" style="color: #b3d9ff; text-decoration: none;">direction@highlevel.business</a> | 
          <a href="tel:+33749028341" style="color: #b3d9ff; text-decoration: none;">+33 7 49 02 83 41</a>
        </p>
        <p style="margin: 0; font-size: 12px; color: #b3d9ff;">© 2025 High Level Business. Tous droits réservés.</p>
      </td>
    </tr>
  </table>
`;

export function generateConfirmationEmail(data: {
  firstName: string;
  lastName: string;
  appointmentDate: string;
  appointmentTime: string;
  teamsLink: string;
  cancellationLink: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: ${BRAND_COLORS.background}; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .content { padding: 40px 20px; }
        .section { margin-bottom: 30px; }
        .info-box { background-color: ${BRAND_COLORS.background}; border-left: 4px solid ${BRAND_COLORS.accent}; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .info-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .info-label { color: ${BRAND_COLORS.lightText}; font-weight: 500; }
        .info-value { color: ${BRAND_COLORS.primary}; font-weight: bold; }
        .button { display: inline-block; padding: 14px 28px; margin: 10px 5px 10px 0; border-radius: 4px; text-decoration: none; font-weight: bold; text-align: center; }
        .button-primary { background-color: ${BRAND_COLORS.success}; color: white; }
        .button-secondary { background-color: ${BRAND_COLORS.primary}; color: white; }
        .button-danger { background-color: #d32f2f; color: white; }
        .button:hover { opacity: 0.9; }
        h2 { color: ${BRAND_COLORS.primary}; font-size: 22px; margin-top: 0; }
        p { color: ${BRAND_COLORS.text}; line-height: 1.6; }
        .highlight { color: ${BRAND_COLORS.accent}; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        ${EMAIL_HEADER}
        
        <div class="content">
          <h2>✓ Rendez-vous Confirmé !</h2>
          <p>Bonjour <strong>${data.firstName} ${data.lastName}</strong>,</p>
          <p>Merci pour votre paiement ! Votre rendez-vous exploratoire a bien été confirmé. Voici les détails :</p>
          
          <div class="info-box">
            <div class="info-row">
              <span class="info-label">📅 Date</span>
              <span class="info-value">${data.appointmentDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">🕐 Heure</span>
              <span class="info-value">${data.appointmentTime}</span>
            </div>
            <div class="info-row">
              <span class="info-label">⏱️ Durée</span>
              <span class="info-value">20 minutes</span>
            </div>
            <div class="info-row">
              <span class="info-label">📞 Format</span>
              <span class="info-value">Visioconférence Teams</span>
            </div>
          </div>

          <div class="section">
            <h3 style="color: ${BRAND_COLORS.primary}; margin-top: 0;">Rejoindre la réunion</h3>
            <p>Cliquez sur le lien ci-dessous pour accéder à la réunion Teams :</p>
            <a href="${data.teamsLink}" class="button button-primary">Accéder à la réunion Teams</a>
          </div>

          <div class="section">
            <h3 style="color: ${BRAND_COLORS.primary}; margin-top: 0;">Ajouter à votre calendrier</h3>
            <p>Un fichier calendrier (.ics) est joint à cet email. Vous pouvez l'importer dans :</p>
            <ul style="color: ${BRAND_COLORS.lightText};">
              <li>Google Calendar</li>
              <li>Outlook / Microsoft Calendar</li>
              <li>Apple Calendar</li>
              <li>Tout autre calendrier compatible</li>
            </ul>
          </div>

          <div class="info-box" style="border-left-color: ${BRAND_COLORS.light};">
            <p style="margin: 0; color: ${BRAND_COLORS.primary};"><strong>💡 Conseil :</strong> Préparez quelques questions sur votre situation (statut juridique, rémunération, trésorerie, financement). Cela nous permettra de maximiser votre rendez-vous.</p>
          </div>

          <div class="section" style="text-align: center; padding-top: 20px; border-top: 1px solid #e0e0e0;">
            <p style="color: ${BRAND_COLORS.lightText}; font-size: 14px; margin: 0;">Vous ne pouvez pas participer ?</p>
            <a href="${data.cancellationLink}" style="color: #d32f2f; text-decoration: none; font-weight: bold;">Annuler le rendez-vous</a>
          </div>
        </div>

        ${EMAIL_FOOTER}
      </div>
    </body>
    </html>
  `;
}

export function generateReminderEmail(data: {
  firstName: string;
  lastName: string;
  appointmentDate: string;
  appointmentTime: string;
  teamsLink: string;
  cancellationLink: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: ${BRAND_COLORS.background}; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .content { padding: 40px 20px; }
        .section { margin-bottom: 30px; }
        .info-box { background-color: ${BRAND_COLORS.background}; border-left: 4px solid ${BRAND_COLORS.accent}; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .info-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .info-label { color: ${BRAND_COLORS.lightText}; font-weight: 500; }
        .info-value { color: ${BRAND_COLORS.primary}; font-weight: bold; }
        .button { display: inline-block; padding: 14px 28px; margin: 10px 5px 10px 0; border-radius: 4px; text-decoration: none; font-weight: bold; text-align: center; }
        .button-primary { background-color: ${BRAND_COLORS.success}; color: white; }
        .button-secondary { background-color: ${BRAND_COLORS.primary}; color: white; }
        .button:hover { opacity: 0.9; }
        h2 { color: ${BRAND_COLORS.primary}; font-size: 22px; margin-top: 0; }
        p { color: ${BRAND_COLORS.text}; line-height: 1.6; }
        .highlight { color: ${BRAND_COLORS.accent}; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        ${EMAIL_HEADER}
        
        <div class="content">
          <h2>⏰ Rappel : Votre rendez-vous est demain !</h2>
          <p>Bonjour <strong>${data.firstName} ${data.lastName}</strong>,</p>
          <p>Nous vous rappelons que votre rendez-vous exploratoire avec Samantha PIERRE-LEANDRE est prévu <span class="highlight">demain</span>. Voici les détails :</p>
          
          <div class="info-box">
            <div class="info-row">
              <span class="info-label">📅 Date</span>
              <span class="info-value">${data.appointmentDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">🕐 Heure</span>
              <span class="info-value">${data.appointmentTime}</span>
            </div>
            <div class="info-row">
              <span class="info-label">⏱️ Durée</span>
              <span class="info-value">20 minutes</span>
            </div>
          </div>

          <div class="section" style="text-align: center;">
            <a href="${data.teamsLink}" class="button button-primary">Rejoindre la réunion Teams</a>
          </div>

          <div class="info-box" style="border-left-color: ${BRAND_COLORS.light};">
            <p style="margin: 0; color: ${BRAND_COLORS.primary};"><strong>✓ Conseil :</strong> Testez votre connexion Internet et votre caméra/microphone quelques minutes avant le rendez-vous pour éviter les problèmes techniques.</p>
          </div>

          <div class="section" style="text-align: center; padding-top: 20px; border-top: 1px solid #e0e0e0;">
            <p style="color: ${BRAND_COLORS.lightText}; font-size: 14px; margin: 0;">Vous ne pouvez pas participer ?</p>
            <a href="${data.cancellationLink}" style="color: #d32f2f; text-decoration: none; font-weight: bold;">Annuler le rendez-vous</a>
          </div>
        </div>

        ${EMAIL_FOOTER}
      </div>
    </body>
    </html>
  `;
}

export function generateCancellationConfirmationEmail(data: {
  firstName: string;
  lastName: string;
  appointmentDate: string;
  appointmentTime: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: ${BRAND_COLORS.background}; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; }
        .content { padding: 40px 20px; }
        .section { margin-bottom: 30px; }
        .info-box { background-color: ${BRAND_COLORS.background}; border-left: 4px solid #d32f2f; padding: 20px; margin: 20px 0; border-radius: 4px; }
        h2 { color: ${BRAND_COLORS.primary}; font-size: 22px; margin-top: 0; }
        p { color: ${BRAND_COLORS.text}; line-height: 1.6; }
        .button { display: inline-block; padding: 14px 28px; margin: 10px 5px 10px 0; border-radius: 4px; text-decoration: none; font-weight: bold; text-align: center; background-color: ${BRAND_COLORS.primary}; color: white; }
        .button:hover { opacity: 0.9; }
      </style>
    </head>
    <body>
      <div class="container">
        ${EMAIL_HEADER}
        
        <div class="content">
          <h2>Rendez-vous Annulé</h2>
          <p>Bonjour <strong>${data.firstName} ${data.lastName}</strong>,</p>
          <p>Votre rendez-vous exploratoire prévu le <strong>${data.appointmentDate} à ${data.appointmentTime}</strong> a bien été annulé.</p>
          
          <div class="info-box">
            <p style="margin: 0; color: #d32f2f;"><strong>Statut :</strong> Annulé</p>
          </div>

          <div class="section">
            <h3 style="color: ${BRAND_COLORS.primary}; margin-top: 0;">Vous avez changé d'avis ?</h3>
            <p>Vous pouvez toujours réserver un nouveau rendez-vous en visitant notre site :</p>
            <a href="https://highlevel.business" class="button">Réserver un nouveau rendez-vous</a>
          </div>

          <div class="section">
            <p style="color: ${BRAND_COLORS.lightText}; font-size: 14px;">Si vous avez des questions ou besoin d'assistance, n'hésitez pas à nous contacter à <a href="mailto:direction@highlevel.business" style="color: ${BRAND_COLORS.primary}; text-decoration: none;">direction@highlevel.business</a>.</p>
          </div>
        </div>

        ${EMAIL_FOOTER}
      </div>
    </body>
    </html>
  `;
}
