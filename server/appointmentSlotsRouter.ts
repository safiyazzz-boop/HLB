import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { appointmentSlots, appointmentBookings } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export const appointmentSlotsRouter = router({
  listAvailable: publicProcedure
    .input(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      try {
        const slots = await db
          .select()
          .from(appointmentSlots)
          .where(
            and(
              gte(appointmentSlots.startTime, `${input.date} 00:00:00`),
              lte(appointmentSlots.startTime, `${input.date} 23:59:59`),
              eq(appointmentSlots.isAvailable, 1)
            )
          )
          .orderBy(appointmentSlots.startTime);
        return slots.map((slot) => ({
          id: slot.id,
          startTime: slot.startTime as string,
          endTime: slot.endTime as string,
          isAvailable: slot.isAvailable === 1,
        }));
      } catch (error) {
        console.error("Error fetching slots:", error);
        return [];
      }
    }),

  listWeek: publicProcedure
    .input(z.object({ startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      try {
        const startDate = new Date(input.startDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);
        const endDateStr = endDate.toISOString().split("T")[0];
        const slots = await db
          .select()
          .from(appointmentSlots)
          .where(
            and(
              gte(appointmentSlots.startTime, `${input.startDate} 00:00:00`),
              lte(appointmentSlots.startTime, `${endDateStr} 23:59:59`),
              eq(appointmentSlots.isAvailable, 1)
            )
          )
          .orderBy(appointmentSlots.startTime);
        const groupedByDate: Record<string, typeof slots> = {};
        slots.forEach((slot) => {
          const date = (slot.startTime as string).split(" ")[0];
          if (!groupedByDate[date]) {
            groupedByDate[date] = [];
          }
          groupedByDate[date].push(slot);
        });
        return Object.entries(groupedByDate).map(([date, daySlots]) => ({
          date,
          slots: daySlots.map((slot) => ({
            id: slot.id,
            startTime: slot.startTime as string,
            endTime: slot.endTime as string,
            isAvailable: slot.isAvailable === 1,
          })),
        }));
      } catch (error) {
        console.error("Error fetching week slots:", error);
        return [];
      }
    }),

  book: publicProcedure
    .input(
      z.object({
        slotId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        subject: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      try {
        const slot = await db
          .select()
          .from(appointmentSlots)
          .where(eq(appointmentSlots.id, input.slotId));
        if (slot.length === 0) {
          throw new Error("Créneau non trouvé");
        }
        if (slot[0].isAvailable !== 1) {
          throw new Error("Créneau non disponible");
        }
        await db.insert(appointmentBookings).values({
          slotId: input.slotId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          subject: input.subject,
          status: "pending",
        });
        await db
          .update(appointmentSlots)
          .set({ isAvailable: 0 })
          .where(eq(appointmentSlots.id, input.slotId));
        return {
          success: true,
          message: "Réservation créée avec succès",
        };
      } catch (error) {
        console.error("Error booking slot:", error);
        throw error;
      }
    }),

  confirm: publicProcedure
    .input(z.object({ bookingId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      try {
        const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
        await db
          .update(appointmentBookings)
          .set({ status: "confirmed", confirmedAt: now })
          .where(eq(appointmentBookings.id, input.bookingId));
        return { success: true, message: "Réservation confirmée" };
      } catch (error) {
        console.error("Error confirming booking:", error);
        throw error;
      }
    }),

  cancel: publicProcedure
    .input(z.object({ bookingId: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      try {
        const booking = await db
          .select()
          .from(appointmentBookings)
          .where(eq(appointmentBookings.id, input.bookingId));
        if (booking.length === 0) {
          throw new Error("Réservation non trouvée");
        }
        const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
        await db
          .update(appointmentBookings)
          .set({ status: "cancelled", cancelledAt: now })
          .where(eq(appointmentBookings.id, input.bookingId));
        await db
          .update(appointmentSlots)
          .set({ isAvailable: 1, appointmentId: null })
          .where(eq(appointmentSlots.id, booking[0].slotId));
        return { success: true, message: "Réservation annulée" };
      } catch (error) {
        console.error("Error cancelling booking:", error);
        throw error;
      }
    }),

  listBookings: protectedProcedure
    .input(z.object({ status: z.enum(["pending", "confirmed", "cancelled"]).optional() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      try {
        if (ctx.user.role !== "admin") {
          throw new Error("Accès refusé");
        }
        let query = db.select().from(appointmentBookings);
        if (input.status) {
          query = query.where(eq(appointmentBookings.status, input.status));
        }
        const bookings = await query.orderBy(appointmentBookings.createdAt);
        return bookings;
      } catch (error) {
        console.error("Error fetching bookings:", error);
        throw error;
      }
    }),
});
