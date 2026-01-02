export function getMasterclassFeedbackEmail(data: {
  firstName: string;
  masterclassTitle: string;
  feedbackLink: string;
}): string {
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Feedback Masterclass</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #004c85 0%, #0087b2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
        .section { margin: 20px 0; }
        .section h2 { color: #004c85; font-size: 18px; margin-top: 0; }
        .info-box { background: white; border-left: 4px solid #ff6b35; padding: 15px; margin: 15px 0; border-radius: 4px; }
        .button { display: inline-block; background: #004c85; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: bold; }
        .button:hover { background: #003d6b; }
        .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; }
        .stars { color: #ff6b35; font-size: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Votre avis nous intéresse ! <span class="stars">⭐</span></h1>
          <p>Aidez-nous à améliorer nos masterclass</p>
        </div>
        
        <div class="content">
          <p>Bonjour <strong>${data.firstName}</strong>,</p>
          
          <p>Merci d'avoir participé à la masterclass <strong>"${data.masterclassTitle}"</strong> ! Nous espérons que vous avez trouvé cette session enrichissante.</p>
          
          <div class="section">
            <h2>Partagez votre feedback</h2>
            <div class="info-box">
              <p>Votre avis est précieux pour nous. En prenant quelques minutes pour répondre à notre formulaire de feedback, vous nous aidez à :</p>
              <ul style="color: #666;">
                <li>✓ Améliorer la qualité de nos masterclass</li>
                <li>✓ Adapter le contenu à vos besoins</li>
                <li>✓ Créer des sessions encore plus pertinentes</li>
                <li>✓ Vous proposer de nouveaux sujets</li>
              </ul>
            </div>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.feedbackLink}" class="button">Donner mon feedback (2-3 minutes)</a>
          </div>
          
          <div class="section">
            <h2>Ce que nous aimerions savoir</h2>
            <p style="color: #666;">
              • Comment avez-vous trouvé le contenu et la présentation ?<br/>
              • Le rythme et la durée vous ont-ils convenu ?<br/>
              • Avez-vous des suggestions pour les prochaines masterclass ?<br/>
              • Recommanderiez-vous cette masterclass à d'autres entrepreneurs ?
            </p>
          </div>
          
          <div class="section">
            <h2>Questions ?</h2>
            <p style="color: #666;">
              Si vous avez des questions ou des commentaires, n'hésitez pas à nous contacter :<br/>
              📧 <a href="mailto:noreply@highlevel.business">noreply@highlevel.business</a><br/>
              📱 <a href="https://wa.me/33749028341">WhatsApp: +33 7 49 02 83 41</a>
            </p>
          </div>
          
          <div class="footer">
            <p>© 2025 High Level Business. Tous droits réservés.</p>
            <p>Nous vous remercions de votre participation et de votre feedback !</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
