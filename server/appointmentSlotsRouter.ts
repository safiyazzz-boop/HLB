import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { appointmentSlots, appointmentBookings } from "../drizzle/schema";
import { eq, and, gte, lte, isNull } from "drizzle-orm";

export const appointmentSlotsRouter = router({
  // Lister les créneaux disponibles pour une date donnée
  listAvailable: publicProcedure
    .input(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // Format YYYY-MM-DD
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Récupérer tous les créneaux pour cette date qui sont disponibles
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
        startTime: slot.startTime,
        endTime: slot.endTime,
        isAvailable: slot.isAvailable === 1,
      }));
    }),

  // Lister les créneaux disponibles pour une semaine
  listWeek: publicProcedure
    .input(
      z.object({
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // Format YYYY-MM-DD
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Calculer la date de fin (7 jours après)
      const startDate = new Date(input.startDate);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 7);

      const endDateStr = endDate.toISOString().split("T")[0];

      // Récupérer tous les créneaux pour cette semaine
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

      // Grouper par date
      const groupedByDate: Record<string, typeof slots> = {};
      slots.forEach((slot) => {
        const date = slot.startTime.split(" ")[0];
        if (!groupedByDate[date]) {
          groupedByDate[date] = [];
        }
        groupedByDate[date].push(slot);
      });

      return Object.entries(groupedByDate).map(([date, daySlots]) => ({
        date,
        slots: daySlots.map((slot) => ({
          id: slot.id,
          startTime: slot.startTime,
          endTime: slot.endTime,
          isAvailable: slot.isAvailable === 1,
        })),
      }));
    }),

  // Réserver un créneau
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

      // Vérifier que le créneau existe et est disponible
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

      // Créer la réservation
      const booking = await db.insert(appointmentBookings).values({
        slotId: input.slotId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        subject: input.subject,
        status: "pending",
      });

      // Marquer le créneau comme non disponible
      await db
        .update(appointmentSlots)
        .set({ isAvailable: 0, appointmentId: booking.insertId })
        .where(eq(appointmentSlots.id, input.slotId));

      return {
        success: true,
        bookingId: booking.insertId,
        message: "Réservation créée avec succès",
      };
    }),

  // Confirmer une réservation
  confirm: publicProcedure
    .input(
      z.object({
        bookingId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Mettre à jour le statut de la réservation
      await db
        .update(appointmentBookings)
        .set({ status: "confirmed", confirmedAt: new Date().toISOString() })
        .where(eq(appointmentBookings.id, input.bookingId));

      return {
        success: true,
        message: "Réservation confirmée",
      };
    }),

  // Annuler une réservation
  cancel: publicProcedure
    .input(
      z.object({
        bookingId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Récupérer la réservation
      const booking = await db
        .select()
        .from(appointmentBookings)
        .where(eq(appointmentBookings.id, input.bookingId));

      if (booking.length === 0) {
        throw new Error("Réservation non trouvée");
      }

      // Mettre à jour le statut
      await db
        .update(appointmentBookings)
        .set({ status: "cancelled", cancelledAt: new Date().toISOString() })
        .where(eq(appointmentBookings.id, input.bookingId));

      // Libérer le créneau
      await db
        .update(appointmentSlots)
        .set({ isAvailable: 1, appointmentId: null })
        .where(eq(appointmentSlots.id, booking[0].slotId));

      return {
        success: true,
        message: "Réservation annulée",
      };
    }),

  // Lister les réservations (admin)
  listBookings: protectedProcedure
    .input(
      z.object({
        status: z.enum(["pending", "confirmed", "cancelled"]).optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Vérifier que l'utilisateur est admin
      if (ctx.user.role !== "admin") {
        throw new Error("Accès refusé");
      }

      let query = db.select().from(appointmentBookings);

      if (input.status) {
        query = query.where(eq(appointmentBookings.status, input.status));
      }

      const bookings = await query.orderBy(appointmentBookings.createdAt);

      return bookings;
    }),
});
