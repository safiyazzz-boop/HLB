import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import { ebookDownloads } from '../../../drizzle/schema';
import { v4 as uuidv4 } from 'uuid';
import { sendNotificationEmail, sendConfirmationEmail } from '../../email';

export const ebookRouter = router({
  requestEbook: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ ctx, input }) => {
      const token = uuidv4();

      // Insérer dans la base de données
      await ctx.db.insert(ebookDownloads).values({
        email: input.email,
        token,
      });

      const downloadLink = `${process.env.VITE_APP_URL || process.env.FRONTEND_URL || 'https://highlevel.business'}/api/download-ebook?token=${token}`;

      // Email au client avec lien de téléchargement
      const clientMailHtml = `
        <p>Bonjour,</p>
        <p>Merci pour votre intérêt ! Voici votre ebook :</p>
        <p><a href="${downloadLink}" style="background:#8DC63F;color:white;padding:16px 32px;text-decoration:none;border-radius:12px;font-weight:bold;">Télécharger l'ebook</a></p>
        <p>À bientôt,<br>Samantha</p>
      `;

      // Envoyer les emails de manière asynchrone (non-bloquant)
      Promise.all([
        sendConfirmationEmail(
          input.email,
          'Votre ebook High Level Business',
          clientMailHtml
        ).catch(error => console.error('Erreur lors de l\'envoi de l\'email au client:', error)),
        sendNotificationEmail(
          `Nouveau download Ebook - ${input.email}`,
          `Nouveau téléchargement Ebook par ${input.email}\nLien : ${downloadLink}`,
          `<p>Nouveau téléchargement Ebook par ${input.email}</p><p>Lien : <a href="${downloadLink}">${downloadLink}</a></p>`
        ).catch(error => console.error('Erreur lors de l\'envoi de la notification:', error))
      ]).catch(() => {
        // Ignorer les erreurs d'envoi d'emails
      });

      return { success: true, token };
    }),
});
