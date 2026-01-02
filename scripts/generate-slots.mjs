import { sql } from 'drizzle-orm';
import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);

function generateAppointmentSlots() {
  const slots = [];
  let currentDate = new Date('2026-01-02T00:00:00Z');
  const endDate = new Date('2026-07-02T00:00:00Z');

  while (currentDate < endDate) {
    const dayOfWeek = currentDate.getUTCDay();
    let timeSlots = [];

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

      slots.push({
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        isAvailable: 1,
      });
    });

    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return slots;
}

function generateTimeSlots(startHour, endHour) {
  const slots = [];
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

async function main() {
  try {
    console.log('Génération des créneaux...');
    const slots = generateAppointmentSlots();
    console.log(`${slots.length} créneaux à insérer`);

    const batchSize = 100;
    for (let i = 0; i < slots.length; i += batchSize) {
      const batch = slots.slice(i, i + batchSize);
      const values = batch.map(s => [s.startTime, s.endTime, s.isAvailable]);
      
      await connection.query(
        'INSERT INTO appointment_slots (startTime, endTime, isAvailable) VALUES ?',
        [values]
      );
      console.log(`Inséré ${Math.min(i + batchSize, slots.length)}/${slots.length} créneaux`);
    }

    console.log('✅ Créneaux générés avec succès!');
    await connection.end();
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

main();
