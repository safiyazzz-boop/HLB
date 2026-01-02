import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { scheduleReminder } from "./reminderService";

export const remindersRouter = router({
  scheduleMasterclassReminder: publicProcedure
    .input(z.object({
      email: z.string().email(),
      firstName: z.string().min(1),
      masterclassTitle: z.string().min(1),
      masterclassDate: z.string().min(1),
      masterclassTime: z.string().min(1),
      zoomLink: z.string().url(),
    }))
    .mutation(async ({ input }) => {
      try {
        const eventDateTime = new Date(`${input.masterclassDate}T${input.masterclassTime}`);
        const reminderTime = new Date(eventDateTime.getTime() - 24 * 60 * 60 * 1000);

        scheduleReminder({
          type: "masterclass",
          email: input.email,
          firstName: input.firstName,
          eventTitle: input.masterclassTitle,
          eventDate: input.masterclassDate,
          eventTime: input.masterclassTime,
          eventLink: input.zoomLink,
          scheduledFor: reminderTime,
        });

        return { success: true, reminderScheduledFor: reminderTime.toISOString() };
      } catch (error) {
        console.error("[Reminders] Failed to schedule masterclass reminder:", error);
        throw error;
      }
    }),

  scheduleAppointmentReminder: publicProcedure
    .input(z.object({
      email: z.string().email(),
      firstName: z.string().min(1),
      appointmentDate: z.string().min(1),
      appointmentTime: z.string().min(1),
      teamsLink: z.string().url(),
    }))
    .mutation(async ({ input }) => {
      try {
        const eventDateTime = new Date(`${input.appointmentDate}T${input.appointmentTime}`);
        const reminderTime = new Date(eventDateTime.getTime() - 24 * 60 * 60 * 1000);

        scheduleReminder({
          type: "appointment",
          email: input.email,
          firstName: input.firstName,
          eventTitle: "Rendez-vous exploratoire",
          eventDate: input.appointmentDate,
          eventTime: input.appointmentTime,
          eventLink: input.teamsLink,
          scheduledFor: reminderTime,
        });

        return { success: true, reminderScheduledFor: reminderTime.toISOString() };
      } catch (error) {
        console.error("[Reminders] Failed to schedule appointment reminder:", error);
        throw error;
      }
    }),
});
