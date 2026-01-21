import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { getDb } from '../../db';
import {
  masterclassRegistrations,
  masterclassSessions,
} from '../../../drizzle/schema';
import { and, eq, gte, asc } from 'drizzle-orm';
import { notifyOwner } from '../../_core/notification';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export async function handleStripeWebhook(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      req.headers['stripe-signature']!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata;

      if (!metadata?.masterclassId) {
        return res.json({ received: true });
      }

      const db = await getDb();

      let sessionId: number | null = metadata.sessionId
        ? Number(metadata.sessionId)
        : null;

      // 🔁 FALLBACK : prochaine session active
      if (!sessionId) {
        const nextSession = await db.query.masterclassSessions.findFirst({
          where: and(
            eq(masterclassSessions.masterclassId, Number(metadata.masterclassId)),
            eq(masterclassSessions.isActive, 1),
            gte(masterclassSessions.startAtUtc, new Date())
          ),
          orderBy: asc(masterclassSessions.startAtUtc),
        });

        if (!nextSession) {
          await notifyOwner({
            title: '❌ Inscription Stripe refusée',
            content: `Paiement reçu mais aucune session future active pour la masterclass ${metadata.masterclassId}`,
          });

          return res.json({ received: true });
        }

        sessionId = nextSession.id;
      }

      await db.insert(masterclassRegistrations).values({
        masterclassId: Number(metadata.masterclassId),
        sessionId,
        firstName: metadata.firstName ?? '',
        lastName: metadata.lastName ?? '',
        email: metadata.email ?? session.customer_email ?? '',
        status: 'confirmed',
        createdAt: new Date(),
      });

      await notifyOwner({
        title: 'Nouvelle inscription Masterclass',
        content: `${metadata.firstName ?? ''} ${metadata.lastName ?? ''} inscrit(e) via Stripe`,
      });
    }

    res.json({ received: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Webhook error' });
  }
}
