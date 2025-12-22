import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { createPayPalOrder, capturePayPalOrder } from "./_core/paypal";
import { 
  createMasterclassPayment, 
  createAppointment,
  getMasterclassById,
} from "./db";
import { notifyOwner } from "./_core/notification";

export const paypalRouter = router({
  /**
   * Create a PayPal order for masterclass payment
   */
  createMasterclassOrder: publicProcedure
    .input(z.object({
      masterclassId: z.number(),
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      companyName: z.string().optional(),
      companyType: z.string().optional(),
      referralCode: z.string().optional(),
      discountAmount: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const masterclass = await getMasterclassById(input.masterclassId);
      if (!masterclass) {
        throw new Error("Masterclass not found");
      }

      const VAT_RATE = 0.085; // 8.5%
      let amount = masterclass.price;
      
      // Apply discount if provided
      if (input.discountAmount && input.discountAmount > 0) {
        amount = Math.max(0, amount - input.discountAmount);
      }

      const priceWithVAT = parseFloat((amount * (1 + VAT_RATE)).toFixed(2));

      const baseUrl = process.env.VITE_APP_URL || "https://highlevel.business";
      const orderId = await createPayPalOrder(
        priceWithVAT,
        "EUR",
        `Masterclass: ${masterclass.title}`,
        `${baseUrl}/success?paypal_order_id={ORDER_ID}`,
        `${baseUrl}/cancel`
      );

      // Store payment record
      await createMasterclassPayment({
        masterclassId: input.masterclassId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        companyName: input.companyName,
        companyType: input.companyType,
        stripePaymentId: orderId, // Store PayPal order ID
        stripeSessionId: orderId, // Use as session ID
        amount: masterclass.price,
        status: "pending",
      });

      return { orderId };
    }),

  /**
   * Create a PayPal order for appointment payment
   */
  createAppointmentOrder: publicProcedure
    .input(z.object({
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      amount: z.number().min(1),
      calendlySlot: z.string().optional(),
      referralCode: z.string().optional(),
      discountAmount: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const VAT_RATE = 0.085; // 8.5%
      let amount = input.amount;
      
      // Apply discount if provided
      if (input.discountAmount && input.discountAmount > 0) {
        amount = Math.max(0, amount - input.discountAmount);
      }

      const priceWithVAT = parseFloat((amount * (1 + VAT_RATE)).toFixed(2));

      const baseUrl = process.env.VITE_APP_URL || "https://highlevel.business";
      const orderId = await createPayPalOrder(
        priceWithVAT,
        "EUR",
        "Rendez-vous exploratoire",
        `${baseUrl}/appointment-thank-you?paypal_order_id={ORDER_ID}`,
        `${baseUrl}`
      );

      // Store appointment record
      await createAppointment({
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        subject: "Rendez-vous exploratoire",
        calendlySlot: input.calendlySlot,
        stripeSessionId: orderId,
        stripePaymentId: orderId,
        amount: Math.round(priceWithVAT * 100), // Store in cents
        status: "pending",
      });

      return { orderId };
    }),

  /**
   * Capture a PayPal order (complete payment)
   */
  captureOrder: publicProcedure
    .input(z.object({
      orderId: z.string().min(1),
    }))
    .mutation(async ({ input }) => {
      try {
        const captureId = await capturePayPalOrder(input.orderId);
        return { success: true, captureId };
      } catch (error) {
        console.error("[PayPal] Capture failed:", error);
        throw error;
      }
    }),
});
