import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import { sendNotificationEmail } from '../../email';

// Schéma de validation pour le formulaire de contact
const contactFormSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  subject: z.string().min(1, 'Le sujet est requis'),
  message: z.string().min(1, 'Le message est requis'),
});

export const contactRouter = router({
  // Envoyer un message de contact
  sendMessage: publicProcedure
    .input(contactFormSchema)
    .mutation(async ({ input }) => {
      try {
        // Envoyer l'email de notification au propriétaire
        await sendNotificationEmail(
          `Nouveau message de contact - ${input.name}`,
          `Nom : ${input.name}\nEmail : ${input.email}\nTéléphone : ${input.phone || 'Non fourni'}\nSujet : ${input.subject}\n\nMessage :\n${input.message}`,
          `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nouveau message de contact</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a; }
    .container { max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header h2 { margin: 0; font-size: 32px; font-weight: bold; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0; }
    .info-box strong { color: #0055A5; }
    .footer { background: #0055A5; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Nouveau message de contact</h2>
    </div>
    <div class="content">
      <p>Vous avez reçu un nouveau message de contact :</p>
      <div class="info-box">
        <strong>Nom :</strong> ${input.name}<br>
        <strong>Email :</strong> ${input.email}<br>
        ${input.phone ? `<strong>Téléphone :</strong> ${input.phone}<br>` : ''}
        <strong>Sujet :</strong> ${input.subject}
      </div>
      <p><strong>Message :</strong></p>
      <p>${input.message.replace(/\n/g, '<br>')}</p>
    </div>
    <div class="footer">
      <p style="margin: 0;">© 2026 HighLevel Business • Tous droits réservés</p>
    </div>
  </div>
</body>
</html>`
        );

        return {
          success: true,
          message: 'Votre message a été envoyé avec succès',
        };
      } catch (error) {
        console.error('Erreur lors de l\'envoi du message de contact:', error);
        throw new Error('Erreur lors de l\'envoi du message');
      }
    }),
});
