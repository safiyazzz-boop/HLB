import cron from "node-cron";
import { and, eq, gte, lt, isNull } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { appointments, appointmentSlots } from "../../../drizzle/schema";
import { sendNotificationEmail } from "../../email";

const BUSINESS_TZ = "America/Martinique";

function formatMartinikDateTime(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: BUSINESS_TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export function initAppointmentReminderCron(ctx: { db: any }) {
  cron.schedule("*/5 * * * *", async () => {
    const now = new Date();
    const from = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const to = new Date(from.getTime() + 5 * 60 * 1000);

    const pad = (n: number) => String(n).padStart(2, "0");
    const toMysqlDateTime = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    
    const fromStr = toMysqlDateTime(from);
    const toStr = toMysqlDateTime(to);

    console.log(`[AppointmentReminder] Cron running at ${now.toISOString()}, checking window [${fromStr}, ${toStr})`);

    try {
      const candidates = await ctx.db
        .select({
          appointmentId: appointments.id,
          email: appointments.email,
          name: appointments.name,
          slotStartTime: appointmentSlots.startTime,
          slotEndTime: appointmentSlots.endTime,
        })
        .from(appointments)
        .innerJoin(appointmentSlots, eq(appointments.slotId, appointmentSlots.id))
        .where(
          and(
            isNull(appointments.reminder24hSentAt),
            gte(appointmentSlots.startTime, fromStr),
            lt(appointmentSlots.startTime, toStr)
          )
        );

      console.log(`[AppointmentReminder] Found ${candidates.length} candidates for 24h reminder`);

      for (const a of candidates) {
        // 1) CLAIM atomique : marquer comme traité si pas déjà fait
        const res = await ctx.db
          .update(appointments)
          .set({ reminder24hSentAt: sql`NOW()` })
          .where(and(eq(appointments.id, a.appointmentId), isNull(appointments.reminder24hSentAt)));

        // Gérer les deux formes courantes de réponse Drizzle
        const rowsAffected =
          (res && typeof res === "object" && "rowsAffected" in res ? (res as any).rowsAffected : undefined) ??
          (Array.isArray(res) ? (res as any)[0]?.affectedRows : undefined);

        if (!rowsAffected) {
          console.log(`[AppointmentReminder] Appointment ${a.appointmentId} already claimed by another worker`);
          continue; // déjà claim par un autre run
        }

        try {
          const when = formatMartinikDateTime(new Date(a.slotStartTime));
          const subject = `Rappel : votre rendez-vous est dans 24h`;
          const html = `
            <p>Bonjour ${a.name ?? ""},</p>
            <p>Ceci est un rappel que votre rendez-vous est prévu le <b>${when}</b> (heure Martinique).</p>
            <p>À bientôt !</p>
          `;

          await sendNotificationEmail({
            to: [a.email],
            subject,
            html,
          });

          console.log(`[AppointmentReminder] Successfully sent reminder to ${a.email} for appointment ${a.appointmentId}`);
        } catch (err) {
          console.error(`[AppointmentReminder] Failed to send reminder for appointment ${a.appointmentId}:`, err);

          // 2) ROLLBACK : remettre à NULL pour retenter au prochain run
          await ctx.db
            .update(appointments)
            .set({ reminder24hSentAt: null })
            .where(eq(appointments.id, a.appointmentId));

          console.log(`[AppointmentReminder] Rolled back claim for appointment ${a.appointmentId}`);
        }
      }
    } catch (err) {
      console.error("[AppointmentReminder] Cron job failed:", err);
    }
  });
}
