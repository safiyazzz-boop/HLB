import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { createNewsletterSubscription, getNewsletterSubscriptionByEmail, getAllNewsletterSubscriptions, updateNewsletterSubscription } from "./db";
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
        
        // Créer une nouvelle inscription ou mettre à jour la trackingId
        const trackingId = randomUUID();
        if (existing) {
          // Email déjà inscrit, on met à jour simplement le trackingId
          // Cela permet une réinscription sans erreur
          await updateNewsletterSubscription(existing.id, { trackingId });
          console.log(`[Newsletter] Email already subscribed, updating: ${email}`);
        } else {
          // Créer une nouvelle inscription
          await createNewsletterSubscription({
            email: email.toLowerCase(),
            trackingId,
          });
          console.log(`[Newsletter] New subscription: ${email}`);
        }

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
