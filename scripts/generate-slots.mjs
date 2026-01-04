import { db } from '../server/db.ts';
import { appointmentSlots } from '../drizzle/schema.ts';

// Horaires Martinique (UTC-4)
// Lundi, Mardi, Jeudi: 9h-15h
// Vendredi: 9h-12h et 15h-18h
// Créneaux de 45 minutes avec 15 minutes de pause

const SLOT_DURATION = 45; // minutes
const BREAK_DURATION = 15; // minutes
const START_DATE = new Date('2026-01-02'); // Vendredi 2 janvier 2026

function getWorkingHours(dayOfWeek) {
  // dayOfWeek: 0 = dimanche, 1 = lundi, ..., 5 = vendredi, 6 = samedi
  // end = heure limite où un créneau de 45min peut COMMENCER
  // Pour 15h: end = 15.75 (15h45) pour que le créneau 15h00-15h45 rentre
  switch (dayOfWeek) {
    case 1: // Lundi
    case 2: // Mardi
    case 4: // Jeudi
      return [{ start: 9, end: 15.75 }]; // Permet 15h00-15h45
    case 5: // Vendredi
      return [
        { start: 9, end: 12.75 }, // Permet 12h00-12h45
        { start: 15, end: 18.75 }, // Permet 18h00-18h45
      ];
    default:
      return []; // Fermé
  }
}

async function generateSlots() {
  const slots = [];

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
  return slots;
}

const slots = await generateSlots();
console.log(`\n🎉 ${slots.length} créneaux générés avec succès !`);
console.log(`Premiers créneaux: ${JSON.stringify(slots.slice(0, 3), null, 2)}`);
