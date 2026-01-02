import { getDb } from "./db";
import { appointmentSlots } from "../drizzle/schema";

/**
 * Génère les créneaux disponibles pour les rendez-vous en heure de Martinique
 * Horaires :
 * - Lundi, Mardi, Jeudi : 9h-15h
 * - Vendredi : 9h-12h, 15h-18h
 * - Créneaux de 45 minutes avec 15 minutes de pause
 * À partir du 2 janvier 2026
 */

function generateAppointmentSlots() {
  const slots: Array<{
    startTime: string;
    endTime: string;
    isAvailable: number;
  }> = [];

  // Commencer le 2 janvier 2026
  let currentDate = new Date("2026-01-02T00:00:00Z");

  // Générer pour 6 mois (environ 26 semaines)
  const endDate = new Date("2026-07-02T00:00:00Z");

  while (currentDate < endDate) {
    const dayOfWeek = currentDate.getUTCDay(); // 0 = Dimanche, 1 = Lundi, ..., 6 = Samedi

    let timeSlots: Array<{
      startHour: number;
      startMinute: number;
      endHour: number;
      endMinute: number;
    }> = [];

    if (dayOfWeek === 1 || dayOfWeek === 2 || dayOfWeek === 4) {
      // Lundi, Mardi, Jeudi : 9h-15h
      timeSlots = generateTimeSlots(9, 15);
    } else if (dayOfWeek === 5) {
      // Vendredi : 9h-12h et 15h-18h
      timeSlots = [
        ...generateTimeSlots(9, 12),
        ...generateTimeSlots(15, 18),
      ];
    }
    // Dimanche et Samedi : pas de créneaux

    // Ajouter les créneaux pour ce jour
    timeSlots.forEach(({ startHour, startMinute, endHour, endMinute }) => {
      const startTime = new Date(currentDate);
      startTime.setUTCHours(startHour, startMinute, 0, 0);

      const endTime = new Date(currentDate);
      endTime.setUTCHours(endHour, endMinute, 0, 0);

      const formatDateTime = (date: Date): string => {
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');
        const hours = String(date.getUTCHours()).padStart(2, '0');
        const minutes = String(date.getUTCMinutes()).padStart(2, '0');
        const seconds = String(date.getUTCSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      };

      slots.push({
        startTime: formatDateTime(startTime),
        endTime: formatDateTime(endTime),
        isAvailable: 1,
      });
    });

    // Passer au jour suivant
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return slots;
}

function generateTimeSlots(
  startHour: number,
  endHour: number
): Array<{
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
}> {
  const slots: Array<{
    startHour: number;
    startMinute: number;
    endHour: number;
    endMinute: number;
  }> = [];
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

    // Ajouter 15 minutes de pause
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

async function main() {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    console.log("Génération des créneaux disponibles...");
    const slots = generateAppointmentSlots();
    console.log(`${slots.length} créneaux générés`);

    // Insérer dans la base de données par batch de 100
    const batchSize = 100;
    for (let i = 0; i < slots.length; i += batchSize) {
      const batch = slots.slice(i, i + batchSize);
      await db.insert(appointmentSlots).values(batch);
      console.log(`Inséré ${Math.min(i + batchSize, slots.length)}/${slots.length} créneaux`);
    }

    console.log("✅ Créneaux insérés avec succès !");
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur lors de la génération des créneaux :", error);
    process.exit(1);
  }
}

main();
