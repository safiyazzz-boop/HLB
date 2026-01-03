import type { NextApiRequest, NextApiResponse } from 'next';
import { buffer } from 'micro';
import Stripe from 'stripe';
import { db } from '@/server/db';
import { masterclassRegistrations, masterclasses } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { notifyOwner } from '@/server/_core/notification';
import nodemailer from 'nodemailer';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE!, { apiVersion: '2023-10-16' });
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// Créer le transporter email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_PORT === '465',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const config = { api: { bodyParser: false } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    try {
      const buf = await buffer(req);
      const sig = req.headers['stripe-signature'] as string;

      let event;
      try {
        event = stripe.webhooks.constructEvent(buf, sig, webhookSecret);
      } catch (err: any) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).json({ error: 'Webhook Error' });
      }

      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata!;

        // Enregistrement inscription
        const registration = await db.insert(masterclassRegistrations).values({
          masterclassId: Number(metadata.masterclassId),
          firstName: metadata.firstName,
          lastName: metadata.lastName,
          phone: metadata.phone || undefined,
          email: session.customer_email!,
          companyType: metadata.companyType,
          stripePaymentId: session.id,
        });

        // Récupérer les infos de la masterclass
        const masterclass = await db
          .select()
          .from(masterclasses)
          .where(eq(masterclasses.id, Number(metadata.masterclassId)))
          .limit(1);

        // Décrémenter les places disponibles
        if (masterclass[0]) {
          await db
            .update(masterclasses)
            .set({ placesAvailable: Math.max(0, masterclass[0].placesAvailable! - 1) })
            .where(eq(masterclasses.id, Number(metadata.masterclassId)));
        }

        // Notification admin
        await notifyOwner({
          title: `Nouvelle inscription Masterclass - ${metadata.firstName} ${metadata.lastName}`,
          content: `Inscription confirmée pour la masterclass: "${masterclass[0]?.title}"\n\nEmail: ${session.customer_email}\nTéléphone: ${metadata.phone || 'Non fourni'}\nType de société: ${metadata.companyType}`,
        });

        // Email confirmation client
        const clientMail = {
          from: process.env.EMAIL_FROM,
          to: session.customer_email,
          cc: process.env.SAMANTHA_EMAIL,
          subject: 'Votre Masterclass est confirmée !',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #1e4b80;">Votre inscription est confirmée !</h2>
              <p>Bonjour ${metadata.firstName},</p>
              <p>Merci pour votre paiement. Votre place pour la masterclass est confirmée !</p>
              <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1e4b80; margin-top: 0;">${masterclass[0]?.title}</h3>
                <p><strong>Date:</strong> ${new Date(masterclass[0]?.date!).toLocaleDateString('fr-FR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</p>
                <p><strong>Montant payé:</strong> 53,17€ TTC</p>
              </div>
              <p>Vous recevrez le lien de connexion à la visioconférence 24h avant le début de la masterclass.</p>
              <p>N'hésitez pas à me contacter si vous avez des questions.</p>
              <p>À bientôt,<br><strong>Samantha</strong></p>
            </div>
          `,
        };

        await transporter.sendMail(clientMail);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    res.setHeader('Allow', 'POST');
    res.status(405).end('Method Not Allowed');
  }
}
