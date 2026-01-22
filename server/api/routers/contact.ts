import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../../_core/trpc';
import { TRPCError } from '@trpc/server';
import { sendConfirmationEmail } from '../../email';
import { prospects, actionHistory } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

const contactFormSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  subject: z.string().min(1, 'Le sujet est requis'),
  message: z.string().min(1, 'Le message est requis'),
});

export const contactRouter = router({
  sendMessage: publicProcedure.input(contactFormSchema).mutation(async ({ input, ctx }) => {
    console.log('\n🎯 [CONTACT] Nouveau message de contact');
    console.log(`   Nom: ${input.name}`);
    console.log(`   Email: ${input.email}`);
    console.log(`   Sujet: ${input.subject}`);

    // Create or update prospect
    try {
      const db = ctx.db;
      const existingProspect = await db.query.prospects.findFirst({
        where: eq(prospects.email, input.email),
      });

      let prospectId: number;

      if (existingProspect) {
        prospectId = existingProspect.id;
        // Update existing prospect
        await db
          .update(prospects)
          .set({ updatedAt: new Date() })
          .where(eq(prospects.id, existingProspect.id));
      } else {
        // Create new prospect
        const [firstName, ...lastNameParts] = input.name.split(' ');
        const lastName = lastNameParts.join(' ') || '';

        const result = await db.insert(prospects).values({
          email: input.email,
          firstName,
          lastName,
          phone: input.phone,
          source: 'contact',
          status: 'prospect',
        });
        prospectId = result[0] as unknown as number;
      }

      // Log action
      await db.insert(actionHistory).values({
        prospectId,
        actionType: 'contact_message',
        details: JSON.stringify({
          subject: input.subject,
          message: input.message,
        }),
      });

      console.log(`✅ [CONTACT] Prospect créé/mis à jour: ${prospectId}`);
    } catch (dbError) {
      console.error('⚠️ [CONTACT] Erreur lors de la création du prospect:');
      console.error(dbError);
      // Continue anyway, don't fail the contact submission
    }

    // Construire le contenu HTML du message
    const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nouveau message de contact</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f5f5f5; padding: 20px; }
    .email-container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: #0055A5; color: white; padding: 30px; text-align: center; }
    .header h1 { font-size: 24px; font-weight: 700; margin: 0; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; color: #333; }
    .content p { margin-bottom: 16px; }
    .info-box { background: #f0f9ff; border-left: 4px solid #00D4B5; padding: 24px; margin: 24px 0; border-radius: 0 8px 8px 0; }
    .info-box p { margin: 8px 0; }
    .footer { background: #0055A5; color: white; padding: 20px 30px; text-align: center; font-size: 12px; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <h1>Nouveau message de contact</h1>
    </div>
    <div class="content">
      <p>Vous avez recu un nouveau message de contact :</p>
      <div class="info-box">
        <p><strong>Nom :</strong> ${input.name}</p>
        <p><strong>Email :</strong> ${input.email}</p>
        ${input.phone ? `<p><strong>Telephone :</strong> ${input.phone}</p>` : ''}
        <p><strong>Sujet :</strong> ${input.subject}</p>
      </div>
      <p><strong>Message :</strong></p>
      <p>${input.message.replace(/\n/g, '<br>')}</p>
    </div>
    <div class="footer">
      <p>© 2024 High Level Business. Tous droits réservés.</p>
    </div>
  </div>
</body>
</html>`;

    // Envoyer l'email au contact (BLOQUANT avec await)
    try {
      console.log('📧 [CONTACT] Envoi de l\'email...');
      await sendConfirmationEmail(
        input.email,
        `Confirmation de votre message de contact`,
        htmlContent
      );
      console.log(`✅ [CONTACT] Email envoyé avec succès`);
    } catch (emailError) {
      console.error(`❌ [CONTACT] Erreur lors de l'envoi de l'email:`);
      console.error(`   Message: ${emailError instanceof Error ? emailError.message : String(emailError)}`);
      console.error(`   Stack: ${emailError instanceof Error ? emailError.stack : 'N/A'}`);
      // On relance l'erreur pour que le client la voie
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: "Erreur lors de l'envoi du message",
        cause: emailError instanceof Error ? emailError : undefined,
      });
    }

    console.log('✅ [CONTACT] Reponse retournée au client\n');
    return { success: true, message: 'Votre message a ete envoye avec succes' };
  }),

  // List all contact messages (for admin prospects page)
  listMessages: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      return await ctx.db.query.actionHistory.findMany({
        where: (ah, { eq }) => eq(ah.actionType, 'contact'),
        orderBy: (ah, { desc }) => [desc(ah.createdAt)],
      });
    }),
});
