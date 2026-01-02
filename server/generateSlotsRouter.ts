import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { appointmentSlots } from "../drizzle/schema";

function generateAppointmentSlots() {
  const slots: Array<{
    startTime: string;
    endTime: string;
    isAvailable: number;
  }> = [];

  let currentDate = new Date("2026-01-02T00:00:00Z");
  const endDate = new Date("2026-07-02T00:00:00Z");

  while (currentDate < endDate) {
    const dayOfWeek = currentDate.getUTCDay();
    let timeSlots: Array<{ startHour: number; startMinute: number; endHour: number; endMinute: number }> = [];

    if (dayOfWeek === 1 || dayOfWeek === 2 || dayOfWeek === 4) {
      timeSlots = generateTimeSlots(9, 15);
    } else if (dayOfWeek === 5) {
      timeSlots = [...generateTimeSlots(9, 12), ...generateTimeSlots(15, 18)];
    }

    timeSlots.forEach(({ startHour, startMinute, endHour, endMinute }) => {
      const startTime = new Date(currentDate);
      startTime.setUTCHours(startHour, startMinute, 0, 0);

      const endTime = new Date(currentDate);
      endTime.setUTCHours(endHour, endMinute, 0, 0);

      const formatDateTime = (date: Date): string => {
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, "0");
        const day = String(date.getUTCDate()).padStart(2, "0");
        const hours = String(date.getUTCHours()).padStart(2, "0");
        const minutes = String(date.getUTCMinutes()).padStart(2, "0");
        const seconds = String(date.getUTCSeconds()).padStart(2, "0");
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      };

      slots.push({
        startTime: formatDateTime(startTime),
        endTime: formatDateTime(endTime),
        isAvailable: 1,
      });
    });

    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return slots;
}

function generateTimeSlots(startHour: number, endHour: number) {
  const slots: Array<{ startHour: number; startMinute: number; endHour: number; endMinute: number }> = [];
  let currentHour = startHour;
  let currentMinute = 0;

  while (currentHour < endHour) {
    const nextMinute = currentMinute + 45;
    let nextHour = currentHour;

    if (nextMinute >= 60) {
      nextHour = currentHour + 1;
      const nextMinuteAdjusted = nextMinute - 60;

      if (nextHour <= endHour) {
        slots.push({
          startHour: currentHour,
          startMinute: currentMinute,
          endHour: nextHour,
          endMinute: nextMinuteAdjusted,
        });
      }
    } else {
      slots.push({
        startHour: currentHour,
        startMinute: currentMinute,
        endHour: nextHour,
        endMinute: nextMinute,
      });
    }

    currentMinute = nextMinute + 15;
    if (currentMinute >= 60) {
      currentHour = nextHour + 1;
      currentMinute = currentMinute - 60;
    } else {
      currentHour = nextHour;
    }
  }

  return slots;
}

export const generateSlotsRouter = router({
  generate: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    if (ctx.user.role !== "admin") {
      throw new Error("Accès refusé");
    }

    try {
      const slots = generateAppointmentSlots();
      console.log(`Génération de ${slots.length} créneaux...`);

      const batchSize = 100;
      for (let i = 0; i < slots.length; i += batchSize) {
        const batch = slots.slice(i, i + batchSize);
        await db.insert(appointmentSlots).values(batch);
        console.log(`Inséré ${Math.min(i + batchSize, slots.length)}/${slots.length} créneaux`);
      }

      return {
        success: true,
        count: slots.length,
        message: `${slots.length} créneaux générés avec succès`,
      };
    } catch (error) {
      console.error("Erreur lors de la génération des créneaux:", error);
      throw error;
    }
  }),
});
