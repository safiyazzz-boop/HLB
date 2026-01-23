/**
 * Email de confirmation d'inscription à une masterclass
 * Envoyé après paiement réussi
 */

export function getMasterclassConfirmationEmail(params: {
  firstName: string;
  masterclassTitle: string;
  startDate: string;
  teamsLink: string;
  duration?: string;
}): string {
  const { firstName, masterclassTitle, startDate, teamsLink, duration = '90 minutes' } = params;

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation d'inscription - High Level Business</title>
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
      color: #667eea;
    }
    .masterclass-info {
      background: #f8f9fa;
      border-left: 4px solid #667eea;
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
      color: #667eea;
      font-weight: 600;
      min-width: 100px;
    }
    .info-value {
      color: #555;
    }
    .cta-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 30px;
      border-radius: 8px;
      text-align: center;
      margin: 30px 0;
      color: white;
    }
    .cta-section h3 {
      font-size: 16px;
      margin-bottom: 15px;
    }
    .cta-button {
      display: inline-block;
      background: white;
      color: #667eea;
      padding: 14px 40px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      transition: transform 0.2s;
    }
    .cta-button:hover {
      transform: translateY(-2px);
    }
    .instructions {
      background: #fff3cd;
      border: 1px solid #ffc107;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
      color: #856404;
    }
    .instructions h4 {
      margin-bottom: 10px;
      color: #333;
    }
    .instructions ul {
      margin-left: 20px;
    }
    .instructions li {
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
      color: #667eea;
      text-decoration: none;
    }
    .divider {
      height: 1px;
      background: #e0e0e0;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>✅ Inscription confirmée !</h1>
      <p>Bienvenue dans la communauté High Level Business</p>
    </div>

    <!-- Content -->
    <div class="content">
      <div class="greeting">
        Bonjour <strong>${firstName}</strong>,
      </div>

      <p>Merci pour votre inscription ! Nous sommes ravi de vous accueillir à notre prochaine masterclass.</p>

      <!-- Masterclass Info -->
      <div class="masterclass-info">
        <h3>📚 Détails de votre masterclass</h3>
        <div class="info-row">
          <span class="info-label">Titre :</span>
          <span class="info-value">${masterclassTitle}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Date :</span>
          <span class="info-value">${startDate}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Durée :</span>
          <span class="info-value">${duration}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Format :</span>
          <span class="info-value">Visioconférence (Teams)</span>
        </div>
      </div>

      <!-- CTA Section -->
      <div class="cta-section">
        <h3>🎥 Rejoindre la masterclass</h3>
        <p style="margin-bottom: 20px; font-size: 14px;">Cliquez sur le bouton ci-dessous pour accéder à la salle Teams</p>
        <a href="${teamsLink}" class="cta-button">Accéder à la masterclass</a>
      </div>

      <!-- Instructions -->
      <div class="instructions">
        <h4>📋 Points importants :</h4>
        <ul>
          <li>Connectez-vous 5 minutes avant le début de la masterclass</li>
          <li>Assurez-vous d'avoir un microphone et une caméra fonctionnels</li>
          <li>Un lien de rappel vous sera envoyé 24 heures avant l'événement</li>
          <li>La masterclass sera enregistrée et vous recevrez un accès à la vidéo</li>
        </ul>
      </div>

      <p style="margin-top: 20px; color: #666;">Si vous avez des questions ou besoin d'assistance, n'hésitez pas à nous contacter.</p>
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
