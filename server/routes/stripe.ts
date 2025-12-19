import Stripe from 'stripe';
import { Router } from 'express';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '', {
  apiVersion: '2025-11-17.clover' as any,
});

export const stripeRouter = Router();

interface CheckoutSessionRequest {
  masterclassId: string;
  masterclassTitle: string;
  price: number; // en centimes
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  customerCompany: string;
  customerType: string;
}

// Créer une session de paiement Stripe
stripeRouter.post('/create-checkout-session', async (req, res) => {
  try {
    const {
      masterclassId,
      masterclassTitle,
      price,
      customerEmail,
      customerName,
      customerPhone,
      customerCompany,
      customerType,
    } = req.body as CheckoutSessionRequest;

    // Créer la session Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Masterclass: ${masterclassTitle}`,
              description: `Inscription à la masterclass: ${masterclassTitle}`,
            },
            unit_amount: price, // en centimes
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.VITE_FRONTEND_URL || 'http://localhost:3000'}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.VITE_FRONTEND_URL || 'http://localhost:3000'}/masterclass-cancel`,
      customer_email: customerEmail,
      metadata: {
        masterclassId,
        masterclassTitle,
        customerName,
        customerPhone,
        customerCompany,
        customerType,
      },
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Erreur Stripe:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la session de paiement' });
  }
});

// Webhook Stripe pour gérer les paiements réussis
stripeRouter.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      webhookSecret
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      
      // Récupérer les métadonnées
      const {
        masterclassId,
        masterclassTitle,
        customerName,
        customerPhone,
        customerCompany,
        customerType,
      } = session.metadata || {};

      // Générer le lien Teams
      const teamsLink = generateTeamsLink(masterclassId);

      // TODO: Envoyer l'email avec le lien Teams via SendGrid
      console.log('Paiement réussi pour:', {
        customerName,
        email: session.customer_email,
        masterclassTitle,
        teamsLink,
      });
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Erreur webhook:', error);
    res.status(400).json({ error: 'Erreur lors du traitement du webhook' });
  }
});

// Fonction pour générer le lien Teams
function generateTeamsLink(masterclassId: string): string {
  const teamsLinks: Record<string, string> = {
    '1': process.env.TEAMS_LINK_MASTERCLASS_1 || 'https://teams.microsoft.com/l/meetup-join/...',
    '2': process.env.TEAMS_LINK_MASTERCLASS_2 || 'https://teams.microsoft.com/l/meetup-join/...',
    '3': process.env.TEAMS_LINK_MASTERCLASS_3 || 'https://teams.microsoft.com/l/meetup-join/...',
  };

  return teamsLinks[masterclassId] || teamsLinks['1'];
}
