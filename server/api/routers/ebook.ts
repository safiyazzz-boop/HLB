import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../../_core/trpc';
import { ebookDownloads, ebookTokens } from '../../../drizzle/schema';
import { v4 as uuidv4 } from 'uuid';
import { sendConfirmationEmail } from '../../email';
import { eq } from 'drizzle-orm';

export const ebookRouter = router({
  // Request ebook with email (from modal on home page)
  requestEbook: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ ctx, input }) => {
      console.log('\n🎯 [EBOOK] Nouvelle demande d\'ebook');
      console.log(`   Email: ${input.email}`);
      
      const token = uuidv4();
      console.log(`   Token généré: ${token}`);

      try {
        console.log('📝 [EBOOK] Insertion en base de données...');
        await ctx.db.insert(ebookDownloads).values({
          email: input.email,
          token,
          source: 'direct',
        });
        console.log('✅ [EBOOK] Insertion en base réussie');
      } catch (dbError) {
        console.error('❌ [EBOOK] Erreur lors de l\'insertion en base:', dbError);
        throw dbError;
      }

      const downloadLink = `${process.env.VITE_APP_URL || process.env.FRONTEND_URL || 'https://highlevel.business'}/api/download-ebook?token=${token}`;
      console.log(`🔗 [EBOOK] Lien de téléchargement: ${downloadLink}`);

      const clientMailHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Votre ebook High Level Business</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f5f5f5; padding: 20px; }
    .email-container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: #1e4b80; color: white; padding: 30px; display: flex; align-items: center; justify-content: center; gap: 20px; }
    .header-logo { width: 60px; height: 60px; flex-shrink: 0; }
    .header-logo img { width: 100%; height: 100%; object-fit: contain; }
    .header h1 { font-size: 24px; font-weight: 700; margin: 0; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; color: #333; }
    .content p { margin-bottom: 16px; }
    .content em { font-style: italic; font-weight: 600; }
    .cta-button { display: inline-block; background: #53982b; color: white; padding: 14px 36px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 24px 0; text-align: center; }
    .content-center { text-align: center; }
    .footer { background: #1e4b80; color: white; padding: 40px 30px; text-align: center; }
    .footer-cta { margin-bottom: 30px; }
    .footer-cta p { margin: 0 0 20px; font-size: 18px; font-weight: 600; }
    .footer-logo { width: 200px; height: 60px; margin: 20px auto; }
    .footer-logo img { width: 100%; height: 100%; object-fit: contain; }
    .footer-sections { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin: 30px 0; padding: 30px 0; border-top: 1px solid rgba(255,255,255,0.2); border-bottom: 1px solid rgba(255,255,255,0.2); }
    .footer-section { display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .footer-section a { color: white; text-decoration: underline; font-size: 14px; margin-bottom: 12px; }
    .social-icons { display: flex; gap: 16px; justify-content: center; }
    .social-icons a { display: inline-flex; width: 36px; height: 36px; align-items: center; justify-content: center; background: transparent; border-radius: 0; margin: 0; }
    .social-icons svg { width: 24px; height: 24px; }
    .footer-bottom { text-align: center; padding-top: 20px; font-size: 12px; opacity: 0.9; }
    .footer-bottom p { margin: 8px 0; }
    .footer-bottom a { color: white; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="header-logo">
        <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/vUTJVTuOrVAuBzxg.png" alt="High Level Business" />
      </div>
      <h1>Votre ebook est prêt</h1>
    </div>
    <div class="content">
      <p>Bonjour,</p>
      <p>Merci pour votre intérêt. Votre ebook <em>D'entrepreneur individuel à EARL ou SASU ?</em> est disponible.</p>
      <p>Ce lien vous permet de retélécharger l'ebook à tout moment.</p>
      <p>N'hésitez pas à me contacter si vous avez des questions.</p>
      <div class="content-center">
        <a href="${downloadLink}" class="cta-button">Télécharger l'ebook</a>
      </div>
      <p>À bientôt,<br><strong>Samantha</strong></p>
    </div>
    <div class="footer">
      <div class="footer-cta">
        <p>Prêt.e à passer au niveau supérieur ?</p>
        <div class="footer-logo">
          <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/yklAgMgjdlSWifbK.png" alt="High Level Business" />
        </div>
      </div>
      <div class="footer-sections">
        <div class="footer-section">
          <a href="mailto:samantha@highlevel.business">Envoyer un message</a>
          <a href="https://calendly.com/samantha">Prendre rendez-vous</a>
        </div>
        <div class="footer-section">
          <div class="social-icons">
            <a href="https://www.instagram.com/highlevelbusinessfr" title="Instagram">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-3.259-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/samantha-pierre-leandre/" title="LinkedIn">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.004 1.418-.103.249-.129.597-.129.946v5.441h-3.554s.05-8.736 0-9.646h3.554v1.348c-.009.015-.021.029-.033.042h.033v-.042c.537-.827 1.585-2.001 3.86-2.001 2.814 0 4.922 1.84 4.922 5.792v4.509zM5.337 8.855c-1.144 0-1.915-.758-1.915-1.704 0-.951.77-1.704 1.956-1.704 1.187 0 1.915.75 1.948 1.704 0 .946-.76 1.704-1.989 1.704zm1.582 11.597H3.635V9.861h3.284v10.591zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
              </svg>
            </a>
          </div>
          <a href="tel:+33749028341" style="margin-top: 12px;">Tél. : +33 7 49 02 83 41</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p><a href="https://highlevel.business">www.highlevel.business</a></p>
        <p>© 2024 High Level Business. Tous droits réservés.</p>
      </div>
    </div>
  </div>
</body>
</html>`;

      try {
        console.log('📧 [EBOOK] Envoi de l\'email au client...');
        await sendConfirmationEmail(
          input.email,
          'Votre ebook High Level Business',
          clientMailHtml
        );
        console.log(`✅ [EBOOK] Email envoyé avec succès à ${input.email}`);
      } catch (emailError) {
        console.error(`❌ [EBOOK] Erreur lors de l\'envoi de l\'email au client:`);
        console.error(`   Message: ${emailError instanceof Error ? emailError.message : String(emailError)}`);
        // On continue même si l'email échoue
      }

      console.log('✅ [EBOOK] Réponse retournée au client\n');
      return { success: true, token };
    }),

  // Request ebook with source tracking (from /ebook page)
  requestEbookWithSource: publicProcedure
    .input(z.object({ 
      email: z.string().email(),
      source: z.string().optional().default('direct'), // 'instagram', 'whatsapp', etc.
    }))
    .mutation(async ({ ctx, input }) => {
      console.log('\n🎯 [EBOOK] Nouvelle demande d\'ebook avec source');
      console.log(`   Email: ${input.email}`);
      console.log(`   Source: ${input.source}`);
      
      const token = uuidv4();

      try {
        await ctx.db.insert(ebookDownloads).values({
          email: input.email,
          token,
          source: input.source,
        });
        console.log('✅ [EBOOK] Insertion en base réussie');
      } catch (dbError) {
        console.error('❌ [EBOOK] Erreur lors de l\'insertion en base:', dbError);
        throw dbError;
      }

      const downloadLink = `${process.env.VITE_APP_URL || process.env.FRONTEND_URL || 'https://highlevel.business'}/api/download-ebook?token=${token}`;

      const clientMailHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Votre ebook High Level Business</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f5f5f5; padding: 20px; }
    .email-container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: #1e4b80; color: white; padding: 30px; display: flex; align-items: center; justify-content: center; gap: 20px; }
    .header-logo { width: 60px; height: 60px; flex-shrink: 0; }
    .header-logo img { width: 100%; height: 100%; object-fit: contain; }
    .header h1 { font-size: 24px; font-weight: 700; margin: 0; }
    .content { padding: 40px 30px; font-size: 16px; line-height: 1.6; color: #333; }
    .content p { margin-bottom: 16px; }
    .content em { font-style: italic; font-weight: 600; }
    .cta-button { display: inline-block; background: #53982b; color: white; padding: 14px 36px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 24px 0; text-align: center; }
    .content-center { text-align: center; }
    .footer { background: #1e4b80; color: white; padding: 40px 30px; text-align: center; }
    .footer-cta { margin-bottom: 30px; }
    .footer-cta p { margin: 0 0 20px; font-size: 18px; font-weight: 600; }
    .footer-logo { width: 200px; height: 60px; margin: 20px auto; }
    .footer-logo img { width: 100%; height: 100%; object-fit: contain; }
    .footer-sections { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin: 30px 0; padding: 30px 0; border-top: 1px solid rgba(255,255,255,0.2); border-bottom: 1px solid rgba(255,255,255,0.2); }
    .footer-section { display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .footer-section a { color: white; text-decoration: underline; font-size: 14px; margin-bottom: 12px; }
    .social-icons { display: flex; gap: 16px; justify-content: center; }
    .social-icons a { display: inline-flex; width: 36px; height: 36px; align-items: center; justify-content: center; background: transparent; border-radius: 0; margin: 0; }
    .social-icons svg { width: 24px; height: 24px; }
    .footer-bottom { text-align: center; padding-top: 20px; font-size: 12px; opacity: 0.9; }
    .footer-bottom p { margin: 8px 0; }
    .footer-bottom a { color: white; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="header-logo">
        <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/vUTJVTuOrVAuBzxg.png" alt="High Level Business" />
      </div>
      <h1>Votre ebook est prêt</h1>
    </div>
    <div class="content">
      <p>Bonjour,</p>
      <p>Merci pour votre intérêt. Votre ebook <em>D'entrepreneur individuel à EARL ou SASU ?</em> est disponible.</p>
      <p>Ce lien vous permet de retélécharger l'ebook à tout moment.</p>
      <p>N'hésitez pas à me contacter si vous avez des questions.</p>
      <div class="content-center">
        <a href="${downloadLink}" class="cta-button">Télécharger l'ebook</a>
      </div>
      <p>À bientôt,<br><strong>Samantha</strong></p>
    </div>
    <div class="footer">
      <div class="footer-cta">
        <p>Prêt.e à passer au niveau supérieur ?</p>
        <div class="footer-logo">
          <img src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663224114885/yklAgMgjdlSWifbK.png" alt="High Level Business" />
        </div>
      </div>
      <div class="footer-sections">
        <div class="footer-section">
          <a href="mailto:samantha@highlevel.business">Envoyer un message</a>
          <a href="https://calendly.com/samantha">Prendre rendez-vous</a>
        </div>
        <div class="footer-section">
          <div class="social-icons">
            <a href="https://www.instagram.com/highlevelbusinessfr" title="Instagram">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-3.259-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1 1 12.324 0 6.162 6.162 0 0 1-12.324 0zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.965-10.322a1.44 1.44 0 1 1 2.881.001 1.44 1.44 0 0 1-2.881-.001z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/samantha-pierre-leandre/" title="LinkedIn">
              <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.475-2.236-1.986-2.236-1.081 0-1.722.722-2.004 1.418-.103.249-.129.597-.129.946v5.441h-3.554s.05-8.736 0-9.646h3.554v1.348c-.009.015-.021.029-.033.042h.033v-.042c.537-.827 1.585-2.001 3.86-2.001 2.814 0 4.922 1.84 4.922 5.792v4.509zM5.337 8.855c-1.144 0-1.915-.758-1.915-1.704 0-.951.77-1.704 1.956-1.704 1.187 0 1.915.75 1.948 1.704 0 .946-.76 1.704-1.989 1.704zm1.582 11.597H3.635V9.861h3.284v10.591zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
              </svg>
            </a>
          </div>
          <a href="tel:+33749028341" style="margin-top: 12px;">Tél. : +33 7 49 02 83 41</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p><a href="https://highlevel.business">www.highlevel.business</a></p>
        <p>© 2024 High Level Business. Tous droits réservés.</p>
      </div>
    </div>
  </div>
</body>
</html>`;

      try {
        await sendConfirmationEmail(
          input.email,
          'Votre ebook High Level Business',
          clientMailHtml
        );
      } catch (emailError) {
        console.error(`❌ [EBOOK] Erreur lors de l\'envoi de l\'email:`, emailError);
      }

      return { success: true, token };
    }),

  // Get ebook downloads by source (admin)
  getDownloadsBySource: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      const downloads = await ctx.db.query.ebookDownloads.findMany({
        orderBy: (downloads, { desc }) => desc(downloads.createdAt),
      });

      // Group by source
      const bySource = downloads.reduce((acc, download) => {
        const source = download.source || 'direct';
        if (!acc[source]) {
          acc[source] = [];
        }
        acc[source].push(download);
        return acc;
      }, {} as Record<string, typeof downloads>);

      return bySource;
    }),

  // Create a pre-generated token for a source (admin)
  createSourceToken: protectedProcedure
    .input(z.object({
      source: z.string().min(1),
      expiresAt: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      const token = uuidv4();

      await ctx.db.insert(ebookTokens).values({
        token,
        source: input.source,
        expiresAt: input.expiresAt,
      });

      const ebookUrl = `${process.env.VITE_APP_URL || process.env.FRONTEND_URL || 'https://highlevel.business'}/ebook?source=${input.source}&token=${token}`;

      return { token, ebookUrl };
    }),

  // Get all source tokens (admin)
  getSourceTokens: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      return await ctx.db.query.ebookTokens.findMany({
        orderBy: (tokens, { desc }) => desc(tokens.createdAt),
      });
    }),

  // Validate and use a source token
  validateSourceToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ ctx, input }) => {
      const token = await ctx.db.query.ebookTokens.findFirst({
        where: eq(ebookTokens.token, input.token),
      });

      if (!token) {
        return { valid: false, source: null };
      }

      if (!token.isActive) {
        return { valid: false, source: null };
      }

      if (token.expiresAt && token.expiresAt < new Date()) {
        return { valid: false, source: null };
      }

      // Increment usage count
      await ctx.db.update(ebookTokens)
        .set({ usageCount: (token.usageCount || 0) + 1 })
        .where(eq(ebookTokens.token, input.token));

      return { valid: true, source: token.source };
    }),

  // List all ebook downloads (for admin prospects page)
  listDownloads: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      return await ctx.db.query.ebookDownloads.findMany({
        orderBy: (downloads, { desc }) => [desc(downloads.createdAt)],
      });
    }),
});
