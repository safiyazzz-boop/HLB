import { Request, Response } from 'express';
import Stripe from 'stripe';
import { getDb } from '../../db';
import { stripePayments, masterclassRegistrations, appointments, masterclasses } from '../../../drizzle/schema';
import { eq, and } from 'drizzle-orm';
import { notifyOwner } from '../../_core/notification';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '');
const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;
  if (!sig || !WEBHOOK_SECRET) return res.status(400).json({ error: 'Signature manquante' });

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, WEBHOOK_SECRET);
  } catch (err: any) {
    return res.status(400).json({ error: 'Signature invalide' });
  }

  try {
    const db = await getDb();
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== 'paid') return res.json({ received: true });

      let [payment] = await db.select().from(stripePayments).where(eq(stripePayments.sessionId, session.id));


      if (!payment) {
        const customerEmail = session.customer_details?.email || session.customer_email || '';
        const customerName = session.customer_details?.name || '';
        const [firstName, ...lastNameParts] = customerName.split(' ');
        const lastName = lastNameParts.join(' ') || '';
        
        let masterclassId = 1;
        if (session.metadata?.masterclassId) masterclassId = parseInt(session.metadata.masterclassId);

        const [newPayment] = await db.insert(stripePayments).values({
          sessionId: session.id,
          email: customerEmail,
          amount: (session.amount_total || 0).toString(),
          currency: 'EUR',
          status: 'completed',
          metadata: JSON.stringify({
            type: 'masterclass',
            masterclassId,
            firstName,
            lastName,
            source: 'stripe_payment_link'
          }),
        }).$returningId();


        
        const [p] = await db.select().from(stripePayments).where(eq(stripePayments.id, newPayment.id));
        payment = p;
      }

      const metadata = JSON.parse(payment.metadata || '{}');
      if (metadata.type === 'masterclass') {
        const [existing] = await db.select().from(masterclassRegistrations).where(and(
          eq(masterclassRegistrations.email, payment.email),
          eq(masterclassRegistrations.masterclassId, metadata.masterclassId)
        ));

        if (!existing) {
          await db.insert(masterclassRegistrations).values({
            masterclassId: metadata.masterclassId,
            firstName: metadata.firstName,
            lastName: metadata.lastName,
            email: payment.email,
            status: 'confirmed',
          });

          
          await notifyOwner({
            title: 'Nouvelle inscription (Stripe Link)',
            content: `${metadata.firstName} ${metadata.lastName} s'est inscrit via Stripe. À vous d'envoyer l'email !`,
          });
        }
      }
    }
    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ error: 'Erreur' });
  }
}
