/**
 * Email de rappel 24 heures avant la masterclass
 */

export function getMasterclassReminderEmail(params: {
  firstName: string;
  masterclassTitle: string;
  startDate: string;
  teamsLink: string;
}): string {
  const { firstName, masterclassTitle, startDate, teamsLink } = params;

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rappel - Masterclass demain - High Level Business</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      line-height: 1.6;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      padding: 40px 20px;
      text-align: center;
      color: white;
    }
    .header h1 {
      font-size: 28px;
      margin-bottom: 10px;
      font-weight: 700;
    }
    .header p {
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 40px;
    }
    .greeting {
      font-size: 18px;
      color: #333;
      margin-bottom: 20px;
    }
    .greeting strong {
      color: #f59e0b;
    }
    .countdown {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      padding: 30px;
      border-radius: 8px;
      text-align: center;
      margin: 30px 0;
    }
    .countdown h2 {
      font-size: 24px;
      margin-bottom: 10px;
    }
    .countdown p {
      font-size: 14px;
      opacity: 0.9;
    }
    .masterclass-info {
      background: #f8f9fa;
      border-left: 4px solid #f59e0b;
      padding: 20px;
      margin: 30px 0;
      border-radius: 4px;
    }
    .masterclass-info h3 {
      color: #333;
      font-size: 16px;
      margin-bottom: 15px;
    }
    .info-row {
      display: flex;
      margin-bottom: 12px;
      font-size: 14px;
    }
    .info-label {
      color: #f59e0b;
      font-weight: 600;
      min-width: 100px;
    }
    .info-value {
      color: #555;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      padding: 14px 40px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      transition: transform 0.2s;
      margin: 20px 0;
    }
    .cta-button:hover {
      transform: translateY(-2px);
    }
    .checklist {
      background: #e8f5e9;
      border: 1px solid #4caf50;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
      color: #2e7d32;
    }
    .checklist h4 {
      margin-bottom: 10px;
      color: #333;
    }
    .checklist ul {
      margin-left: 20px;
    }
    .checklist li {
      margin-bottom: 8px;
    }
    .footer {
      background: #f8f9fa;
      padding: 30px 40px;
      text-align: center;
      border-top: 1px solid #e0e0e0;
      font-size: 12px;
      color: #999;
    }
    .footer a {
      color: #f59e0b;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>⏰ Rappel important !</h1>
      <p>Votre masterclass est demain</p>
    </div>

    <!-- Content -->
    <div class="content">
      <div class="greeting">
        Bonjour <strong>${firstName}</strong>,
      </div>

      <!-- Countdown -->
      <div class="countdown">
        <h2>⏳ Demain !</h2>
        <p>Votre masterclass commence demain. Préparez-vous pour une expérience enrichissante.</p>
      </div>

      <!-- Masterclass Info -->
      <div class="masterclass-info">
        <h3>📚 Récapitulatif</h3>
        <div class="info-row">
          <span class="info-label">Titre :</span>
          <span class="info-value">${masterclassTitle}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Date & Heure :</span>
          <span class="info-value">${startDate}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Format :</span>
          <span class="info-value">Visioconférence Teams</span>
        </div>
      </div>

      <!-- Checklist -->
      <div class="checklist">
        <h4>✅ Avant de rejoindre :</h4>
        <ul>
          <li>Testez votre connexion Internet</li>
          <li>Vérifiez que votre microphone fonctionne</li>
          <li>Testez votre caméra</li>
          <li>Trouvez un endroit calme et bien éclairé</li>
          <li>Fermez les applications non essentielles</li>
        </ul>
      </div>

      <!-- CTA -->
      <div style="text-align: center;">
        <a href="${teamsLink}" class="cta-button">Accéder à la masterclass</a>
      </div>

      <p style="margin-top: 20px; color: #666; text-align: center;">
        Nous vous attendons demain ! Si vous avez des questions, contactez-nous.
      </p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p style="margin-bottom: 10px;">High Level Business</p>
      <p style="margin-bottom: 15px;">
        <a href="tel:+33123456789">📞 +33 1 23 45 67 89</a> | 
        <a href="mailto:contact@highlevel.business">✉️ contact@highlevel.business</a>
      </p>
      <p style="color: #ccc;">© 2026 High Level Business. Tous droits réservés.</p>
    </div>
  </div>
</body>
</html>
  `;
}
