import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createMasterclassRegistration, createPrivateAppointment, getAllMasterclasses, getMasterclassById, createMasterclassPayment, getMasterclassPaymentByStripeSessionId, updateMasterclassPaymentStatus } from "./db";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";
import Stripe from "stripe";

let stripe: InstanceType<typeof Stripe> | null = null;

function getStripe() {
  if (!stripe && process.env.STRIPE_SECRET_KEY) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripe;
}

export const appRouter = router({
  system: systemRouter,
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

  masterclass: router({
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
      const masterclasses = await getAllMasterclasses();
      return masterclasses || [];
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const masterclass = await getMasterclassById(input.id);
        return masterclass;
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
        const masterclass = await getMasterclassById(input.masterclassId);
        if (!masterclass) {
          throw new Error("Masterclass not found");
        }

        const stripeInstance = getStripe();
        if (!stripeInstance) {
          throw new Error("Stripe is not configured");
        }

        const session = await stripeInstance.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "eur",
                product_data: {
                  name: masterclass.title,
                  description: masterclass.description || undefined,
                },
                unit_amount: masterclass.price,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${process.env.VITE_FRONTEND_URL || "http://localhost:3000"}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${process.env.VITE_FRONTEND_URL || "http://localhost:3000"}/cancel`,
          customer_email: input.email,
          metadata: {
            masterclassId: input.masterclassId.toString(),
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
            companyName: input.companyName || "",
            companyType: input.companyType || "",
          },
        });

        // Store payment record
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

  appointment: router({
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
  }),
});

export type AppRouter = typeof appRouter;
