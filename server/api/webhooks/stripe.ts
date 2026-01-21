import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { getDb } from '../../db';
import {
  masterclassRegistrations,
  masterclassSessions,
} from '../../../drizzle/schema';
import { and, eq, gte } from 'drizzle-orm';
import { notifyOwner } from '../../_core/notification';

function getStripe() {
  return new Stripe(process.env.STRIPE_CLE_SECRETE!, {
    apiVersion: '2023-10-16',
  });
}

export async function handleStripeWebhook(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const stripe = getStripe();
    const event = stripe.webhooks.constructEvent(
      req.body,
      req.headers['stripe-signature']!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata;

      // Vérifier que c'est un paiement masterclass avec sessionId
      if (!metadata?.masterclassId || !metadata?.sessionId || metadata.type !== 'masterclass') {
        return res.json({ received: true });
      }

      const db = await getDb();
      const masterclassId = Number(metadata.masterclassId);
      const sessionId = Number(metadata.sessionId);

      // Sécurité: vérifier que la session existe, est active et appartient à la masterclass
      const [sess] = await db
        .select()
        .from(masterclassSessions)
        .where(
          and(
            eq(masterclassSessions.id, sessionId),
            eq(masterclassSessions.masterclassId, masterclassId),
            eq(masterclassSessions.isActive, 1),
            gte(masterclassSessions.startAtUtc, new Date())
          )
        )
        .limit(1);

      if (!sess) {
        await notifyOwner({
          title: '❌ Webhook Stripe: Session invalide',
          content: `Paiement reçu mais session ${sessionId} invalide pour masterclass ${masterclassId}`,
        });

        return res.json({ received: true });
      }

      // Vérifier l'unicité email + session (idempotent)
      const [existing] = await db
        .select()
        .from(masterclassRegistrations)
        .where(
          and(
            eq(masterclassRegistrations.email, metadata.email!),
            eq(masterclassRegistrations.sessionId, sessionId)
          )
        )
        .limit(1);

      if (!existing) {
        // Créer l'inscription
        await db.insert(masterclassRegistrations).values({
          masterclassId: masterclassId,
          sessionId: sessionId,
          firstName: metadata.firstName || '',
          lastName: metadata.lastName || '',
          email: metadata.email || session.customer_email || '',
          stripeCheckoutSessionId: session.id,
          status: 'confirmed',
        });

        // Décrémenter les places disponibles
        await db
          .update(masterclassSessions)
          .set({
            placesAvailable: Math.max(0, (sess.placesAvailable || 0) - 1),
          })
          .where(eq(masterclassSessions.id, sessionId));

        await notifyOwner({
          title: '✅ Nouvelle inscription Masterclass',
          content: `${metadata.firstName} ${metadata.lastName} inscrit(e) à la session ${sessionId}`,
        });
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook error' });
  }
}
