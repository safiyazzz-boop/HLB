import { getDb } from '../server/db';
import { appointmentSlots } from '../drizzle/schema';

// Horaires Martinique (UTC-4)
// Lundi, Mardi, Jeudi: 9h-12h (9h, 10h, 11h, 12h) + 15h
// Vendredi: 9h-12h (9h, 10h, 11h, 12h) + 15h
// Créneaux de 45 minutes avec 15 minutes de pause

const SLOT_DURATION = 45; // minutes
const BREAK_DURATION = 15; // minutes
const START_DATE = new Date('2026-01-02'); // Vendredi 2 janvier 2026

function getWorkingHours(dayOfWeek: number): { start: number; end: number }[] {
  // dayOfWeek: 0 = dimanche, 1 = lundi, ..., 5 = vendredi, 6 = samedi
  switch (dayOfWeek) {
    case 1: // Lundi
    case 2: // Mardi
    case 4: // Jeudi
      return [
        { start: 9, end: 12 },
        { start: 15, end: 16 }, // 15h00 - 15h45 (un seul créneau)
      ];
    case 5: // Vendredi
      return [
        { start: 9, end: 12 },
        { start: 15, end: 16 }, // 15h00 - 15h45 (un seul créneau)
      ];
    default:
      return []; // Fermé
  }
}

async function generateSlots() {
  const db = getDb();
  const slots: Array<{ startTime: Date; endTime: Date }> = [];

  let currentDate = new Date(START_DATE);
  currentDate.setUTCHours(0, 0, 0, 0);

  // Générer les créneaux pour 12 mois (365 jours)
  for (let i = 0; i < 365; i++) {
    const dayOfWeek = currentDate.getDay();
    const workingHours = getWorkingHours(dayOfWeek);

    for (const period of workingHours) {
      let currentHour = period.start;

      while (currentHour + SLOT_DURATION / 60 <= period.end) {
        const startTime = new Date(currentDate);
        startTime.setUTCHours(currentHour, 0, 0, 0);

        const endTime = new Date(startTime);
        endTime.setUTCMinutes(endTime.getUTCMinutes() + SLOT_DURATION);

        slots.push({ startTime, endTime });

        currentHour += (SLOT_DURATION + BREAK_DURATION) / 60;
      }
    }

    // Passer au jour suivant
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  console.log(`📅 Génération de ${slots.length} créneaux...`);

  // Insérer les créneaux par batch de 100
  for (let i = 0; i < slots.length; i += 100) {
    const batch = slots.slice(i, i + 100);
    await db.insert(appointmentSlots).values(batch);
    console.log(`✅ ${Math.min(i + 100, slots.length)}/${slots.length} créneaux insérés`);
  }

  console.log(`\n🎉 ${slots.length} créneaux générés avec succès !`);
}

generateSlots().catch(console.error);
