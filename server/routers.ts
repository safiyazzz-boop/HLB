import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "@shared/const";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createMasterclassRegistration, createPrivateAppointment, getAllMasterclasses, getMasterclassById, createMasterclassPayment, getMasterclassPaymentByStripeSessionId, updateMasterclassPaymentStatus, createNewsletterSubscription, getNewsletterSubscriptionByEmail, getNewsletterSubscriptionByTrackingId, updateNewsletterSubscription, getAllNewsletterSubscriptions, getEbookSubscriptionsForFollowup1, getEbookSubscriptionsForFollowup2, createEbook, getAllEbooks, getEbookById, updateEbook, deleteEbook, trackEbookDownload, getEbookDownloads, getAllEbookDownloads, createMasterclassFeedback, getMasterclassFeedback, getMasterclassFeedbackStats, createAppointment, getAppointmentByStripeSessionId, updateAppointmentStatus, updateAppointmentTeamsLink } from "./db";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";
import { updateCalendlyEvent, findCalendlyEventByEmail, getCalendlyUserUri, cancelCalendlyEvent } from "./_core/calendly";
import { ENV } from "./_core/env";
import Stripe from "stripe";
import sgMail from "@sendgrid/mail";
import { getMasterclassConfirmationEmail, getAppointmentConfirmationEmail, getEbookConfirmationEmail } from "./emailTemplates";
import { getNewsletterWelcomeEmail, getMasterclassCardHTML } from "./emailTemplates/newsletterWelcome";
import { scheduleReminder } from "./reminderService";
import { handleStripeWebhook, verifyStripeWebhookSignature } from "./stripeWebhooks";
import { remindersRouter } from "./remindersRouter";
import { ebookRouter } from "./ebookRouter";
import { masterclassRouter } from "./masterclassRouter";
import { referralRouter } from "./referralRouter";
import { newsletterRouter } from "./newsletterRouter";
import { appointmentRouter } from "./appointmentRouter";

let stripe: InstanceType<typeof Stripe> | null = null;

function getStripe() {
  if (!stripe && ENV.stripeSecretKey) {
    stripe = new Stripe(ENV.stripeSecretKey);
  }
  return stripe;
}

export const appRouter = router({
  system: systemRouter,
  reminders: remindersRouter,
  ebook: ebookRouter,
  masterclass: masterclassRouter,
  referral: referralRouter,
  newsletter: newsletterRouter,
  appointment: appointmentRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  masterclassFeedback: router({
    submit: publicProcedure
      .input(z.object({
        masterclassId: z.number(),
        masterclassTitle: z.string(),
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        rating: z.number().min(1).max(5),
        contentQuality: z.number().min(1).max(5).optional(),
        presenterQuality: z.number().min(1).max(5).optional(),
        pacing: z.number().min(1).max(5).optional(),
        interactivity: z.number().min(1).max(5).optional(),
        wouldRecommend: z.boolean().optional(),
        comment: z.string().optional(),
        suggestedTopics: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createMasterclassFeedback({
          masterclassId: input.masterclassId,
          masterclassTitle: input.masterclassTitle,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          rating: input.rating,
          contentQuality: input.contentQuality,
          presenterQuality: input.presenterQuality,
          pacing: input.pacing,
          interactivity: input.interactivity,
          wouldRecommend: input.wouldRecommend,
          comment: input.comment,
          suggestedTopics: input.suggestedTopics,
        });

        await notifyOwner({
          title: `Nouveau feedback pour ${input.masterclassTitle}`,
          content: `${input.firstName} ${input.lastName} (${input.email}) a laissé un feedback. Note: ${input.rating}/5. Commentaire: ${input.comment || 'Aucun'}`,
        });

        return { success: true };
      }),

    getStats: publicProcedure
      .input(z.object({ masterclassId: z.number() }))
      .query(async ({ input }) => {
        return await getMasterclassFeedbackStats(input.masterclassId);
      }),

    getAll: publicProcedure
      .input(z.object({ masterclassId: z.number().optional() }))
      .query(async ({ input }) => {
        return await getMasterclassFeedback(input.masterclassId);
      }),
  }),

  masterclassEmail: router({
    sendConfirmationEmail: publicProcedure
      .input(z.object({
        email: z.string().email(),
        firstName: z.string().min(1),
        masterclassTitle: z.string().min(1),
        masterclassDate: z.string().min(1),
        masterclassTime: z.string().min(1),
        zoomLink: z.string().url(),
        sessionId: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          const htmlContent = getMasterclassConfirmationEmail({
            recipientName: input.firstName,
            masterclassTitle: input.masterclassTitle,
            masterclassDate: input.masterclassDate,
            masterclassTime: input.masterclassTime,
            zoomLink: input.zoomLink,
            sessionId: input.sessionId,
          });

          await sgMail.send({
            to: [input.email, "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: `Confirmation: ${input.masterclassTitle}`,
            html: htmlContent,
          });

          return { success: true };
        } catch (error) {
          console.error("[Masterclass] Failed to send confirmation email:", error);
          throw error;
        }
      }),
    register: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        masterclassTitle: z.string().min(1),
        masterclassDate: z.string().min(1),
        companyName: z.string().optional(),
        companyType: z.string().optional(),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createMasterclassRegistration(input);
        await notifyOwner({
          title: "Nouvelle inscription masterclass",
          content: `${input.firstName} ${input.lastName} (${input.email}) s'est inscrit a la masterclass: ${input.masterclassTitle}`,
        });
        return { success: true };
      }),

    list: publicProcedure.query(async () => {
      return await getAllMasterclasses();
    }),

    getById: publicProcedure
      .input(z.object({
        id: z.number(),
      }))
      .query(async ({ input }) => {
        return await getMasterclassById(input.id);
      }),

    createCheckoutSession: publicProcedure
      .input(z.object({
        masterclassId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        companyName: z.string().optional(),
        companyType: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const stripeClient = getStripe();
        if (!stripeClient) {
          throw new Error("Stripe not configured");
        }

        const masterclass = await getMasterclassById(input.masterclassId);
        if (!masterclass) {
          throw new Error("Masterclass not found");
        }

        const VAT_RATE = 0.085; // 8.5%
        const priceWithVAT = Math.round(masterclass.price * (1 + VAT_RATE));

        const baseUrl = process.env.VITE_APP_URL || process.env.VITE_FRONTEND_FORGE_API_URL?.replace('/api', '') || "https://highlevel.business";
        const session = await stripeClient.checkout.sessions.create({
          line_items: [
            {
              price_data: {
                currency: "eur",
                product_data: {
                  name: masterclass.title,
                  description: masterclass.description || undefined,
                },
                unit_amount: priceWithVAT,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${baseUrl}/cancel`,
          customer_email: input.email,
          metadata: {
            masterclassId: input.masterclassId.toString(),
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
            companyName: input.companyName || "",
            companyType: input.companyType || "",
          },
        } as any);

        await createMasterclassPayment({
          masterclassId: input.masterclassId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          companyName: input.companyName,
          companyType: input.companyType,
          stripePaymentId: session.payment_intent?.toString() || "",
          stripeSessionId: session.id,
          amount: masterclass.price,
          status: "pending",
        });

        return { sessionId: session.id, url: session.url };
      }),
  }),

  appointmentLegacy: router({
    sendConfirmationEmail: publicProcedure
      .input(z.object({
        email: z.string().email(),
        firstName: z.string().min(1),
        appointmentDate: z.string().min(1),
        appointmentTime: z.string().min(1),
        teamsLink: z.string().url(),
        sessionId: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          const htmlContent = getAppointmentConfirmationEmail({
            recipientName: input.firstName,
            appointmentDate: input.appointmentDate,
            appointmentTime: input.appointmentTime,
            teamsLink: input.teamsLink,
            sessionId: input.sessionId,
          });

          await sgMail.send({
            to: [input.email, "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: "Confirmation: Votre rendez-vous exploratoire",
            html: htmlContent,
          });

          return { success: true };
        } catch (error) {
          console.error("[Appointment] Failed to send confirmation email:", error);
          throw error;
        }
      }),
    createCheckout: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        amount: z.number().min(1),
        calendlySlot: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const stripeClient = getStripe();
        if (!stripeClient) {
          throw new Error("Stripe not configured");
        }

        const session = await stripeClient.checkout.sessions.create({
          line_items: [
            {
              price_data: {
                currency: "eur",
                product_data: {
                  name: "Rendez-vous exploratoire",
                  description: "Rendez-vous exploratoire de 20 minutes avec Samantha PIERRE-LEANDRE",
                },
                unit_amount: input.amount,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${process.env.VITE_APP_URL || "https://highlevel.business"}/appointment-thank-you?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${process.env.VITE_APP_URL || "https://highlevel.business"}`,
          customer_email: input.email,
          metadata: {
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
            calendlySlot: input.calendlySlot || "",
          },
        });

        return { url: session.url };
      }),

    book: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        companyName: z.string().optional(),
        companyType: z.string().optional(),
        preferredDate: z.string().optional(),
        preferredTime: z.string().optional(),
        subject: z.string().min(1),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createPrivateAppointment(input);
        await notifyOwner({
          title: "Nouvelle demande de rendez-vous prive",
          content: `${input.firstName} ${input.lastName} (${input.email}) a demande un rendez-vous prive. Sujet: ${input.subject}`,
        });
        return { success: true };
      }),

    scheduleReminder: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        appointmentDateTime: z.string(),
        teamsLink: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const appointmentDate = new Date(input.appointmentDateTime);
        const reminderTime = new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000);
        const now = new Date();
        const delayMs = reminderTime.getTime() - now.getTime();

        if (delayMs > 0) {
          setTimeout(async () => {
            try {
              sgMail.setApiKey(process.env.SENDGRID_API_KEY || "");
              const formattedDate = appointmentDate.toLocaleDateString("fr-FR");
              const formattedTime = appointmentDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
              
              await sgMail.send({
                to: [input.email, "safiyazzz@gmail.com"],
                from: "noreply@highlevel.business",
                subject: `Rappel: Votre rendez-vous demain a ${formattedTime}`,
                html: `<p>Bonjour ${input.firstName},</p><p>Rappel: Votre rendez-vous exploratoire avec Samantha PIERRE-LEANDRE est prevu demain a ${formattedTime}.</p>`,
              });
              console.log(`[Appointment] Reminder email sent to ${input.email}`);
            } catch (error) {
              console.error("[Appointment] Failed to send reminder:", error);
            }
          }, delayMs);
        }

        return { success: true };
      }),

    cancelEvent: publicProcedure
      .input(z.object({
        eventUri: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        try {
          await cancelCalendlyEvent(input.eventUri);
          console.log(`[Appointment] Event cancelled: ${input.eventUri}`);
          return { success: true };
        } catch (error) {
          console.error("[Appointment] Failed to cancel event:", error);
          throw error;
        }
      }),
  }),

  email: router({
    sendEbookConfirmationEmail: publicProcedure
      .input(z.object({
        email: z.string().email(),
        firstName: z.string().min(1),
        ebookTitle: z.string().min(1),
        downloadLink: z.string().url(),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          const htmlContent = getEbookConfirmationEmail({
            recipientName: input.firstName,
            ebookTitle: input.ebookTitle,
            downloadLink: input.downloadLink,
          });

          await sgMail.send({
            to: [input.email, "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: `Voici votre ebook: ${input.ebookTitle}`,
            html: htmlContent,
          });

          return { success: true };
        } catch (error) {
          console.error("[Email] Failed to send ebook confirmation email:", error);
          throw error;
        }
      }),
    sendNewsletter: publicProcedure
      .input(z.object({
        email: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          const trackingId = `nl-${Date.now()}-${Math.random().toString(36).substring(7)}`;
          let subscription = await getNewsletterSubscriptionByEmail(input.email);
          if (!subscription) {
            await createNewsletterSubscription({
              email: input.email,
              trackingId,
            });
          } else {
            await updateNewsletterSubscription(subscription.id, { trackingId });
          }

          // Create tracking pixel URL (optional, can be removed if not needed)
          const trackingPixelUrl = '';

          // Send notification to owner
          await sgMail.send({
            to: "direction@highlevel.business",
            from: "noreply@highlevel.business",
            subject: "Nouvelle inscription newsletter",
            html: `<p>Un nouveau visiteur s'est inscrit a la newsletter:</p><p><strong>${input.email}</strong></p>`,
          });

          const newsletterHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #f9f9f9; }
    .header { background: linear-gradient(135deg, #004c85 0%, #0087b2 100%); color: white; padding: 40px 20px; text-align: center; }
    .content { background-color: white; padding: 40px 30px; }
    .content h1 { color: #004c85; font-size: 28px; margin: 0 0 20px 0; }
    .content p { color: #555; margin-bottom: 15px; font-size: 16px; }
    .highlight { background-color: #f5f5f5; padding: 20px; border-left: 4px solid #379a00; border-radius: 4px; margin: 20px 0; }
    .footer { background-color: #004c85; color: white; padding: 30px 20px; text-align: center; font-size: 14px; }
    .footer a { color: #00c4ea; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0; font-size: 32px; font-weight: bold;">Bienvenue dans notre newsletter ! 📧</h2>
    </div>
    <div class="content">
      <h1>Merci de votre inscription</h1>
      <p>Vous recevrez désormais nos conseils exclusifs sur :</p>
      <div class="highlight">
        <ul style="margin: 0; padding-left: 20px;">
          <li>✓ L'optimisation fiscale pour entrepreneurs</li>
          <li>✓ Les stratégies de financement d'entreprise</li>
          <li>✓ Les meilleures pratiques en gestion d'entreprise</li>
          <li>✓ Les actualités du monde entrepreneurial</li>
        </ul>
      </div>
      <p>Notre objectif : vous aider à prendre les meilleures décisions pour votre entreprise et maximiser votre rentabilité.</p>
    </div>
    <div class="footer">
      <p style="margin: 0; margin-bottom: 15px;"><strong>High Level Business</strong></p>
      <p style="margin: 0; margin-bottom: 10px; color: #ccc; font-size: 13px;">Conseil en optimisation fiscale et financement d'entreprise</p>
      <p style="margin: 0;"><a href="mailto:direction@highlevel.business">direction@highlevel.business</a> | <a href="tel:+33749028341">+33 7 49 02 83 41</a></p>
    </div>
  </div>
  <img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />
</body>
</html>`;

          // Send welcome email to subscriber
          await sgMail.send({
            to: input.email,
            from: "noreply@highlevel.business",
            subject: "Bienvenue dans notre newsletter",
            html: newsletterHtml,
          });

          return { success: true };
        } catch (error) {
          console.error("SendGrid error:", error);
          throw new Error("Failed to send newsletter email");
        }
      }),

    sendEbook: publicProcedure
      .input(z.object({
        email: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          // Get the actual domain from request or use a fallback
          const baseUrl = process.env.VITE_APP_TITLE || "https://highlevel.business";
          const ebookDownloadLink = `/ebooks/Ebook-entreprise-individuelle-SASU.pdf`;

          // Email 1: Notification to owner
          const ownerEmailHtml = `
            <html>
              <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px;">
                  <h2 style="color: #004c85; margin-bottom: 20px;">Nouvelle demande d'ebook</h2>
                  <p style="color: #333; font-size: 16px; line-height: 1.6;">
                    Un visiteur a demande l'ebook <strong>"D'entrepreneur individuel a EARL ou SASU"</strong>
                  </p>
                  <p style="color: #666; font-size: 16px; line-height: 1.6; margin-top: 15px;">
                    <strong>Email :</strong> ${input.email}
                  </p>
                  <p style="color: #999; font-size: 14px; margin-top: 30px;">
                    Cet email a ete envoye automatiquement par votre site High Level Business.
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
                    <img src="/logo-long.png" alt="High Level Business" style="height: 60px;" />
                  </div>
                  
                  <h2 style="color: #004c85; text-align: center; margin-bottom: 20px; font-size: 24px;">Merci pour votre interet !</h2>
                  
                  <p style="color: #333; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 30px;">
                    Voici votre ebook <strong>"D'entrepreneur individuel a EARL ou SASU"</strong>
                  </p>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${ebookDownloadLink}" style="display: inline-block; background-color: #379a00; color: white; padding: 15px 40px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
                      Telecharger l'ebook
                    </a>
                  </div>
                  
                  <p style="color: #666; font-size: 14px; line-height: 1.6; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                    Vous recevrez prochainement d'autres ressources pour vous aider a prendre les meilleures decisions pour votre entreprise.
                  </p>
                  
                  <p style="color: #999; font-size: 12px; margin-top: 30px; text-align: center;">
                    High Level Business<br/>
                    Tel : +33 7 49 02 83 41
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
            subject: "Votre ebook : D'entrepreneur individuel a EARL ou SASU",
            html: visitorEmailHtml,
          });

          return { success: true };
        } catch (error) {
          console.error("[sendEbook] Error:", error);
          throw error;
        }
      }),

    sendEbookFeedback: publicProcedure
      .input(z.object({
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          const stars = "★".repeat(input.rating) + "☆".repeat(5 - input.rating);
          const feedbackHtml = `
            <html>
              <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
                <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px;">
                  <h2 style="color: #004c85; margin-bottom: 20px;">Nouveau feedback sur l'ebook</h2>
                  <p style="color: #333; font-size: 16px; line-height: 1.6;">
                    <strong>Note :</strong> ${stars} (${input.rating}/5)
                  </p>
                  ${input.comment ? `<p style="color: #333; font-size: 16px; line-height: 1.6; margin-top: 15px;">
                    <strong>Commentaire :</strong><br/>
                    ${input.comment.replace(/\n/g, "<br/>")}
                  </p>` : ""}
                  <p style="color: #999; font-size: 14px; margin-top: 30px;">
                    Cet email a été envoyé automatiquement par votre site High Level Business.
                  </p>
                </div>
              </body>
            </html>
          `;

          await sgMail.send({
            to: "direction@highlevel.business",
            from: "noreply@highlevel.business",
            subject: `Feedback ebook : ${input.rating}/5 étoiles`,
            html: feedbackHtml,
          });

          return { success: true };
        } catch (error) {
          console.error("[sendEbookFeedback] Error:", error);
          throw error;
        }
      }),

    trackEbookOpen: publicProcedure
      .input(z.object({
        trackingId: z.string(),
      }))
      .query(async ({ input }) => {
        try {
          const subscription = await getNewsletterSubscriptionByTrackingId(input.trackingId);
          if (subscription && !subscription.ebookOpened) {
            await updateNewsletterSubscription(subscription.id, {
              ebookOpened: 1,
              openedAt: new Date(),
            });
          }
          // Return a 1x1 transparent GIF pixel
          return { pixel: true };
        } catch (error) {
          console.error("Tracking error:", error);
          return { pixel: true };
        }
      }),
    trackNewsletterOpen: publicProcedure
      .input(z.object({
        trackingId: z.string(),
      }))
      .query(async ({ input }) => {
        try {
          const subscription = await getNewsletterSubscriptionByTrackingId(input.trackingId);
          if (subscription) {
            console.log(`Newsletter opened by ${subscription.email}`);
          }
          return { pixel: true };
        } catch (error) {
          console.error("Tracking error:", error);
          return { pixel: true };
        }
      }),

    sendContact: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        phone: z.string().optional(),
        email: z.string().email(),
        message: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          await sgMail.send({
            to: ["direction@highlevel.business", "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: `Nouveau message de contact de ${input.fullName}`,
            html: `<p><strong>Nom:</strong> ${input.fullName}</p><p><strong>Email:</strong> ${input.email}</p>${input.phone ? `<p><strong>Telephone:</strong> ${input.phone}</p>` : ""}<p><strong>Message:</strong></p><p>${input.message.replace(/\n/g, "<br>")}</p>`,
          });

          await sgMail.send({
            to: [input.email, "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: "Nous avons recu votre message",
            html: `<p>Bonjour ${input.fullName},</p><p>Merci de nous avoir contacte. Nous vous recontacterons tres bientot.</p>`,
          });

          return { success: true };
        } catch (error) {
          console.error("SendGrid error:", error);
          throw new Error("Failed to send contact email");
        }
      }),

    sendAppointmentConfirmation: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        teamsLink: z.string().min(1),
        appointmentDate: z.string().min(1),
        appointmentTime: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          // Generate .ics file content
          const icsContent = generateIcsFile({
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            teamsLink: input.teamsLink,
            date: input.appointmentDate,
            time: input.appointmentTime,
          });

          // Update Calendly event with Teams link
          try {
            const userUri = await getCalendlyUserUri();
            const eventUri = await findCalendlyEventByEmail(
              userUri,
              input.email,
              input.appointmentDate
            );
            
            if (eventUri) {
              await updateCalendlyEvent(eventUri, input.teamsLink);
              console.log("Calendly event updated with Teams link");
            } else {
              console.warn("Could not find Calendly event for this appointment");
            }
          } catch (calendlyError) {
            console.error("Calendly update error:", calendlyError);
            // Continue with email sending even if Calendly update fails
          }

          // Send confirmation email to user
          await sgMail.send({
            to: [input.email, "safiyazzz@gmail.com"],
            from: "noreply@highlevel.business",
            subject: "Confirmation de votre rendez-vous exploratoire",
            html: `<p>Bonjour ${input.firstName} ${input.lastName},</p><p>Merci pour votre paiement! Voici les details de votre rendez-vous exploratoire:</p><p><strong>Date:</strong> ${input.appointmentDate}</p><p><strong>Heure:</strong> ${input.appointmentTime}</p><p><strong>Lien Teams:</strong> <a href="${input.teamsLink}">${input.teamsLink}</a></p><p>Vous trouverez ci-joint un fichier calendrier (.ics) que vous pouvez importer dans votre calendrier.</p><p>A bientot!</p>`,
            attachments: [
              {
                content: Buffer.from(icsContent).toString("base64"),
                filename: "rendez-vous.ics",
                type: "text/calendar",
                disposition: "attachment",
              },
            ],
          });

          // Notify owner
          await notifyOwner({
            title: "Rendez-vous exploratoire paye",
            content: `${input.firstName} ${input.lastName} (${input.email}) a confirme son rendez-vous pour ${input.appointmentDate} a ${input.appointmentTime}`,
          });

          return { success: true };
        } catch (error) {
          console.error("SendGrid error:", error);
          throw new Error("Failed to send appointment confirmation email");
        }
      }),

    sendFollowupEmail1: publicProcedure
      .mutation(async () => {
        if (!process.env.SENDGRID_API_KEY) {
          throw new Error("SENDGRID_API_KEY not configured");
        }

        sgMail.setApiKey(process.env.SENDGRID_API_KEY);

        try {
          const subscriptions = await getEbookSubscriptionsForFollowup1();
          console.log(`[followup1] Found ${subscriptions.length} subscriptions to send`);

          for (const subscription of subscriptions) {
            try {
              const trackingId = `followup1-${subscription.id}-${Date.now()}`;
              
              const followupHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #f9f9f9; }
    .header { background: linear-gradient(135deg, #004c85 0%, #0087b2 100%); color: white; padding: 40px 20px; text-align: center; }
    .content { background-color: white; padding: 40px 30px; }
    .content h1 { color: #004c85; font-size: 28px; margin: 0 0 20px 0; }
    .content p { color: #555; margin-bottom: 15px; font-size: 16px; }
    .cta-button { display: inline-block; background-color: #379a00; color: white; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; margin: 20px 0; }
    .benefit-box { background-color: #f5f5f5; padding: 20px; border-left: 4px solid #00c4ea; border-radius: 4px; margin: 20px 0; }
    .benefit-box h3 { color: #004c85; margin-top: 0; }
    .footer { background-color: #004c85; color: white; padding: 30px 20px; text-align: center; font-size: 14px; }
    .footer a { color: #00c4ea; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0; font-size: 32px; font-weight: bold;">Avez-vous des questions ? 💡</h2>
    </div>
    <div class="content">
      <h1>Parlons de votre situation</h1>
      <p>Vous avez téléchargé notre ebook sur les statuts juridiques. Nous espérons qu'il vous a été utile !</p>
      <p>Cependant, chaque situation entrepreneuriale est unique. Vos enjeux de fiscalité, de financement et de structure d'entreprise méritent une analyse personnalisée.</p>
      <div class="benefit-box">
        <h3>Pourquoi une consultation privée ?</h3>
        <ul style="margin: 0; padding-left: 20px;">
          <li>✓ Analyse complète de votre situation spécifique</li>
          <li>✓ Recommandations adaptées à vos objectifs</li>
          <li>✓ Plan d'action concret et réalisable</li>
          <li>✓ Réponses à toutes vos questions</li>
        </ul>
      </div>
      <p><strong>Durée :</strong> 30 minutes en visio</p>
      <p><strong>Tarif :</strong> Consultation gratuite pour les téléchargeurs d'ebook</p>
      <p style="text-align: center;"><a href="https://calendly.com/highlevel-business/consultation-privee" class="cta-button">📅 Réserver une consultation</a></p>
      <p style="color: #999; font-size: 14px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">Pas encore prêt ? Pas de problème ! Vous pouvez aussi rejoindre nos masterclass en direct pour approfondir vos connaissances avec d'autres entrepreneurs.</p>
    </div>
    <div class="footer">
      <p style="margin: 0; margin-bottom: 15px;"><strong>High Level Business</strong></p>
      <p style="margin: 0; margin-bottom: 10px; color: #ccc; font-size: 13px;">Conseil en optimisation fiscale et financement d'entreprise</p>
      <p style="margin: 0;"><a href="mailto:direction@highlevel.business">direction@highlevel.business</a> | <a href="tel:+33749028341">+33 7 49 02 83 41</a></p>
    </div>
  </div>
  <img src="https://highlevel.business/api/trpc/email.trackFollowup1Open?input=\${encodeURIComponent(JSON.stringify({ trackingId }))}" width="1" height="1" alt="" style="display:none;" />
</body>
</html>`;

              await sgMail.send({
                to: subscription.email,
                from: "noreply@highlevel.business",
                subject: "Parlons de votre situation 💡",
                html: followupHtml,
              });

              await updateNewsletterSubscription(subscription.id, {
                followupEmail1Sent: 1,
                followupEmail1SentAt: new Date(),
              });
              console.log(`[followup1] Sent to ${subscription.email}`);
            } catch (error) {
              console.error(`[followup1] Error sending to ${subscription.email}:`, error);
            }
          }

          return { success: true, sent: subscriptions.length };
        } catch (error) {
          console.error("[followup1] Error:", error);
          throw error;
        }
      }),

    trackFollowup1Open: publicProcedure
      .input(z.object({
        trackingId: z.string(),
      }))
      .query(async ({ input }) => {
        console.log(`[tracking] Followup1 opened with trackingId: ${input.trackingId}`);
        return { pixel: true };
      }),
  }),
});

function generateIcsFile(data: {
  firstName: string;
  lastName: string;
  email: string;
  teamsLink: string;
  date: string;
  time: string;
}): string {
  const startDateTime = `${data.date.replace(/-/g, "")}T${data.time.replace(/:/g, "")}00`;
  const endDateTime = `${data.date.replace(/-/g, "")}T${String(parseInt(data.time.split(":")[0]) + 1).padStart(2, "0")}${data.time.split(":")[1]}00`;

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//High Level Business//Rendez-vous Exploratoire//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:${Date.now()}@highlevel.business
DTSTART:${startDateTime}
DTEND:${endDateTime}
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
CREATED:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
DESCRIPTION:Rendez-vous exploratoire avec Samantha PIERRE-LEANDRE\\\\n\\\\nLien Teams: ${data.teamsLink}
LAST-MODIFIED:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z
LOCATION:${data.teamsLink}
SEQUENCE:0
STATUS:CONFIRMED
SUMMARY:Rendez-vous exploratoire - High Level Business
TRANSP:OPAQUE
END:VEVENT
END:VCALENDAR`;
}

export type AppRouter = typeof appRouter;


// Ebook management router - will be added before the closing of appRouter
// This is a placeholder - the actual implementation will be in the main router
