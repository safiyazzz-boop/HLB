import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { publicProcedure, router } from '../../_core/trpc';
import { appointmentSlots, appointments } from '../../../drizzle/schema';
import { sendConfirmationEmail, sendNotificationEmail } from '../../email';
import { generateTeamsMeetingLink } from '../../_core/teams';
import { getDb } from '../../db';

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

export const appointmentConfirmRouter = router({
  /**
   * Confirmer le paiement et générer le lien Teams
   */
  confirmPayment: publicProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        stripeSessionId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();

        // Récupérer la réservation
        const appointment = await db
          .select()
          .from(appointments)
          .where(eq(appointments.id, input.appointmentId))
          .limit(1);

        if (!appointment || appointment.length === 0) {
          throw new Error('Rendez-vous non trouvé');
        }

        const apt = appointment[0];

        // Récupérer le créneau
        const slot = await db
          .select()
          .from(appointmentSlots)
          .where(eq(appointmentSlots.id, apt.slotId))
          .limit(1);

        if (!slot || slot.length === 0) {
          throw new Error('Créneau non trouvé');
        }

        // Générer le lien Teams
        const teamsLink = await generateTeamsMeetingLink({
          subject: `Rendez-vous exploratoire - ${apt.firstName} ${apt.lastName}`,
          startTime: new Date(slot[0].startTime),
          endTime: new Date(slot[0].endTime),
          organizerEmail: process.env.SAMANTHA_EMAIL || 'samantha@highlevel.business',
          attendeeEmail: apt.email,
          attendeeName: `${apt.firstName} ${apt.lastName}`,
        });

        // Note: Les colonnes status, teamsLink, stripeSessionId, stripePaymentStatus
        // ne sont plus dans le schéma appointments. Elles doivent être stockées
        // dans une table séparée ou dans stripePayments si nécessaire.

        // Formater la date et l'heure
        const formattedDateTime = formatDateInTimezone(
          new Date(slot[0].startTime),
          'Europe/Paris'
        );

        // Envoyer l'email de confirmation au client
        const confirmationHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rendez-vous confirmé</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a; }
    .container { max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header h2 { margin: 0; font-size: 32px; font-weight: bold; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; }
    .btn { display: inline-block; background: #8DC63F; color: white; padding: 16px 36px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; margin: 20px 0; box-shadow: 0 4px 12px rgba(141,198,63,0.3); }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0; }
    .info-box strong { color: #0055A5; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>✅ Rendez-vous confirmé !</h2>
    </div>
    <div class="content">
      <p>Bonjour ${apt.firstName},</p>
      <p>Votre paiement a été reçu avec succès. Votre rendez-vous exploratoire est maintenant confirmé !</p>
      <div class="info-box">
        <strong>Date et heure :</strong> ${formattedDateTime}<br><br>
        <strong>Lien Teams :</strong> <a href="${teamsLink}" style="color: #0055A5; text-decoration: underline;">Rejoindre la réunion</a><br><br>
        <strong>Lien de paiement :</strong> <a href="https://checkout.stripe.com/pay/${input.stripeSessionId}" style="color: #0055A5; text-decoration: underline;">Accéder au paiement</a>
      </div>
      <p><strong>Prochaines étapes :</strong></p>
      <ul>
        <li>Assurez-vous d'avoir une bonne connexion Internet</li>
        <li>Rejoignez la réunion Teams quelques minutes avant l'heure prévue</li>
        <li>Préparez vos questions et vos besoins à discuter</li>
      </ul>
      <p style="text-align: center;">
        <a href="${teamsLink}" class="btn">Rejoindre le rendez-vous</a>
      </p>
      <p>Si vous avez des questions avant le rendez-vous, n'hésitez pas à nous contacter.</p>
      <p>À bientôt !</p>
      <p><strong>Samantha</strong></p>
    </div>
  </div>
</body>
</html>`;

        await sendConfirmationEmail(
          apt.email,
          'Votre rendez-vous exploratoire est confirmé !',
          confirmationHtml
        );

        // Envoyer une notification à l'admin
        const notificationHtml = `Rendez-vous payé et confirmé\n\nNom: ${apt.firstName} ${apt.lastName}\nEmail: ${apt.email}\nTéléphone: ${apt.phone || 'Non fourni'}\nType d'entreprise: ${apt.companyType || 'Non spécifié'}\nSujet: ${apt.subject || 'Aucun'}\nDate et heure: ${formattedDateTime}\nLien Teams: ${teamsLink}`;

        await sendNotificationEmail({
          to: [process.env.ADMIN_EMAIL!, process.env.SAMANTHA_EMAIL!],
          subject: `Rendez-vous payé - ${apt.firstName} ${apt.lastName}`,
          html: `<p>${notificationHtml.replace(/\n/g, '<br>')}</p>`
        });

        return {
          success: true,
          teamsLink: teamsLink,
        };
      } catch (error) {
        console.error('Erreur lors de la confirmation du paiement:', error);
        throw error;
      }
    }),
});
