import Stripe from 'stripe';
import { Router } from 'express';
import sgMail from '@sendgrid/mail';
import { scheduleReminder } from '../reminderService';
import { scheduleFeedbackReminder } from '../feedbackReminderService';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '', {
  apiVersion: '2025-11-17.clover' as any,
});

// Initialiser SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export const stripeRouter = Router();

interface CheckoutSessionRequest {
  masterclassId: string;
  masterclassTitle: string;
  price: number;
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
            unit_amount: price,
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
      
      const {
        masterclassId,
        masterclassTitle,
        customerName,
      } = session.metadata || {};

      const teamsLink = generateTeamsLink(masterclassId);

      // Envoyer l'email avec le lien Teams via SendGrid
      if (process.env.SENDGRID_API_KEY && session.customer_email) {
        try {
          await sgMail.send({
            to: session.customer_email,
            from: 'noreply@highlevel.business',
            subject: `Confirmation d'inscription - ${masterclassTitle}`,
            html: generateConfirmationEmail({
              customerName: customerName || 'Participant',
              masterclassTitle: masterclassTitle || '',
              teamsLink: teamsLink,
              customerEmail: session.customer_email,
            }),
          });

          console.log(`✓ Email de confirmation envoyé à ${session.customer_email}`);

          // Planifier le rappel 24h avant la masterclass
          const masterclassDate = new Date();
          masterclassDate.setDate(masterclassDate.getDate() + 1);
          
          const reminderTime = new Date(masterclassDate);
          reminderTime.setHours(10, 0, 0, 0);
          
          const scheduledFor = new Date(reminderTime.getTime() - 24 * 60 * 60 * 1000);
          
          scheduleReminder({
            type: 'masterclass',
            email: session.customer_email,
            firstName: customerName?.split(' ')[0] || 'Participant',
            eventTitle: masterclassTitle || '',
            eventDate: masterclassDate.toLocaleDateString('fr-FR'),
            eventTime: '10h00',
            eventLink: teamsLink,
            scheduledFor: scheduledFor,
          });
          
          // Planifier l'email de feedback 24h apres la masterclass
          await scheduleFeedbackReminder({
            email: session.customer_email,
            firstName: customerName?.split(' ')[0] || 'Participant',
            masterclassId: parseInt(masterclassId) || 1,
            masterclassTitle: masterclassTitle || '',
            masterclassDate: masterclassDate.toISOString().split('T')[0],
            masterclassTime: '10:00',
          });
          
          console.log(`✓ Rappel planifié pour ${session.customer_email}`);
          console.log(`✓ Email de feedback planifié pour ${session.customer_email}`);
        } catch (emailError) {
          console.error('Erreur lors de l\'envoi de l\'email ou la planification du rappel:', emailError);
        }
      }

      console.log(`✓ Paiement réussi pour ${customerName} - Masterclass ${masterclassId}`);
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

// Fonction pour générer l'email HTML de confirmation
function generateConfirmationEmail(data: {
  customerName: string;
  masterclassTitle: string;
  teamsLink: string;
  customerEmail: string;
}): string {
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Confirmation d'inscription</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #004c85 0%, #0087b2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
        .section { margin: 20px 0; }
        .section h2 { color: #004c85; font-size: 18px; margin-top: 0; }
        .info-box { background: white; border-left: 4px solid #00c4ea; padding: 15px; margin: 15px 0; border-radius: 4px; }
        .button { display: inline-block; background: #004c85; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: bold; }
        .button:hover { background: #003d6b; }
        .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✓ Paiement Confirmé</h1>
          <p>Votre inscription à la masterclass est validée</p>
        </div>
        
        <div class="content">
          <p>Bonjour <strong>${data.customerName}</strong>,</p>
          
          <p>Merci pour votre inscription à la masterclass <strong>${data.masterclassTitle}</strong>. Votre paiement a été traité avec succès.</p>
          
          <div class="section">
            <h2>📅 Accès à la Masterclass</h2>
            <div class="info-box">
              <p>Cliquez sur le bouton ci-dessous pour rejoindre la masterclass en visio (Teams) :</p>
              <a href="${data.teamsLink}" class="button">Rejoindre la Masterclass</a>
              <p style="margin-top: 15px; font-size: 12px; color: #666;">
                Ou copiez ce lien : <br/>
                <code style="background: #f0f0f0; padding: 5px; border-radius: 3px; word-break: break-all;">${data.teamsLink}</code>
              </p>
            </div>
          </div>
          
          <div class="section">
            <h2>📝 Informations Importantes</h2>
            <ul style="color: #666;">
              <li>Assurez-vous d'avoir Microsoft Teams installé ou utilisez la version web</li>
              <li>Connectez-vous 5 minutes avant l'heure de début (10h00)</li>
              <li>Préparez vos questions - c'est une session interactive !</li>
              <li>Vous recevrez un email de rappel 24h avant la masterclass</li>
            </ul>
          </div>
          
          <div class="section">
            <h2>❓ Besoin d'aide ?</h2>
            <p>Si vous avez des questions ou des problèmes d'accès, contactez-nous :</p>
            <p>
              📧 <a href="mailto:noreply@highlevel.business">noreply@highlevel.business</a><br/>
              📱 <a href="https://wa.me/33749028341">WhatsApp: +33 7 49 02 83 41</a>
            </p>
          </div>
          
          <div class="footer">
            <p>© 2025 High Level Business. Tous droits réservés.</p>
            <p>Email: ${data.customerEmail}</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
