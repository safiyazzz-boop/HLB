import { Request, Response } from 'express';
import Stripe from 'stripe';
import { getDb } from '../../db';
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
    event = stripe.webhooks.constructEvent(req.body, sig, WEBHOOK_SECRET);
  } catch (err: any) {
    console.error('Erreur vérification signature Stripe:', err.message);
    return res.status(400).json({ error: `Signature invalide: ${err.message}` });
  }

  try {
    const db = await getDb();

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('Session checkout recue:', session.id, '- payment_status:', session.payment_status);

        // IMPORTANT: Verifier que le paiement est reellement complete
        if (session.payment_status !== 'paid') {
          console.log('Paiement non encore complete, on attend...');
          return res.json({ received: true, status: 'waiting_for_payment' });
        }

        console.log('Paiement confirme:', session.id);

        // Récupérer le paiement Stripe
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, session.id));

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
            const [registration] = await db
              .insert(masterclassRegistrations)
              .values({
                masterclassId: metadata.masterclassId,
                firstName: metadata.firstName,
                lastName: metadata.lastName,
                phone: metadata.phone || null,
                email: payment.email,
                companyType: metadata.companyType || null,
                status: 'confirmed',
              })
              .$returningId();

            console.log('✅ Inscription masterclass créée:', registration.id);

            // Récupérer les détails de la masterclass
            const db2 = await getDb();
            const [masterclass] = await db2
              .select()
              .from(masterclasses)
              .where(eq(masterclasses.id, metadata.masterclassId));

            // Notifier le propriétaire
            await notifyOwner({
              title: 'Nouvelle inscription masterclass',
              content: `${metadata.firstName} ${metadata.lastName} (${payment.email}) s'est inscrit à la masterclass #${metadata.masterclassId}. Montant: ${payment.amount}€`,
            });

            // Envoyer email de confirmation au client
            const masterclassDate = masterclass?.date ? new Date(masterclass.date).toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'America/Martinique'
            }) : 'À confirmer';

            const confirmationHtml = `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: #004c85; color: white; padding: 40px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px;">Confirmation d'inscription 🎉</h1>
                </div>
                <div style="padding: 40px; background: #f9f9f9;">
                  <p style="font-size: 16px; color: #333;">Bonjour ${metadata.firstName},</p>
                  <p style="font-size: 16px; color: #333; line-height: 1.6;">Merci pour votre inscription à notre masterclass ! Voici les détails de votre réservation :</p>
                  
                  <div style="background: white; border-left: 4px solid #379a00; padding: 20px; margin: 20px 0;">
                    <p style="margin: 0 0 10px; font-weight: bold; color: #004c85;">Détails de la masterclass</p>
                    <p style="margin: 5px 0; color: #333;"><strong>Date et heure :</strong> ${masterclassDate}</p>
                    <p style="margin: 5px 0; color: #333;"><strong>Montant payé :</strong> ${(Number(payment.amount) / 100).toFixed(2)}€ TTC</p>
                  </div>
                  
                  <p style="font-size: 16px; color: #333; line-height: 1.6;">Vous recevrez un rappel 24 heures avant la masterclass avec tous les détails.</p>
                  <p style="font-size: 16px; color: #333; line-height: 1.6;">Des questions ? N'hésitez pas à nous contacter.</p>
                  <p style="font-size: 16px; color: #333; margin-top: 30px;">À bientôt !<br><strong>Samantha PIERRE-LEANDRE</strong><br>High Level Business</p>
                </div>
              </div>
            `;

            try {
              await sendConfirmationEmail(
                payment.email,
                '✅ Confirmation d\'inscription - Masterclass High Level Business',
                confirmationHtml
              );
              console.log('✅ Email de confirmation envoyé à:', payment.email);
            } catch (emailError) {
              console.error('❌ Erreur envoi email confirmation:', emailError);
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
            const appointmentDate = metadata.appointmentDate ? new Date(metadata.appointmentDate).toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'America/Martinique'
            }) : 'À confirmer';

            const appointmentConfirmationHtml = `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: #004c85; color: white; padding: 40px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px;">Rendez-vous confirmé ✅</h1>
                </div>
                <div style="padding: 40px; background: #f9f9f9;">
                  <p style="font-size: 16px; color: #333;">Bonjour ${metadata.name},</p>
                  <p style="font-size: 16px; color: #333; line-height: 1.6;">Merci d'avoir réservé un rendez-vous exploratoire ! Voici les détails de votre réservation :</p>
                  
                  <div style="background: white; border-left: 4px solid #379a00; padding: 20px; margin: 20px 0;">
                    <p style="margin: 0 0 10px; font-weight: bold; color: #004c85;">Détails du rendez-vous</p>
                    <p style="margin: 5px 0; color: #333;"><strong>Date et heure :</strong> ${appointmentDate}</p>
                    <p style="margin: 5px 0; color: #333;"><strong>Durée :</strong> 45 minutes</p>
                    <p style="margin: 5px 0; color: #333;"><strong>Montant payé :</strong> ${(Number(payment.amount) / 100).toFixed(2)}€ TTC</p>
                  </div>
                  
                  <p style="font-size: 16px; color: #333; line-height: 1.6;">Vous recevrez le lien de réunion Teams 24 heures avant le rendez-vous.</p>
                  <p style="font-size: 16px; color: #333; line-height: 1.6;">Des questions ? N'hésitez pas à nous contacter au +33 7 49 02 83 41.</p>
                  <p style="font-size: 16px; color: #333; margin-top: 30px;">À bientôt !<br><strong>Samantha PIERRE-LEANDRE</strong><br>High Level Business</p>
                </div>
              </div>
            `;

            try {
              await sendConfirmationEmail(
                payment.email,
                '✅ Confirmation de rendez-vous - High Level Business',
                appointmentConfirmationHtml
              );
              console.log('✅ Email de confirmation envoyé à:', payment.email);
            } catch (emailError) {
              console.error('❌ Erreur envoi email confirmation:', emailError);
            }
          }
        }

        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('⏱️ Session expirée:', session.id);

        // Mettre à jour le statut du paiement
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.sessionId, session.id));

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
        const [payment] = await db
          .select()
          .from(stripePayments)
          .where(eq(stripePayments.paymentIntentId, charge.payment_intent as string));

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
