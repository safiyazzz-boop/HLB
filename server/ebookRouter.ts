import { router, publicProcedure, protectedProcedure } from './_core/trpc';
import { z } from 'zod';
import { getDb } from './db';
import { clients, clientActions, ebooks, ebookViews, masterclasses } from '../drizzle/schema';
import { eq, desc } from 'drizzle-orm';
import nodemailer from 'nodemailer';
import { ENV } from './_core/env';

// Schemas
const newsletterSchema = z.object({
  email: z.string().email('Email invalide'),
});

const ebookDownloadSchema = z.object({
  email: z.string().email('Email invalide'),
  ebookId: z.number(),
});

const masterclassRegistrationSchema = z.object({
  email: z.string().email('Email invalide'),
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  phone: z.string().optional(),
  masterclassId: z.number(),
});

const contactSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  message: z.string().min(1, 'Message requis'),
});

// Helper pour envoyer les emails
async function sendEmail(to: string, subject: string, html: string) {
  const transporter = nodemailer.createTransport({
    host: 'mail.highlevel.business',
    port: 587,
    secure: false,
    auth: {
      user: ENV.emailUser || 'direction@highlevel.business',
      pass: ENV.emailPass,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  await transporter.sendMail({
    from: ENV.emailUser || 'direction@highlevel.business',
    to,
    subject,
    html,
  });
}

// Helper pour obtenir ou créer un client
async function getOrCreateClient(db: any, email: string, firstName?: string, lastName?: string) {
  const clientList = await db
    .select()
    .from(clients)
    .where(eq(clients.email, email))
    .limit(1);
  let client = clientList[0];

  if (!client) {
    const insertedList = await db
      .insert(clients)
      .values({
        email,
        first_name: firstName || null,
        last_name: lastName || null,
      });
    const newClientList = await db
      .select()
      .from(clients)
      .where(eq(clients.email, email))
      .limit(1);
    client = newClientList[0];
  }

  return client;
}

export const ebookRouter = router({
  // Newsletter subscription
  newsletterSubscribe: publicProcedure
    .input(newsletterSchema)
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const client = await getOrCreateClient(db, input.email);

      await db.insert(clientActions).values({
        client_id: client.id,
        action_type: 'newsletter',
        action_data: JSON.stringify({}),
      });

      // Send confirmation email
      await sendEmail(
        input.email,
        'Bienvenue à HighLevel Business',
        `<p>Merci de vous être inscrit à notre newsletter !</p><p>Vous recevrez nos conseils exclusifs sur l'optimisation fiscale et le financement d'entreprise.</p>`
      );

      return { success: true };
    }),

  // Ebook download
  ebookDownload: publicProcedure
    .input(ebookDownloadSchema)
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const client = await getOrCreateClient(db, input.email);
      const ebookList = await db
        .select()
        .from(ebooks)
        .where(eq(ebooks.id, input.ebookId))
        .limit(1);
      const ebook = ebookList[0];

      if (!ebook) throw new Error('Ebook not found');

      await db.insert(clientActions).values({
        client_id: client.id,
        action_type: 'ebook_download',
        action_data: JSON.stringify({ ebook_id: input.ebookId }),
      });

      // Generate download link (simple token-based)
      const downloadLink = `https://highlevel.business/downloads/${ebook.filename}`;

      // Send ebook email
      const emailHtml = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Votre eBook gratuit - HighLevel Business</title>
          <style>
            body { margin:0; padding:0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8f8f7; color: #34322d; line-height: 1.6; }
            .container { max-width: 620px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.1); }
            .header { background: #8DC63F; color: white; padding: 50px 30px; text-align: center; }
            .header h1 { margin: 0; font-size: 32px; font-weight: 700; }
            .content { padding: 40px 30px; font-size: 16px; }
            .btn { display: inline-block; background: #2A72DE; color: white; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: 600; margin: 30px 0; font-size: 18px; }
            .btn:hover { background: #1e5bb8; }
            .info-box { background: #e8f5e8; border-left: 4px solid #8DC63F; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0; }
            .footer { background: #2A72DE; color: white; text-align: center; padding: 40px 20px; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Votre eBook gratuit est prêt !</h1>
            </div>
           
            <div class="content">
              <p>Bonjour,</p>
              <p>Merci d'avoir téléchargé l'eBook gratuit HighLevel Business.</p>
             
              <div class="info-box">
                <strong>Titre :</strong> ${ebook.title}<br>
                <strong>Prix :</strong> OFFERT
              </div>
             
              <p style="text-align: center;">
                <a href="${downloadLink}" class="btn">Télécharger l'eBook</a>
              </p>
             
              <p>Le lien est valide 30 jours. Profitez-en pour découvrir les différences clés entre les statuts !</p>
              
              <p style="margin-top: 40px;">Prêt.e à passer à l'étape suivante ?</p>
              <p style="text-align: center;">
                <a href="https://highlevel.business" style="color: #2A72DE; font-weight: 600;">Découvrir HighLevel Business →</a>
              </p>
            </div>
           
            <div class="footer">
              <p style="margin: 0 0 15px; font-size: 16px; font-weight: 600;">
                HighLevel Business
              </p>
              <p style="margin: 10px 0; opacity: 0.9;">
                samantha@highlevel.business | +33 7 49 02 83 41
              </p>
              <p style="margin: 20px 0 0; opacity: 0.9;">
                © 2026 HighLevel Business • Tous droits réservés
              </p>
            </div>
          </div>
          
          <!-- Pixel de tracking lecture -->
          <img src="https://highlevel.business/api/track-ebook?client_id=${client.id}&ebook_id=${input.ebookId}&page=1" width="1" height="1" style="display:none" />
        </body>
        </html>
      `;

      await sendEmail(input.email, `Votre eBook gratuit : ${ebook.title}`, emailHtml);

      return { success: true, downloadLink };
    }),

  // Masterclass registration
  masterclassRegister: publicProcedure
    .input(masterclassRegistrationSchema)
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const client = await getOrCreateClient(db, input.email, input.firstName, input.lastName);
      const masterclassList = await db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, input.masterclassId))
        .limit(1);
      const masterclass = masterclassList[0];

      if (!masterclass) throw new Error('Masterclass not found');

      await db.insert(clientActions).values({
        client_id: client.id,
        action_type: 'masterclass_registration',
        action_data: JSON.stringify({ masterclass_id: input.masterclassId }),
      });

      // Send confirmation email
      const emailHtml = `
        <p>Merci de vous être inscrit à la masterclass :</p>
        <p><strong>${masterclass.title}</strong></p>
        <p>Date : ${masterclass.date_time}</p>
        <p>Prix : ${masterclass.price_ht}€ HT</p>
        <p>Le lien Zoom vous sera envoyé avant la session.</p>
      `;

      await sendEmail(input.email, `Inscription confirmée : ${masterclass.title}`, emailHtml);

      return { success: true };
    }),

  // Contact form
  sendContact: publicProcedure
    .input(contactSchema)
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const client = await getOrCreateClient(db, input.email, input.name);

      await db.insert(clientActions).values({
        client_id: client.id,
        action_type: 'rdv_request',
        action_data: JSON.stringify({ subject: input.message }),
      });

      // Send to admin
      const adminEmailHtml = `
        <p><strong>Nouveau message de contact</strong></p>
        <p><strong>Nom :</strong> ${input.name}</p>
        <p><strong>Email :</strong> ${input.email}</p>
        <p><strong>Téléphone :</strong> ${input.phone || 'Non fourni'}</p>
        <p><strong>Message :</strong></p>
        <p>${input.message.replace(/\n/g, '<br>')}</p>
      `;

      await sendEmail(
        'direction@highlevel.business',
        'Nouveau message de contact',
        adminEmailHtml
      );

      // Send confirmation to user
      const userEmailHtml = `
        <p>Merci pour votre message !</p>
        <p>Nous vous répondrons dans les plus brefs délais.</p>
      `;

      await sendEmail(input.email, 'Message reçu', userEmailHtml);

      return { success: true };
    }),

  // Get all ebooks (public)
  getAllEbooks: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    return await db
      .select()
      .from(ebooks)
      .where(eq(ebooks.visible, 1))
      .orderBy(desc(ebooks.created_at));
  }),

  // Get all masterclasses (public)
  getAllMasterclasses: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    return await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.visible, 1))
      .orderBy(masterclasses.date_time);
  }),

  // Admin: Get all clients
  getClients: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== 'admin') throw new Error('Unauthorized');
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    return await db
      .select()
      .from(clients)
      .orderBy(desc(clients.created_at));
  }),

  // Admin: Get client details with actions
  getClientDetails: protectedProcedure
    .input(z.object({ clientId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user?.role !== 'admin') throw new Error('Unauthorized');
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const clientList = await db
        .select()
        .from(clients)
        .where(eq(clients.id, input.clientId))
        .limit(1);
      const client = clientList[0];

      const actions = await db
        .select()
        .from(clientActions)
        .where(eq(clientActions.client_id, input.clientId))
        .orderBy(desc(clientActions.created_at));

      return { client, actions };
    }),

  // Admin: Create masterclass
  createMasterclass: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      note: z.string().optional(),
      price_ht: z.string().default('49.00'),
      date_time: z.string(),
      visible: z.number().default(1),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== 'admin') throw new Error('Unauthorized');
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const { date_time, ...data } = input;
      return await db
        .insert(masterclasses)
        .values({
          ...data,
          date_time: new Date(date_time),
        });
    }),

  // Admin: Update masterclass
  updateMasterclass: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      note: z.string().optional(),
      price_ht: z.string().optional(),
      date_time: z.string().optional(),
      visible: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== 'admin') throw new Error('Unauthorized');
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const { id, date_time, ...data } = input;
      const updateData: any = data;
      if (date_time) {
        updateData.date_time = new Date(date_time);
      }
      return await db
        .update(masterclasses)
        .set(updateData)
        .where(eq(masterclasses.id, id));
    }),

  // Admin: Get ebook views stats
  getEbookStats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== 'admin') throw new Error('Unauthorized');
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    return await db
      .select()
      .from(ebookViews)
      .orderBy(desc(ebookViews.viewed_at));
  }),
});
