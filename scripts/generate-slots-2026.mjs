import { getDb } from '../server/db.ts';
import { appointmentSlots } from '../drizzle/schema.ts';
import { sql } from 'drizzle-orm';

const db = await getDb();

// Générer les créneaux pour 2026
const slots = [];

// Jours ouverts : lundi (1), mardi (2), jeudi (4), vendredi (5)
const openDays = [1, 2, 4, 5];

// Horaires
const mondayTuesdayThursdayHours = [
  { start: '09:00', end: '09:45' },
  { start: '10:00', end: '10:45' },
  { start: '11:00', end: '11:45' },
  { start: '13:30', end: '14:15' },
  { start: '14:30', end: '15:15' },
];

const fridayHours = [
  { start: '09:00', end: '09:45' },
  { start: '10:00', end: '10:45' },
  { start: '11:00', end: '11:45' },
  { start: '15:00', end: '15:45' },
  { start: '16:00', end: '16:45' },
  { start: '17:00', end: '17:45' },
];

// Générer pour 2026
const startDate = new Date('2026-01-01');
const endDate = new Date('2026-12-31');

for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
  const dayOfWeek = d.getDay();
  
  if (!openDays.includes(dayOfWeek)) continue; // Passer les jours fermés
  
  const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
  const hours = dayOfWeek === 5 ? fridayHours : mondayTuesdayThursdayHours;
  
  for (const slot of hours) {
    slots.push({
      startTime: `${dateStr} ${slot.start}:00`,
      endTime: `${dateStr} ${slot.end}:00`,
      isAvailable: 1,
    });
  }
}

console.log(`Génération de ${slots.length} créneaux pour 2026...`);

// Insérer par batch de 100
const batchSize = 100;
for (let i = 0; i < slots.length; i += batchSize) {
  const batch = slots.slice(i, i + batchSize);
  await db.insert(appointmentSlots).values(batch).onDuplicateKeyUpdate({
    set: { isAvailable: 1 },
  });
  console.log(`✓ ${Math.min(i + batchSize, slots.length)} / ${slots.length}`);
}

console.log('✅ Génération complétée !');
process.exit(0);
