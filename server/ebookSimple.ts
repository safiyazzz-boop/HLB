import sgMail from "@sendgrid/mail";
import { z } from "zod";
import { publicProcedure } from "./_core/trpc";

export const sendEbookSimple = publicProcedure
  .input(z.object({
    email: z.string().email(),
  }))
  .mutation(async ({ input }) => {
    if (!process.env.SENDGRID_API_KEY) {
      throw new Error("SENDGRID_API_KEY not configured");
    }

    sgMail.setApiKey(process.env.SENDGRID_API_KEY);

    try {
      const baseUrl = "https://highlevel.business";
      const ebookDownloadLink = `${baseUrl}/ebooks/Ebook-entreprise-individuelle-SASU.pdf`;

      // Email 1: Notification to owner
      const ownerEmailHtml = `
        <html>
          <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px;">
              <h2 style="color: #004c85; margin-bottom: 20px;">Nouvelle demande d'ebook</h2>
              <p style="color: #333; font-size: 16px; line-height: 1.6;">
                Un visiteur a demandé l'ebook <strong>"D'entrepreneur individuel à EARL ou SASU"</strong>
              </p>
              <p style="color: #666; font-size: 16px; line-height: 1.6; margin-top: 15px;">
                <strong>Email :</strong> ${input.email}
              </p>
              <p style="color: #999; font-size: 14px; margin-top: 30px;">
                Cet email a été envoyé automatiquement par votre site High Level Business.
              </p>
            </div>
          </body>
        </html>
      `;

      // Email 2: Thank you email to visitor
      const visitorEmailHtml = `
        <html>
          <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <img src="${baseUrl}/logo-long.png" alt="High Level Business" style="height: 60px;" />
              </div>
              
              <h2 style="color: #004c85; text-align: center; margin-bottom: 20px; font-size: 24px;">Merci pour votre intérêt !</h2>
              
              <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 30px;">
                Voici votre ebook <strong>"D'entrepreneur individuel à EARL ou SASU"</strong>
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${ebookDownloadLink}" style="display: inline-block; background-color: #379a00; color: white; padding: 15px 40px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                  Télécharger l'ebook
                </a>
              </div>
              
              <p style="color: #666; font-size: 14px; line-height: 1.6; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                Vous recevrez prochainement d'autres ressources pour vous aider à prendre les meilleures décisions pour votre entreprise.
              </p>
              
              <p style="color: #999; font-size: 12px; margin-top: 30px; text-align: center;">
                High Level Business | ${baseUrl}<br/>
                Tél : +33 7 49 02 83 41
              </p>
            </div>
          </body>
        </html>
      `;

      // Send notification to owner
      await sgMail.send({
        to: "direction@highlevel.business",
        from: "noreply@highlevel.business",
        subject: "Nouvelle demande d'ebook",
        html: ownerEmailHtml,
      });

      // Send thank you email to visitor
      await sgMail.send({
        to: input.email,
        from: "noreply@highlevel.business",
        subject: "Votre ebook : D'entrepreneur individuel à EARL ou SASU",
        html: visitorEmailHtml,
      });

      return { success: true };
    } catch (error) {
      console.error("[sendEbookSimple] Error:", error);
      throw error;
    }
  });
