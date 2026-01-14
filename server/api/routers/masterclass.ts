import { z } from 'zod';
import { publicProcedure, router } from '../../_core/trpc';
import { masterclassRegistrations, masterclasses, stripePayments, prospects, actionHistory } from '../../../drizzle/schema';
import { eq, and } from 'drizzle-orm';
import Stripe from 'stripe';
import { getDb } from '../../db';
import { ENV } from '../../_core/env';
import { sendConfirmationEmail, sendNotificationEmail } from '../../email';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '');

// Helper pour obtenir l'URL de l'app
function getAppUrl() {
  const url = ENV.appUrl;
  if (!url) throw new Error('APP_URL is missing');
  return url.replace(/\/$/, ''); // enlève un éventuel slash final
}

// Log au démarrage
console.log('[boot] APP_URL =', ENV.appUrl);

export const masterclassRouter = router({
  getMasterclasses: publicProcedure.query(async ({ ctx }) => {
    return await ctx.db.select().from(masterclasses);
  }),

  createCheckoutSession: publicProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        phone: z.string().optional(),
        email: z.string().email(),
        companyType: z.string().optional(),
        masterclassDate: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Vérifier les places disponibles
      const masterclass = await ctx.db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, input.masterclassId))
        .limit(1);

      if (!masterclass[0]) {
        console.error(`[masterclass] Masterclass non trouvée - ID reçu: ${input.masterclassId}`);
        throw new Error(`Masterclass inexistante ou non visible (ID: ${input.masterclassId}). Veuillez contacter l'administrateur.`);
      }

      if (masterclass[0].placesAvailable! <= 0) {
        throw new Error('Plus de places disponibles');
      }

      // Calculer le prix TTC (TVA 8.5%)
      const priceHt = Number(masterclass[0].priceHt);
      const priceTtc = Math.round(priceHt * 1.085 * 100); // en centimes

      // Créer l'enregistrement de paiement Stripe
      const db = await getDb();
      const [payment] = await db
        .insert(stripePayments)
        .values({
          email: input.email,
          amount: (priceTtc / 100).toString(),
          currency: 'EUR',
          status: 'pending',
          metadata: JSON.stringify({
            type: 'masterclass',
            masterclassId: input.masterclassId,
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone || '',
            companyType: input.companyType || '',
            masterclassDate: input.masterclassDate || '',
          }),
        })
        .$returningId();

      // Créer la session Stripe
      console.log('[DEBUG] process.env.APP_URL =', process.env.APP_URL);
      console.log('[DEBUG] ENV.appUrl =', ENV.appUrl);
      
      const appUrl = getAppUrl();
      const successUrl = `${appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${appUrl}/masterclass-cancel`;
      
      console.log('[stripe] APP_URL =', appUrl);
      console.log('[stripe] success_url =', successUrl);
      console.log('[stripe] cancel_url =', cancelUrl);
      console.log('[stripe] Full config:', { appUrl, successUrl, cancelUrl, nodeEnv: process.env.NODE_ENV });
      
      console.log('[stripe] Creating session with:', { successUrl, cancelUrl });
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'eur',
              product_data: {
                name: masterclass[0].title,
                description: `Masterclass pour ${input.firstName} ${input.lastName}`,
              },
              unit_amount: priceTtc,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        customer_email: input.email,
        // Pré-remplir les informations client dans le formulaire Stripe
        customer_creation: 'always',
        phone_number_collection: {
          enabled: true,
        },
        billing_address_collection: 'auto',
        // Désactiver la conversion de devise - toujours en Euro
        automatic_tax: { enabled: false },
        locale: 'fr',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          paymentId: payment.id.toString(),
          type: 'masterclass',
          masterclassId: input.masterclassId.toString(),
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone || '',
        },
      });

      // Mettre à jour le paiement avec l'ID de session
      await db
        .update(stripePayments)
        .set({ sessionId: session.id })
        .where(eq(stripePayments.id, payment.id));

      return { 
        url: session.url,
        sessionId: session.id,
      };
    }),

  /**
   * Vérifier le statut d'une session de paiement
   */
  getSessionStatus: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      try {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        const db = await getDb();
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, input.sessionId));

        return {
          status: session.payment_status,
          paymentStatus: payment?.status,
          email: session.customer_email,
        };
      } catch (error) {
        console.error('Erreur récupération statut session:', error);
        throw new Error('Impossible de récupérer le statut de paiement');
      }
    }),

  /**
   * Confirmer le paiement et envoyer l'email de confirmation
   */
  confirmPayment: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        const session = await stripe.checkout.sessions.retrieve(input.sessionId);

        // Récupérer le paiement
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, input.sessionId));

        if (!payment) {
          throw new Error('Paiement non trouvé');
        }

        // Vérifier que le paiement est complété
        if (session.payment_status !== 'paid') {
          throw new Error('Paiement non complété');
        }

        // Marquer le paiement comme complété
        await db
          .update(stripePayments)
          .set({ status: 'completed' })
          .where(eq(stripePayments.id, payment.id));

        // Récupérer les métadonnées
        const metadata = JSON.parse(payment.metadata || '{}');
        
        if (metadata.type === 'masterclass') {
          // Récupérer la masterclass
          const [masterclass] = await db
            .select()
            .from(masterclasses)
            .where(eq(masterclasses.id, metadata.masterclassId));

          if (!masterclass) {
            throw new Error('Masterclass non trouvée');
          }

          // Vérifier si une inscription existe déjà pour ce paiement (anti-doublon)
          const [existingRegistration] = await db
            .select()
            .from(masterclassRegistrations)
            .where(
              and(
                eq(masterclassRegistrations.email, payment.email),
                eq(masterclassRegistrations.masterclassId, metadata.masterclassId)
              )
            );

          if (existingRegistration) {
            console.log('Inscription déjà existante pour:', payment.email);
            // Ne pas créer de doublon, mais continuer pour envoyer l email
          } else {
            // Créer l'enregistrement de participation
            await db
              .insert(masterclassRegistrations)
              .values({
              masterclassId: metadata.masterclassId,
              firstName: metadata.firstName,
              lastName: metadata.lastName,
              email: payment.email,
              phone: metadata.phone || null,
              companyType: metadata.companyType || null,
              selectedDate: metadata.masterclassDate || null,
              status: 'confirmed',
            });
          }

          // Récupérer le lien Teams
          const teamsLink = masterclass.teamsLink || 'https://teams.microsoft.com';
          const formattedDate = new Date(masterclass.date).toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          // Envoyer l'email de confirmation au client
          const clientEmailHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation d'inscription - Masterclass</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a; }
    .container { max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 50px 30px; text-align: center; }
    .header h2 { margin: 0; font-size: 32px; font-weight: bold; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; }
    .btn { display: inline-block; background: #8DC63F; color: white; padding: 16px 36px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; margin: 20px 0; box-shadow: 0 4px 12px rgba(141,198,63,0.3); }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0; }
    .info-box strong { color: #0055A5; }
    .footer { background: #0055A5; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
    .footer a { color: #8DC63F; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Inscription confirmée ! 🎉</h2>
    </div>
    <div class="content">
      <p>Bonjour ${metadata.firstName},</p>
      <p>Merci pour votre inscription ! Votre paiement a été reçu avec succès.</p>
      <p>Voici les détails de votre masterclass :</p>
      <div class="info-box">
        <strong>Titre :</strong> ${masterclass.title}<br>
        <strong>Masterclass :</strong> ${masterclass.title}<br>
        <strong>Date sélectionnée :</strong> ${metadata.masterclassDate || 'Non spécifiée'}<br>
        <strong>Montant payé :</strong> ${payment.amount}€
      </div>
      <p><strong>Accès à la masterclass :</strong></p>
      <p>Cliquez sur le lien ci-dessous pour rejoindre la masterclass :</p>
      <a href="${teamsLink}" class="btn">Rejoindre la masterclass</a>
      <p style="font-size: 14px; color: #666;">Vous recevrez également un rappel 24 heures avant le début de la masterclass.</p>
      <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
      <p>À bientôt !<br><strong>Samantha</strong></p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 20px; font-size: 18px; font-weight: 600;">Prêt.e à passer au niveau supérieur ?</p>
      <a href="https://highlevel.business" style="display: inline-block; background: #8DC63F; color: white; padding: 14px 32px; text-decoration: none; border-radius: 12px; font-weight: bold; margin-bottom: 30px;">Découvrir HighLevel Business</a>
      <p style="margin: 20px 0 0; opacity: 0.8;">© 2026 HighLevel Business • Tous droits réservés</p>
    </div>
  </div>
</body>
</html>`;

          await sendConfirmationEmail(
            payment.email,
            `Confirmation d'inscription - ${masterclass.title}`,
            clientEmailHtml
          );

          // Envoyer une notification au propriétaire
          const notificationHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Nouvelle inscription - Masterclass</title>
</head>
<body>
  <h2>Nouvelle inscription à une masterclass</h2>
  <p><strong>Titre :</strong> ${masterclass.title}</p>
  <p><strong>Masterclass :</strong> ${masterclass.title}</p>
  <p><strong>Date sélectionnée :</strong> ${metadata.masterclassDate || 'Non spécifiée'}</p>
  <p><strong>Participant :</strong> ${metadata.firstName} ${metadata.lastName}</p>
  <p><strong>Email :</strong> ${payment.email}</p>
  <p><strong>Téléphone :</strong> ${metadata.phone || 'Non fourni'}</p>
  <p><strong>Type d'entreprise :</strong> ${metadata.companyType || 'Non fourni'}</p>
  <p><strong>Montant payé :</strong> ${payment.amount}€</p>
  <p><strong>Date de paiement :</strong> ${new Date().toLocaleString('fr-FR')}</p>
</body>
</html>`;

          await sendNotificationEmail(
            `Nouvelle inscription - ${masterclass.title}`,
            `Nouvelle inscription à la masterclass ${masterclass.title}`,
            notificationHtml
          );
        }

        return {
          success: true,
          message: 'Paiement confirmé et email envoyé',
        };
      } catch (error) {
        console.error('Erreur confirmation paiement:', error);
        throw new Error('Impossible de confirmer le paiement');
      }
    }),
});
