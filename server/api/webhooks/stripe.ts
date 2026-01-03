import { Request, Response } from 'express';
import Stripe from 'stripe';
import { getDb } from '../../db-client';
import { stripePayments, masterclassRegistrations, appointments } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';
import { notifyOwner } from '../../_core/notification';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '', {
  apiVersion: '2024-12-15.acacia',
});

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
    const db = getDb();

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('✅ Paiement complété:', session.id);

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
                stripeSessionId: session.id,
                stripePaymentStatus: 'completed',
              })
              .$returningId();

            console.log('✅ Inscription masterclass créée:', registration.id);

            // Notifier le propriétaire
            await notifyOwner({
              title: 'Nouvelle inscription masterclass',
              content: `${metadata.firstName} ${metadata.lastName} (${payment.email}) s'est inscrit à la masterclass #${metadata.masterclassId}. Montant: ${payment.amount}€`,
            });

            // TODO: Envoyer email de confirmation au client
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

            // TODO: Envoyer email de confirmation au client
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
