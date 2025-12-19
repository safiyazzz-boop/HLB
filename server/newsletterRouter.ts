import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { createNewsletterSubscription, getNewsletterSubscriptionByEmail, getAllNewsletterSubscriptions } from "./db";
import { randomUUID } from "crypto";

export const newsletterRouter = router({
  subscribe: publicProcedure
    .input(
      z.object({
        email: z.string().email("Email invalide"),
      })
    )
    .mutation(async ({ input }) => {
      const { email } = input;

      try {
        // Vérifier si l'email est déjà inscrit
        const existing = await getNewsletterSubscriptionByEmail(email);
        if (existing) {
          throw new Error("Cet email est déjà inscrit à notre newsletter");
        }

        // Créer une nouvelle inscription
        const trackingId = randomUUID();
        await createNewsletterSubscription({
          email: email.toLowerCase(),
          trackingId,
        });

        console.log(`[Newsletter] New subscription: ${email}`);

        return {
          success: true,
          message: "Inscription réussie",
        };
      } catch (error: any) {
        console.error("[Newsletter] Subscription error:", error);
        throw error;
      }
    }),

  getSubscribers: publicProcedure.query(async () => {
    try {
      const subscribers = await getAllNewsletterSubscriptions();
      return {
        count: subscribers.length,
        subscribers: subscribers.map((s: any) => ({
          email: s.email,
          subscribedAt: s.createdAt,
        })),
      };
    } catch (error) {
      console.error("[Newsletter] Error fetching subscribers:", error);
      throw error;
    }
  }),
});
