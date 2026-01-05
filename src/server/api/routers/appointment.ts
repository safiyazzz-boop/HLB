import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '@/server/api/trpc';
import { and, eq } from 'drizzle-orm';
import { appointmentSlots, appointments } from '@/server/db/schema';
import { sendNotificationEmail } from '@/server/email';

export const appointmentRouter = createTRPCRouter({
  getAvailableSlots: publicProcedure.query(async ({ ctx }) => {
    return await ctx.db
      .select({
        id: appointmentSlots.id,
        startTime: appointmentSlots.startTime,
        endTime: appointmentSlots.endTime,
      })
      .from(appointmentSlots)
      .where(eq(appointmentSlots.isAvailable, 1))
      .orderBy(appointmentSlots.startTime);
  }),

  bookAppointment: publicProcedure
    .input(
      z.object({
        slotId: z.number(),
        name: z.string().min(1),
        email: z.string().email(),
        message: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Vérifie et marque le créneau indisponible
      const updated = await ctx.db
        .update(appointmentSlots)
        .set({ isAvailable: 0 })
        .where(and(eq(appointmentSlots.id, input.slotId), eq(appointmentSlots.isAvailable, 1)))
        .returning();

      if (updated.length === 0) {
        throw new Error('Créneau non disponible');
      }

      // Récupère le créneau pour l'email
      const slot = updated[0];

      // Enregistre le RDV
      await ctx.db.insert(appointments).values({
        slotId: input.slotId,
        name: input.name,
        email: input.email,
        message: input.message,
      });

      // Envoie l'email
      await sendNotificationEmail(
        `Nouveau RDV - ${input.name}`,
        `Nouveau rendez-vous :\nNom: ${input.name}\nEmail: ${input.email}\nCréneau: ${slot.startTime}\nMessage: ${input.message || 'Aucun'}`,
        `<h2>Nouveau rendez-vous</h2><ul><li>Nom: ${input.name}</li><li>Email: ${input.email}</li><li>Créneau: ${slot.startTime}</li><li>Message: ${input.message || 'Aucun'}</li></ul><p>Envoyer le lien de paiement.</p>`
      );

      return { success: true };
    }),
});
