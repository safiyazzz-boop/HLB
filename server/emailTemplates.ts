/**
 * Email Templates - HTML formatted in harmony with the site design
 * All templates use the High Level Business brand colors and typography
 */

interface EmailTemplateParams {
  recipientName?: string;
  [key: string]: any;
}

// Color scheme from the site
const colors = {
  primary: "#004c85",
  secondary: "#0087b2",
  accent: "#00c4ea",
  success: "#379a00",
  warning: "#fc8200",
  border: "#e5e7eb",
  text: "#374151",
  lightText: "#6b7280",
};

/**
 * Masterclass Confirmation Email Template
 */
export function getMasterclassConfirmationEmail(params: {
  recipientName: string;
  masterclassTitle: string;
  masterclassDate: string;
  masterclassTime: string;
  zoomLink: string;
  sessionId: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation de Masterclass - High Level Business</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: ${colors.text};
      background-color: #f9fafb;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, ${colors.warning} 0%, #fdb800 100%);
      padding: 40px 20px;
      text-align: center;
      color: white;
    }
    .header img {
      height: 50px;
      margin-bottom: 20px;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: bold;
    }
    .content {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 16px;
      margin-bottom: 20px;
    }
    .confirmation-box {
      background-color: #fef3c7;
      border-left: 4px solid ${colors.warning};
      padding: 20px;
      margin: 30px 0;
      border-radius: 4px;
    }
    .confirmation-box h2 {
      margin-top: 0;
      color: ${colors.primary};
      font-size: 18px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid ${colors.border};
      font-size: 14px;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label {
      color: ${colors.lightText};
      font-weight: 500;
    }
    .detail-value {
      color: ${colors.primary};
      font-weight: 600;
    }
    .cta-button {
      display: inline-block;
      background-color: ${colors.warning};
      color: white;
      padding: 14px 32px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
      border: none;
      cursor: pointer;
    }
    .cta-button:hover {
      background-color: #fdb800;
      opacity: 0.9;
    }
    .info-section {
      background-color: #f3f4f6;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
    }
    .info-section h3 {
      margin-top: 0;
      color: ${colors.primary};
      font-size: 16px;
    }
    .info-section ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    .info-section li {
      margin: 8px 0;
      color: ${colors.text};
    }
    .footer {
      background-color: #f9fafb;
      padding: 30px;
      text-align: center;
      font-size: 12px;
      color: ${colors.lightText};
      border-top: 1px solid ${colors.border};
    }
    .footer a {
      color: ${colors.primary};
      text-decoration: none;
    }
    .divider {
      height: 1px;
      background-color: ${colors.border};
      margin: 30px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✓ Masterclass Confirmée</h1>
    </div>

    <div class="content">
      <div class="greeting">
        <p>Bonjour <strong>${params.recipientName}</strong>,</p>
        <p>Merci pour votre inscription ! Votre place à la masterclass a bien été confirmée et votre paiement a été traité avec succès.</p>
      </div>

      <div class="confirmation-box">
        <h2>Détails de Votre Masterclass</h2>
        <div class="detail-row">
          <span class="detail-label">Masterclass</span>
          <span class="detail-value">${params.masterclassTitle}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date & Heure</span>
          <span class="detail-value">${params.masterclassDate} à ${params.masterclassTime}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Format</span>
          <span class="detail-value">Visio Zoom (2 heures)</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Montant payé</span>
          <span class="detail-value">49,00€ HT</span>
        </div>
      </div>

      <div style="text-align: center;">
        <a href="${params.zoomLink}" class="cta-button">Rejoindre la Masterclass</a>
      </div>

      <div class="info-section">
        <h3>📋 Avant la Masterclass</h3>
        <ul>
          <li>Connectez-vous quelques minutes avant le début</li>
          <li>Assurez-vous d'avoir une bonne connexion internet</li>
          <li>Préparez vos questions et vos notes</li>
          <li>Testez votre micro et votre caméra</li>
        </ul>
      </div>

      <div class="info-section">
        <h3>📹 Enregistrement & Ressources</h3>
        <ul>
          <li>La masterclass sera enregistrée</li>
          <li>Vous aurez accès à la vidéo pendant 30 jours</li>
          <li>Les supports pédagogiques seront envoyés après la session</li>
          <li>Vous pourrez poser des questions en direct</li>
        </ul>
      </div>

      <div class="divider"></div>

      <p style="font-size: 14px; color: ${colors.lightText};">
        <strong>Vous ne pouvez pas assister ?</strong><br>
        Contactez-nous au moins 24 heures avant pour annuler ou reporter. Vous recevrez un accès à l'enregistrement.
      </p>

      <p style="font-size: 14px; color: ${colors.lightText};">
        <strong>Des questions ?</strong><br>
        Répondez à cet email ou appelez-nous au +33 7 49 02 83 41
      </p>
    </div>

    <div class="footer">
      <p>© 2025 High Level Business. Tous droits réservés.</p>
      <p>
        <a href="https://highlevel.business">Visiter notre site</a> | 
        <a href="https://highlevel.business/contact">Nous contacter</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Appointment Confirmation Email Template
 */
export function getAppointmentConfirmationEmail(params: {
  recipientName: string;
  appointmentDate: string;
  appointmentTime: string;
  teamsLink: string;
  sessionId: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation de Rendez-vous - High Level Business</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: ${colors.text};
      background-color: #f9fafb;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%);
      padding: 40px 20px;
      text-align: center;
      color: white;
    }
    .header img {
      height: 50px;
      margin-bottom: 20px;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: bold;
    }
    .content {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 16px;
      margin-bottom: 20px;
    }
    .confirmation-box {
      background-color: #dbeafe;
      border-left: 4px solid ${colors.primary};
      padding: 20px;
      margin: 30px 0;
      border-radius: 4px;
    }
    .confirmation-box h2 {
      margin-top: 0;
      color: ${colors.primary};
      font-size: 18px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid ${colors.border};
      font-size: 14px;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .detail-label {
      color: ${colors.lightText};
      font-weight: 500;
    }
    .detail-value {
      color: ${colors.primary};
      font-weight: 600;
    }
    .cta-button {
      display: inline-block;
      background-color: ${colors.primary};
      color: white;
      padding: 14px 32px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
      border: none;
      cursor: pointer;
    }
    .cta-button:hover {
      background-color: ${colors.secondary};
      opacity: 0.9;
    }
    .info-section {
      background-color: #f3f4f6;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
    }
    .info-section h3 {
      margin-top: 0;
      color: ${colors.primary};
      font-size: 16px;
    }
    .info-section ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    .info-section li {
      margin: 8px 0;
      color: ${colors.text};
    }
    .footer {
      background-color: #f9fafb;
      padding: 30px;
      text-align: center;
      font-size: 12px;
      color: ${colors.lightText};
      border-top: 1px solid ${colors.border};
    }
    .footer a {
      color: ${colors.primary};
      text-decoration: none;
    }
    .divider {
      height: 1px;
      background-color: ${colors.border};
      margin: 30px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✓ Rendez-vous Confirmé</h1>
    </div>

    <div class="content">
      <div class="greeting">
        <p>Bonjour <strong>${params.recipientName}</strong>,</p>
        <p>Merci ! Votre rendez-vous exploratoire a bien été réservé et votre paiement a été traité avec succès.</p>
      </div>

      <div class="confirmation-box">
        <h2>Détails de Votre Rendez-vous</h2>
        <div class="detail-row">
          <span class="detail-label">Type</span>
          <span class="detail-value">Rendez-vous exploratoire (20 min)</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date & Heure</span>
          <span class="detail-value">${params.appointmentDate} à ${params.appointmentTime}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Format</span>
          <span class="detail-value">Visio Teams</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Montant payé</span>
          <span class="detail-value">39,00€ HT</span>
        </div>
      </div>

      <div style="text-align: center;">
        <a href="${params.teamsLink}" class="cta-button">Rejoindre le Rendez-vous</a>
      </div>

      <div class="info-section">
        <h3>📋 Avant le Rendez-vous</h3>
        <ul>
          <li>Connectez-vous quelques minutes avant l'heure prévue</li>
          <li>Préparez vos questions et vos enjeux spécifiques</li>
          <li>Assurez-vous d'avoir une bonne connexion internet</li>
          <li>Testez votre micro et votre caméra</li>
        </ul>
      </div>

      <div class="info-section">
        <h3>💡 Sujets à Aborder</h3>
        <ul>
          <li>Votre statut juridique actuel et vos options</li>
          <li>Votre rémunération et votre trésorerie</li>
          <li>Vos enjeux de financement</li>
          <li>Vos objectifs de croissance</li>
        </ul>
      </div>

      <div class="divider"></div>

      <p style="font-size: 14px; color: ${colors.lightText};">
        <strong>Vous ne pouvez pas assister ?</strong><br>
        Contactez-nous au moins 24 heures avant pour reporter. Nous ferons de notre mieux pour vous proposer un autre créneau.
      </p>

      <p style="font-size: 14px; color: ${colors.lightText};">
        <strong>Des questions ?</strong><br>
        Répondez à cet email ou appelez-nous au +33 7 49 02 83 41
      </p>
    </div>

    <div class="footer">
      <p>© 2025 High Level Business. Tous droits réservés.</p>
      <p>
        <a href="https://highlevel.business">Visiter notre site</a> | 
        <a href="https://highlevel.business/contact">Nous contacter</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Ebook Download Confirmation Email Template
 */
export function getEbookConfirmationEmail(params: {
  recipientName: string;
  ebookTitle: string;
  downloadLink: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Votre Ebook - High Level Business</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: ${colors.text};
      background-color: #f9fafb;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, ${colors.success} 0%, #5ac900 100%);
      padding: 40px 20px;
      text-align: center;
      color: white;
    }
    .header img {
      height: 50px;
      margin-bottom: 20px;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: bold;
    }
    .content {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 16px;
      margin-bottom: 20px;
    }
    .ebook-box {
      background-color: #dcfce7;
      border-left: 4px solid ${colors.success};
      padding: 20px;
      margin: 30px 0;
      border-radius: 4px;
    }
    .ebook-box h2 {
      margin-top: 0;
      color: ${colors.primary};
      font-size: 18px;
    }
    .ebook-title {
      color: ${colors.primary};
      font-weight: 600;
      font-size: 16px;
      margin: 15px 0;
    }
    .cta-button {
      display: inline-block;
      background-color: ${colors.success};
      color: white;
      padding: 14px 32px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
      border: none;
      cursor: pointer;
    }
    .cta-button:hover {
      background-color: #5ac900;
      opacity: 0.9;
    }
    .info-section {
      background-color: #f3f4f6;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
    }
    .info-section h3 {
      margin-top: 0;
      color: ${colors.primary};
      font-size: 16px;
    }
    .info-section ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    .info-section li {
      margin: 8px 0;
      color: ${colors.text};
    }
    .footer {
      background-color: #f9fafb;
      padding: 30px;
      text-align: center;
      font-size: 12px;
      color: ${colors.lightText};
      border-top: 1px solid ${colors.border};
    }
    .footer a {
      color: ${colors.primary};
      text-decoration: none;
    }
    .divider {
      height: 1px;
      background-color: ${colors.border};
      margin: 30px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📚 Votre Ebook est Prêt</h1>
    </div>

    <div class="content">
      <div class="greeting">
        <p>Bonjour <strong>${params.recipientName}</strong>,</p>
        <p>Merci ! Voici votre accès à l'ebook que vous avez demandé.</p>
      </div>

      <div class="ebook-box">
        <h2>Télécharger Votre Ebook</h2>
        <div class="ebook-title">📖 ${params.ebookTitle}</div>
        <p style="font-size: 14px; color: ${colors.lightText}; margin: 15px 0;">
          Format : PDF | Taille : ~5 MB | Temps de lecture : 30-45 minutes
        </p>
        <div style="text-align: center;">
          <a href="${params.downloadLink}" class="cta-button">Télécharger l'Ebook</a>
        </div>
      </div>

      <div class="info-section">
        <h3>📋 Contenu de l'Ebook</h3>
        <ul>
          <li>Comparaison des statuts juridiques</li>
          <li>Impact sur votre rémunération</li>
          <li>Implications fiscales et sociales</li>
          <li>Cas pratiques et exemples concrets</li>
          <li>Checklist de décision</li>
        </ul>
      </div>

      <div class="info-section">
        <h3>💡 Prochaines Étapes</h3>
        <ul>
          <li>Lisez l'ebook à votre rythme</li>
          <li>Notez vos questions et vos réflexions</li>
          <li>Envisagez une masterclass pour approfondir</li>
          <li>Réservez un rendez-vous pour un conseil personnalisé</li>
        </ul>
      </div>

      <div class="divider"></div>

      <p style="font-size: 14px; color: ${colors.lightText};">
        <strong>Vous avez des questions ?</strong><br>
        Consultez notre <a href="https://highlevel.business">site web</a> pour plus de ressources ou contactez-nous directement.
      </p>

      <p style="font-size: 14px; color: ${colors.lightText};">
        <strong>Vous ne pouvez pas télécharger ?</strong><br>
        Répondez à cet email et nous vous renverrons le lien de téléchargement.
      </p>
    </div>

    <div class="footer">
      <p>© 2025 High Level Business. Tous droits réservés.</p>
      <p>
        <a href="https://highlevel.business">Visiter notre site</a> | 
        <a href="https://highlevel.business/contact">Nous contacter</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}
