import { Request, Response } from 'express';
import Stripe from 'stripe';
import { getDb } from '../../db-client';
import { stripePayments, masterclassRegistrations, appointments, masterclasses } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';
import { notifyOwner } from '../../_core/notification';
import { sendConfirmationEmail } from '../../email';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '');

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';

/**
 * Webhook Stripe pour les paiements
 * POST /api/webhooks/stripe
 */
export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;

  if (!sig || !WEBHOOK_SECRET) {
    console.error('Signature Stripe manquante ou secret webhook non configuré');
    return res.status(400).json({ error: 'Signature manquante' });
  }

  let event: Stripe.Event;

  try {
    // req.body est un Buffer quand express.raw() est utilisé
    const body = Buffer.isBuffer(req.body) ? req.body.toString() : (typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
    event = stripe.webhooks.constructEvent(body, sig, WEBHOOK_SECRET);
  } catch (err: any) {
    console.error('Erreur vérification signature Stripe:', err.message);
    console.error('Signature:', sig);
    console.error('Body type:', typeof req.body, 'Length:', req.body?.length || 'N/A');
    return res.status(400).json({ error: `Signature invalide: ${err.message}` });
  }

  try {
    const db = await getDb();

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('✅ Paiement complété:', session.id);

        // Récupérer le paiement Stripe
        const payments = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, session.id));
        const payment = payments[0];

        if (!payment) {
          console.error('Paiement non trouvé:', session.id);
          return res.status(404).json({ error: 'Paiement non trouvé' });
        }

        // Mettre à jour le statut du paiement
        await db
          .update(stripePayments)
          .set({
            status: 'completed',
            paymentIntentId: session.payment_intent as string,
            customerId: session.customer as string,
            completedAt: new Date(),
          })
          .where(eq(stripePayments.id, payment.id));

        // Traiter selon le type de paiement
        if (payment.metadata) {
          const metadata = JSON.parse(payment.metadata);

          if (metadata.type === 'masterclass') {
            // Créer l'enregistrement masterclass
            const registrations = await db
              .insert(masterclassRegistrations)
              .values({
                masterclassId: metadata.masterclassId,
                firstName: metadata.firstName,
                lastName: metadata.lastName,
                phone: metadata.phone || null,
                email: payment.email,
                companyType: metadata.companyType || null,
                stripeSessionId: session.id,
                stripePaymentStatus: 'completed',
              });
            const registration = registrations[0];

            console.log('✅ Inscription masterclass créée:', registration.id);

            // Notifier le propriétaire
            await notifyOwner({
              title: 'Nouvelle inscription masterclass',
              content: `${metadata.firstName} ${metadata.lastName} (${payment.email}) s'est inscrit à la masterclass #${metadata.masterclassId}. Montant: ${payment.amount}€`,
            });

            // Envoyer email de confirmation au client
            try {
              const confirmationHtml = `
                <!DOCTYPE html>
                <html lang="fr">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <title>Confirmation d'inscription - Masterclass</title>
                </head>
                <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a;">
                  <div style="max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1);">
                    <div style="background: #0055A5; color: white; padding: 50px 30px; text-align: center;">
                      <h2 style="margin: 0; font-size: 32px; font-weight: bold;">Inscription confirmée !</h2>
                    </div>
                    <div style="padding: 40px 30px; font-size: 16px; line-height: 1.6;">
                      <p>Bonjour ${metadata.firstName},</p>
                      <p>Merci pour votre paiement ! Votre inscription à la masterclass est confirmée.</p>
                      <div style="background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0;">
                        <strong style="color: #0055A5;">Montant payé :</strong> ${payment.amount}€ TTC<br>
                        <strong style="color: #0055A5;">Statut :</strong> Confirmé
                      </div>
                      <p>Vous recevrez le lien Teams quelques heures avant la masterclass.</p>
                      <p>Des questions ? N'hésitez pas à nous contacter.</p>
                    </div>
                  </div>
                </body>
                </html>
              `;
              await sendConfirmationEmail(
                payment.email,
                'Confirmation d\'inscription - Masterclass',
                confirmationHtml
              );
              console.log('✅ Email de confirmation envoyé à:', payment.email);
            } catch (emailError) {
              console.error('❌ Erreur lors de l\'envoi de l\'email de confirmation:', emailError);
            }
          } else if (metadata.type === 'appointment') {
            // Mettre à jour l'appointment avec le statut de paiement
            await db
              .update(appointments)
              .set({
                stripeSessionId: session.id,
                stripePaymentStatus: 'completed',
              })
              .where(eq(appointments.id, metadata.appointmentId));

            console.log('✅ Rendez-vous payé:', metadata.appointmentId);

            // Notifier le propriétaire
            await notifyOwner({
              title: 'Nouveau rendez-vous payé',
              content: `${metadata.name} (${payment.email}) a payé son rendez-vous exploratoire. Montant: ${payment.amount}€`,
            });

            // Envoyer email de confirmation au client
            try {
              const confirmationHtml = `
                <!DOCTYPE html>
                <html lang="fr">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <title>Confirmation de rendez-vous</title>
                </head>
                <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 20px; color: #1a1a1a;">
                  <div style="max-width: 620px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1);">
                    <div style="background: #0055A5; color: white; padding: 50px 30px; text-align: center;">
                      <h2 style="margin: 0; font-size: 32px; font-weight: bold;">Rendez-vous confirmé !</h2>
                    </div>
                    <div style="padding: 40px 30px; font-size: 16px; line-height: 1.6;">
                      <p>Bonjour ${metadata.name},</p>
                      <p>Merci pour votre paiement ! Votre rendez-vous exploratoire est confirmé.</p>
                      <div style="background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 30px 0; border-radius: 0 12px 12px 0;">
                        <strong style="color: #0055A5;">Type :</strong> Rendez-vous exploratoire (45 min)<br>
                        <strong style="color: #0055A5;">Montant payé :</strong> ${payment.amount}€ TTC<br>
                        <strong style="color: #0055A5;">Statut :</strong> Confirmé
                      </div>
                      <p>Vous recevrez un email avec le lien Teams et les détails du rendez-vous.</p>
                      <p>Des questions ? N'hésitez pas à nous contacter.</p>
                    </div>
                  </div>
                </body>
                </html>
              `;
              await sendConfirmationEmail(
                payment.email,
                'Confirmation de rendez-vous exploratoire',
                confirmationHtml
              );
              console.log('✅ Email de confirmation envoyé à:', payment.email);
            } catch (emailError) {
              console.error('❌ Erreur lors de l\'envoi de l\'email de confirmation:', emailError);
            }
          }
        }

        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('⏱️ Session expirée:', session.id);

        // Mettre à jour le statut du paiement
        const payments = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, session.id));
        const payment = payments[0];

        if (payment) {
          await db
            .update(stripePayments)
            .set({ status: 'failed' })
            .where(eq(stripePayments.id, payment.id));
        }

        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        console.log('💰 Remboursement:', charge.id);

        // Trouver et mettre à jour le paiement
        const payments = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.paymentIntentId, charge.payment_intent as string));
        const payment = payments[0];

        if (payment) {
          await db
            .update(stripePayments)
            .set({ status: 'refunded' })
            .where(eq(stripePayments.id, payment.id));

          console.log('✅ Paiement marqué comme remboursé:', payment.id);
        }

        break;
      }

      default:
        console.log('Événement Stripe non géré:', event.type);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error('Erreur traitement webhook Stripe:', error);
    res.status(500).json({ error: 'Erreur traitement webhook' });
  }
}
