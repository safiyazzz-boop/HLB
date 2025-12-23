export function getNewsletterWelcomeEmail(recipientName: string, ebookTitle: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bienvenue chez High Level Business</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f5f5f5;
    }
    
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    /* Header avec gradient */
    .header {
      background: linear-gradient(135deg, #0087B2 0%, #004c85 100%);
      padding: 40px 20px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 300px;
      height: 300px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
    }
    
    .logo {
      height: 50px;
      margin-bottom: 20px;
      position: relative;
      z-index: 1;
    }
    
    .header h1 {
      color: white;
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 10px;
      position: relative;
      z-index: 1;
    }
    
    .header p {
      color: rgba(255, 255, 255, 0.9);
      font-size: 16px;
      position: relative;
      z-index: 1;
    }
    
    /* Contenu principal */
    .content {
      padding: 40px 30px;
    }
    
    .greeting {
      font-size: 18px;
      color: #004c85;
      margin-bottom: 20px;
      font-weight: 600;
    }
    
    .intro-text {
      font-size: 15px;
      color: #555;
      margin-bottom: 30px;
      line-height: 1.8;
    }
    
    /* Section CTA Principal */
    .cta-section {
      background: linear-gradient(135deg, #379a00 0%, #2d7a00 100%);
      padding: 30px;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 30px;
      color: white;
    }
    
    .cta-section h2 {
      font-size: 22px;
      margin-bottom: 15px;
      font-weight: 700;
    }
    
    .cta-section p {
      font-size: 14px;
      margin-bottom: 20px;
      opacity: 0.95;
    }
    
    .cta-button {
      display: inline-block;
      background-color: white;
      color: #379a00;
      padding: 14px 40px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 700;
      font-size: 16px;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    
    .cta-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    /* Section Masterclass */
    .masterclass-section {
      margin-bottom: 30px;
    }
    
    .section-title {
      font-size: 20px;
      color: #004c85;
      margin-bottom: 20px;
      font-weight: 700;
      display: flex;
      align-items: center;
    }
    
    .section-title::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 24px;
      background: linear-gradient(180deg, #0087B2 0%, #379a00 100%);
      margin-right: 12px;
      border-radius: 2px;
    }
    
    .masterclass-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 15px;
      background-color: #f9f9f9;
      transition: all 0.3s;
    }
    
    .masterclass-card:hover {
      border-color: #0087B2;
      background-color: #f0f8ff;
    }
    
    .masterclass-card h3 {
      color: #004c85;
      font-size: 16px;
      margin-bottom: 8px;
      font-weight: 600;
    }
    
    .masterclass-meta {
      font-size: 13px;
      color: #666;
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }
    
    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .meta-icon {
      color: #0087B2;
      font-weight: 700;
    }
    
    .price-badge {
      display: inline-block;
      background: linear-gradient(135deg, #0087B2 0%, #004c85 100%);
      color: white;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      margin-top: 10px;
    }
    
    /* Section Ressources */
    .resources-section {
      background-color: #f0f8ff;
      padding: 25px;
      border-radius: 8px;
      margin-bottom: 30px;
      border-left: 4px solid #0087B2;
    }
    
    .resources-section h3 {
      color: #004c85;
      font-size: 16px;
      margin-bottom: 15px;
      font-weight: 600;
    }
    
    .resource-link {
      display: inline-block;
      color: #0087B2;
      text-decoration: none;
      font-weight: 600;
      margin-right: 20px;
      margin-bottom: 10px;
      transition: color 0.2s;
    }
    
    .resource-link:hover {
      color: #004c85;
      text-decoration: underline;
    }
    
    /* Section CTAs Secondaires */
    .secondary-ctas {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 30px;
    }
    
    .secondary-cta {
      padding: 20px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      text-align: center;
      text-decoration: none;
      transition: all 0.3s;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    
    .secondary-cta:hover {
      border-color: #0087B2;
      background-color: #f0f8ff;
    }
    
    .secondary-cta h4 {
      color: #004c85;
      font-size: 15px;
      margin-bottom: 8px;
      font-weight: 600;
    }
    
    .secondary-cta p {
      font-size: 12px;
      color: #666;
    }
    
    .secondary-cta-icon {
      font-size: 24px;
      margin-bottom: 8px;
    }
    
    /* Divider */
    .divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, #ddd, transparent);
      margin: 30px 0;
    }
    
    /* Footer */
    .footer {
      background: linear-gradient(135deg, #004c85 0%, #003a63 100%);
      color: white;
      padding: 30px;
      text-align: center;
      font-size: 13px;
    }
    
    .footer-logo {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 15px;
      color: #00c4ea;
    }
    
    .footer-contact {
      margin-bottom: 20px;
      line-height: 1.8;
    }
    
    .footer-contact a {
      color: #00c4ea;
      text-decoration: none;
      transition: color 0.2s;
    }
    
    .footer-contact a:hover {
      color: #ffffff;
    }
    
    .social-links {
      display: flex;
      justify-content: center;
      gap: 15px;
      margin-bottom: 20px;
    }
    
    .social-link {
      display: inline-block;
      width: 36px;
      height: 36px;
      background-color: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      text-align: center;
      line-height: 36px;
      color: white;
      text-decoration: none;
      transition: all 0.2s;
      font-size: 16px;
    }
    
    .social-link:hover {
      background-color: #0087B2;
      transform: translateY(-2px);
    }
    
    .footer-disclaimer {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.7);
      margin-top: 15px;
      border-top: 1px solid rgba(255, 255, 255, 0.2);
      padding-top: 15px;
    }
    
    /* Responsive */
    @media (max-width: 600px) {
      .content {
        padding: 20px 15px;
      }
      
      .secondary-ctas {
        grid-template-columns: 1fr;
      }
      
      .header h1 {
        font-size: 24px;
      }
      
      .section-title {
        font-size: 18px;
      }
      
      .cta-section {
        padding: 20px;
      }
      
      .masterclass-meta {
        flex-direction: column;
        gap: 8px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="header">
      <svg class="logo" viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg">
        <!-- Logo High Level Business (simplifié) -->
        <text x="50" y="45" font-size="32" font-weight="700" fill="white" font-family="Arial">
          High Level
        </text>
        <text x="50" y="58" font-size="12" font-weight="600" fill="#00c4ea" font-family="Arial">
          BUSINESS
        </text>
      </svg>
      <h1>Bienvenue ! 🎉</h1>
      <p>Vous êtes maintenant membre de notre communauté</p>
    </div>
    
    <!-- Contenu Principal -->
    <div class="content">
      <p class="greeting">Bonjour ${recipientName},</p>
      
      <p class="intro-text">
        Merci de votre intérêt pour High Level Business ! Nous sommes ravis de vous accueillir dans notre communauté d'entrepreneurs ambitieux. Vous avez accès à des ressources exclusives pour optimiser votre fiscalité, structurer votre financement et accélérer la croissance de votre entreprise.
      </p>
      
      <!-- CTA Principal - Télécharger l'ebook -->
      <div class="cta-section">
        <h2>📥 Votre Ebook Gratuit</h2>
        <p>Découvrez notre guide complet sur les statuts juridiques et l'optimisation fiscale</p>
        <a href="{EBOOK_DOWNLOAD_LINK}" class="cta-button">Télécharger l'Ebook</a>
      </div>
      
      <!-- Section Masterclass -->
      <div class="masterclass-section">
        <h2 class="section-title">Prochaines Masterclass</h2>
        <p style="font-size: 14px; color: #666; margin-bottom: 15px;">
          Rejoignez nos experts pour approfondir vos connaissances en direct
        </p>
        
        {MASTERCLASS_CARDS}
        
        <a href="{MASTERCLASS_LINK}" style="display: inline-block; color: #0087B2; text-decoration: none; font-weight: 600; margin-top: 15px;">
          Voir toutes les masterclass →
        </a>
      </div>
      
      <!-- Section Ressources -->
      <div class="resources-section">
        <h3>📚 Ressources Utiles</h3>
        <a href="{FAQ_LINK}" class="resource-link">FAQ</a>
        <a href="{CONTACT_LINK}" class="resource-link">Nous Contacter</a>
        <a href="{SERVICES_LINK}" class="resource-link">Nos Services</a>
      </div>
      
      <!-- CTAs Secondaires -->
      <div class="secondary-ctas">
        <a href="{MASTERCLASS_LINK}" class="secondary-cta" style="text-decoration: none; color: inherit;">
          <div class="secondary-cta-icon">🎓</div>
          <h4>Découvrir les Masterclass</h4>
          <p>Formations en direct avec nos experts</p>
        </a>
        
        <a href="{APPOINTMENT_LINK}" class="secondary-cta" style="text-decoration: none; color: inherit;">
          <div class="secondary-cta-icon">📅</div>
          <h4>Prendre Rendez-vous</h4>
          <p>Consultation personnalisée gratuite</p>
        </a>
      </div>
      
      <div class="divider"></div>
      
      <p style="font-size: 13px; color: #999; text-align: center;">
        Vous recevrez nos actualités et ressources exclusives. Vous pouvez vous désabonner à tout moment.
      </p>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <div class="footer-logo">High Level Business</div>
      
      <div class="footer-contact">
        <div>📞 <a href="tel:+33749028341">+33 7 49 02 83 41</a></div>
        <div>✉️ <a href="mailto:direction@highlevel.business">direction@highlevel.business</a></div>
      </div>
      
      <div class="social-links">
        <a href="https://linkedin.com/company/highlevel-business" class="social-link" title="LinkedIn">in</a>
        <a href="https://instagram.com/highlevel.business" class="social-link" title="Instagram">📷</a>
        <a href="https://facebook.com/highlevel.business" class="social-link" title="Facebook">f</a>
      </div>
      
      <div class="footer-disclaimer">
        © 2025 High Level Business. Tous droits réservés.<br>
        Conseil en optimisation fiscale et financement d'entreprise
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function getMasterclassCardHTML(title: string, date: string, time: string, price: string): string {
  return `<div class="masterclass-card">
    <h3>${title}</h3>
    <div class="masterclass-meta">
      <div class="meta-item">
        <span class="meta-icon">📅</span>
        <span>${date}</span>
      </div>
      <div class="meta-item">
        <span class="meta-icon">⏰</span>
        <span>${time}</span>
      </div>
    </div>
    <div class="price-badge">${price} €</div>
  </div>`;
}
