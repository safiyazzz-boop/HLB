import Stripe from 'stripe';
import { getDb } from '../../db';
import {
  masterclassRegistrations,
  masterclassSessions,
  masterclasses,
} from '../../../drizzle/schema';
import { and, eq, gte, asc, sql } from 'drizzle-orm';
import { notifyOwner } from '../../_core/notification';
import { getStripe } from '../../services/stripe';
import nodemailer from 'nodemailer';
import { getMasterclassConfirmationEmail } from '../emails/masterclassConfirmation';
import { getMasterclassThankyouEmail } from '../emails/masterclassThankyou';

export async function handleStripeWebhook(
  req: any,
  res: any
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

      if (!metadata?.masterclassId) {
        return res.json({ received: true });
      }

      const db = await getDb();
      const masterclassId = Number(metadata.masterclassId);
      const sessionId = Number(metadata.sessionId || 0);

      // Vérifier que la session existe et est active
      if (sessionId > 0) {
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
          // Capacité: ne pas sur-booker
          const [{ count }] = await db
            .select({ count: sql<number>`count(*)` })
            .from(masterclassRegistrations)
            .where(eq(masterclassRegistrations.sessionId, sessionId));

          const used = Number(count ?? 0);
          const cap = Number((sess as any).capacity ?? 0);

          if (cap > 0 && used >= cap) {
            await notifyOwner({
              title: '⚠️ Webhook Stripe: session complète',
              content: `Paiement reçu mais la session ${sessionId} est complète (capacity=${cap}). Aucun enregistrement créé.`,
            });
            return res.json({ received: true });
          }

          // Créer l'inscription
          const registrationResult = await db.insert(masterclassRegistrations).values({
            masterclassId: masterclassId,
            sessionId: sessionId,
            firstName: metadata.firstName || '',
            lastName: metadata.lastName || '',
            email: metadata.email || session.customer_email || '',
            stripeCheckoutSessionId: session.id,
            status: 'confirmed',
          });

          // Récupérer les détails de la masterclass
          const [masterclass] = await db
            .select()
            .from(masterclasses)
            .where(eq(masterclasses.id, masterclassId))
            .limit(1);

          // Envoyer email de confirmation
          if (masterclass && metadata.email) {
            try {
              const transporter = nodemailer.createTransport({
                host: process.env.EMAIL_HOST,
                port: parseInt(process.env.EMAIL_PORT || '587'),
                secure: process.env.EMAIL_PORT === '465',
                auth: {
                  user: process.env.EMAIL_USER,
                  pass: process.env.EMAIL_PASS,
                },
              });

              const formattedDate = new Intl.DateTimeFormat('fr-FR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }).format(sess.startAtUtc);

              const confirmationHtml = getMasterclassConfirmationEmail({
                firstName: metadata.firstName || 'Participant',
                masterclassTitle: masterclass.title || 'Masterclass',
                startDate: formattedDate,
                teamsLink: (sess as any).meetingUrl || '#',
              });

              await transporter.sendMail({
                from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
                to: metadata.email,
                subject: `✅ Confirmation d'inscription - ${masterclass.title}`,
                html: confirmationHtml,
              });
            } catch (emailError) {
              console.error('Erreur envoi email confirmation:', emailError);
            }
          }

          await notifyOwner({
            title: '✅ Nouvelle inscription Masterclass',
            content: `${metadata.firstName} ${metadata.lastName} inscrit(e) à la session ${sessionId}`,
          });
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook error' });
  }
}
