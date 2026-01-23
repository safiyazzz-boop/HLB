/**
 * Email de remerciement après la masterclass
 */

export function getMasterclassThankyouEmail(params: {
  firstName: string;
  masterclassTitle: string;
  recordingLink?: string;
  nextMasterclassTitle?: string;
  nextMasterclassDate?: string;
}): string {
  const { firstName, masterclassTitle, recordingLink, nextMasterclassTitle, nextMasterclassDate } = params;

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Merci d'avoir participé - High Level Business</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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
      color: #10b981;
    }
    .thank-you-box {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 30px;
      border-radius: 8px;
      text-align: center;
      margin: 30px 0;
    }
    .thank-you-box h2 {
      font-size: 24px;
      margin-bottom: 10px;
    }
    .thank-you-box p {
      font-size: 14px;
      opacity: 0.9;
    }
    .resources {
      background: #f0fdf4;
      border: 1px solid #10b981;
      padding: 20px;
      border-radius: 6px;
      margin: 30px 0;
    }
    .resources h3 {
      color: #059669;
      font-size: 16px;
      margin-bottom: 15px;
    }
    .resource-item {
      background: white;
      padding: 15px;
      margin-bottom: 12px;
      border-left: 4px solid #10b981;
      border-radius: 4px;
    }
    .resource-item h4 {
      color: #333;
      font-size: 14px;
      margin-bottom: 5px;
    }
    .resource-item p {
      color: #666;
      font-size: 13px;
    }
    .resource-link {
      display: inline-block;
      color: #10b981;
      text-decoration: none;
      font-weight: 600;
      margin-top: 8px;
    }
    .next-masterclass {
      background: #f8f9fa;
      border-left: 4px solid #10b981;
      padding: 20px;
      margin: 30px 0;
      border-radius: 4px;
    }
    .next-masterclass h3 {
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
      color: #10b981;
      font-weight: 600;
      min-width: 100px;
    }
    .info-value {
      color: #555;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 14px 40px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      transition: transform 0.2s;
      margin: 15px 0;
    }
    .cta-button:hover {
      transform: translateY(-2px);
    }
    .feedback-section {
      background: #fef3c7;
      border: 1px solid #fcd34d;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
      color: #92400e;
    }
    .feedback-section h4 {
      margin-bottom: 10px;
      color: #333;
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
      color: #10b981;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>🎉 Merci !</h1>
      <p>Merci d'avoir participé à notre masterclass</p>
    </div>

    <!-- Content -->
    <div class="content">
      <div class="greeting">
        Bonjour <strong>${firstName}</strong>,
      </div>

      <!-- Thank You Box -->
      <div class="thank-you-box">
        <h2>Merci pour votre participation !</h2>
        <p>Nous avons apprécié votre présence lors de la masterclass "${masterclassTitle}"</p>
      </div>

      <p>Nous espérons que vous avez trouvé cette session enrichissante et utile pour votre entreprise.</p>

      <!-- Recording -->
      ${recordingLink ? `
      <div class="resources">
        <h3>📹 Accès à l'enregistrement</h3>
        <p>Vous pouvez revoir la masterclass en cliquant sur le lien ci-dessous :</p>
        <a href="${recordingLink}" class="cta-button">Accéder à l'enregistrement</a>
      </div>
      ` : ''}

      <!-- Resources -->
      <div class="resources">
        <h3>📚 Ressources complémentaires</h3>
        
        <div class="resource-item">
          <h4>📖 Ebook gratuit</h4>
          <p>Téléchargez notre guide complet sur la structuration d'entreprise</p>
          <a href="https://highlevel.business/ebook" class="resource-link">Télécharger l'ebook →</a>
        </div>

        <div class="resource-item">
          <h4>🎯 Prochaines masterclasses</h4>
          <p>Découvrez nos prochains événements et inscrivez-vous</p>
          <a href="https://highlevel.business/masterclasses" class="resource-link">Voir les masterclasses →</a>
        </div>

        <div class="resource-item">
          <h4>💼 Consultation personnalisée</h4>
          <p>Besoin d'un accompagnement spécifique ? Prenez rendez-vous</p>
          <a href="https://highlevel.business/rendez-vous" class="resource-link">Prendre rendez-vous →</a>
        </div>
      </div>

      <!-- Next Masterclass -->
      ${nextMasterclassTitle && nextMasterclassDate ? `
      <div class="next-masterclass">
        <h3>🚀 Prochaine masterclass</h3>
        <div class="info-row">
          <span class="info-label">Titre :</span>
          <span class="info-value">${nextMasterclassTitle}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Date :</span>
          <span class="info-value">${nextMasterclassDate}</span>
        </div>
        <p style="margin-top: 15px; font-size: 13px; color: #666;">Ne manquez pas notre prochaine session !</p>
      </div>
      ` : ''}

      <!-- Feedback -->
      <div class="feedback-section">
        <h4>💬 Votre avis nous intéresse</h4>
        <p>Avez-vous apprécié cette masterclass ? Vos retours nous aident à améliorer nos contenus.</p>
        <a href="https://highlevel.business/feedback" class="resource-link" style="color: #92400e;">Donner votre avis →</a>
      </div>

      <p style="margin-top: 20px; color: #666;">À bientôt pour une prochaine masterclass !</p>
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
