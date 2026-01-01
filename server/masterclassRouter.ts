import { publicProcedure, router } from "./_core/trpc";
import { getAllMasterclasses, getMasterclassById, createMasterclassRegistration, createMasterclassPayment } from "./db";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";
import Stripe from "stripe";
import { ENV } from "./_core/env";

let stripe: InstanceType<typeof Stripe> | null = null;

function getStripe() {
  if (!stripe && ENV.stripeSecretKey) {
    stripe = new Stripe(ENV.stripeSecretKey);
  }
  return stripe;
}

export const masterclassRouter = router({
  list: publicProcedure.query(async () => {
    try {
      return await getAllMasterclasses();
    } catch (error) {
      console.error("[Masterclass] Error fetching masterclasses:", error);
      return [];
    }
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      try {
        return await getMasterclassById(input.id);
      } catch (error) {
        console.error("[Masterclass] Error fetching masterclass:", error);
        return undefined;
      }
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      date: z.string().min(1),
      timeHour: z.string().min(1),
      timeMinute: z.string().min(1),
      timezone: z.string().optional(),
      price: z.number().optional(),
      maxParticipants: z.number().optional(),
      teamsLink: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      // This would be implemented with actual database operations
      return { success: true, id: Math.random() };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      date: z.string().optional(),
      timeHour: z.string().optional(),
      timeMinute: z.string().optional(),
      timezone: z.string().optional(),
      price: z.number().optional(),
      maxParticipants: z.number().optional(),
      teamsLink: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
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

      const VAT_RATE = 0.085;
      const priceWithVAT = Math.round(masterclass.price * (1 + VAT_RATE));

      const baseUrl = process.env.VITE_APP_URL || "https://highlevel.business";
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

      await createMasterclassRegistration({
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        masterclassTitle: masterclass.title,
        masterclassDate: masterclass.date || "",
        companyName: input.companyName,
        companyType: input.companyType,
      });

      return { sessionId: session.id, url: session.url };
    }),
});

