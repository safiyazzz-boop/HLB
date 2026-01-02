import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createReferralCode, getReferralCodeByCode, getReferralUsesByReferrer, updateReferralCode, createReferralUse, getReferralStats } from "./db";
import { notifyOwner } from "./_core/notification";

export const referralRouter = router({
  // Créer un code de parrainage pour un utilisateur
  createCode: publicProcedure
    .input(z.object({
      email: z.string().email(),
      firstName: z.string(),
      lastName: z.string(),
    }))
    .mutation(async ({ input }) => {
      // Générer un code unique (8 caractères alphanumériques)
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      
      try {
        await createReferralCode({
          code,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          discountAmount: 500, // 5€ en centimes
          usageCount: 0,
          maxUsage: null,
          isActive: true,
        });
        
        return { code, success: true };
      } catch (error) {
        throw new Error("Erreur lors de la création du code de parrainage");
      }
    }),

  // Valider et obtenir les détails d'un code de parrainage
  getCode: publicProcedure
    .input(z.object({
      code: z.string(),
    }))
    .query(async ({ input }) => {
      try {
        const referralCode = await getReferralCodeByCode(input.code);
        
        if (!referralCode) {
          return null;
        }

        // Vérifier si le code est actif et non expiré
        if (!referralCode.isActive) {
          return null;
        }

        if (referralCode.expiresAt && new Date(referralCode.expiresAt) < new Date()) {
          return null;
        }

        // Vérifier si le code a atteint le nombre maximum d'utilisations
        if (referralCode.maxUsage && referralCode.usageCount >= referralCode.maxUsage) {
          return null;
        }

        return referralCode;
      } catch (error) {
        throw new Error("Erreur lors de la validation du code");
      }
    }),

  // Appliquer un code de parrainage et créer un enregistrement d'utilisation
  applyCode: publicProcedure
    .input(z.object({
      code: z.string(),
      referredEmail: z.string().email(),
      referredFirstName: z.string(),
      referredLastName: z.string(),
      paymentType: z.enum(["masterclass", "appointment"]),
      paymentId: z.number(),
      originalAmount: z.number(),
    }))
    .mutation(async ({ input }) => {
      try {
        // Valider le code
        const referralCode = await getReferralCodeByCode(input.code);

        if (!referralCode) {
          throw new Error("Code invalide");
        }

        if (!referralCode.isActive) {
          throw new Error("Code inactif");
        }

        if (referralCode.expiresAt && new Date(referralCode.expiresAt) < new Date()) {
          throw new Error("Code expiré");
        }

        if (referralCode.maxUsage && referralCode.usageCount >= referralCode.maxUsage) {
          throw new Error("Code limite atteinte");
        }

        // Créer l'enregistrement d'utilisation
        const discountAmount = 500; // 5€ en centimes
        const finalAmount = input.originalAmount - discountAmount;

        await createReferralUse({
          referralCodeId: referralCode.id,
          referrerEmail: referralCode.email,
          referredEmail: input.referredEmail,
          referredFirstName: input.referredFirstName,
          referredLastName: input.referredLastName,
          paymentType: input.paymentType,
          paymentId: input.paymentId,
          discountApplied: discountAmount,
          originalAmount: input.originalAmount,
          finalAmount: finalAmount,
        });

        // Incrémenter le compteur d'utilisation du code
        await updateReferralCode(referralCode.id, {
          usageCount: referralCode.usageCount + 1,
        });

        return {
          success: true,
          discount: discountAmount,
          finalAmount: finalAmount,
          referrerEmail: referralCode.email,
        };
      } catch (error) {
        throw new Error("Erreur lors de l'application du code");
      }
    }),

  // Obtenir les statistiques de parrainage d'un utilisateur
  getStats: publicProcedure
    .input(z.object({
      email: z.string().email(),
    }))
    .query(async ({ input }) => {
      try {
        const stats = await getReferralStats(input.email);
        return stats || {
          totalReferrals: 0,
          totalDiscountGiven: 0,
          uses: [],
          codes: [],
        };
      } catch (error) {
        throw new Error("Erreur lors de la récupération des statistiques");
      }
    }),

  // Obtenir l'historique des parrainages réussis
  getUses: publicProcedure
    .input(z.object({
      email: z.string().email(),
    }))
    .query(async ({ input }) => {
      try {
        return await getReferralUsesByReferrer(input.email);
      } catch (error) {
        throw new Error("Erreur lors de la récupération des parrainages");
      }
    }),
});
