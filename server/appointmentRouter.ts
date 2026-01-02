import { router, publicProcedure } from './_core/trpc';
import { z } from 'zod';
import { getDb } from './db'; // Adapte si ton chemin est différent
import { appointmentSlots, appointmentBookings } from '../drizzle/schema'; // Adapte si nécessaire
import nodemailer from 'nodemailer';
import { and, eq, gte, lt, sql } from 'drizzle-orm';
import { formatInTimeZone } from 'date-fns-tz';

export const appointmentRouter = router({
  getAvailableDates: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');
    
    const today = new Date();
    const future = new Date(today);
    future.setDate(future.getDate() + 30);

    const rows = await db
      .selectDistinct({ date: sql`DATE(${appointmentSlots.start_time})` })
      .from(appointmentSlots)
      .where(
        and(
          eq(appointmentSlots.is_available, 1),
          gte(appointmentSlots.start_time, today),
          lt(appointmentSlots.start_time, future)
        )
      )
      .orderBy(sql`date`);

    return { dates: rows.map((r: any) => r.date.toISOString().slice(0, 10)) };
  }),

  getAvailableSlots: publicProcedure
    .input(z.object({ date: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const rows = await db
        .select({
          id: appointmentSlots.id,
          startTime: appointmentSlots.start_time,
          endTime: appointmentSlots.end_time,
        })
        .from(appointmentSlots)
        .where(
          and(
            eq(sql`DATE(${appointmentSlots.start_time})`, input.date),
            eq(appointmentSlots.is_available, 1)
          )
        )
        .orderBy(appointmentSlots.start_time);

      return {
        slots: rows.map((row: any) => ({
          id: row.id,
          startTime: row.startTime.toISOString(),
          endTime: row.endTime.toISOString(),
        })),
      };
    }),

  book: publicProcedure
    .input(z.object({
      slotId: z.number(),
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      subject: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      return await db.transaction(async (tx: any) => {
        const [slot] = await tx
          .select()
          .from(appointmentSlots)
          .where(and(eq(appointmentSlots.id, input.slotId), eq(appointmentSlots.is_available, 1)))
          .for('update');

        if (!slot) throw new Error('Ce créneau n\'est plus disponible');

        await tx.insert(appointmentBookings).values({
          slot_id: input.slotId,
          first_name: input.firstName,
          last_name: input.lastName,
          email: input.email,
          phone: input.phone,
          subject: input.subject || null,
          payment_status: 'pending',
        });

        await tx.update(appointmentSlots)
          .set({ is_available: 0 })
          .where(eq(appointmentSlots.id, input.slotId));

        // Format heure Martinique pour l'email
        const dateStr = formatInTimeZone(slot.start_time, 'America/Martinique', 'dd/MM/yyyy');
        const timeStr = formatInTimeZone(slot.start_time, 'America/Martinique', 'HH:mm');

        // Envoi email via Nodemailer (LWS SMTP)
        const transporter = nodemailer.createTransport({
          host: 'mail.highlevel.business', // Ton domaine LWS
          port: 587,
          secure: false, // STARTTLS
          auth: {
            user: process.env.EMAIL_USER || 'direction@highlevel.business',
            pass: process.env.EMAIL_PASS, // Obligatoire : mot de passe dans .env
          },
          tls: {
            rejectUnauthorized: false,
          },
        });

        await transporter.sendMail({
          from: process.env.EMAIL_USER || 'direction@highlevel.business',
          to: 'direction@highlevel.business',
          cc: 'samantha@highlevel.business',
          subject: 'Nouvelle réservation de rendez-vous',
          text: `Nouvelle pré-réservation de rendez-vous

Nom : ${input.lastName.toUpperCase()} ${input.firstName}
Email : ${input.email}
Téléphone : ${input.phone}
Date/Heure : ${dateStr} à ${timeStr}
Sujet : ${input.subject || 'Non précisé'}

Veuillez envoyer le lien de paiement sécurisé à cette personne.`,
        });

        return { success: true };
      });
    }),
});
