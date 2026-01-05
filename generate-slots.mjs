import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { sql } from 'drizzle-orm';

// Créer la connexion
const poolConnection = await mysql.createPool({
  connectionLimit: 1,
  uri: process.env.DATABASE_URL,
  ssl: 'amazon',
});

const db = drizzle(poolConnection);

console.log('🔄 Génération des créneaux 2026...');

// Vider la table
await db.execute(sql`TRUNCATE TABLE appointment_slots`);

const slots = [];
const startDate = new Date('2026-01-01');
const endDate = new Date('2026-12-31');

let currentDate = new Date(startDate);

while (currentDate <= endDate) {
  const dayOfWeek = currentDate.getDay(); // 0=dimanche, 1=lundi, etc.
  
  // Lundi (1), Mardi (2), Jeudi (4) : 9h-14h
  if ([1, 2, 4].includes(dayOfWeek)) {
    for (let hour = 9; hour <= 14; hour++) {
      const startTime = new Date(currentDate);
      startTime.setHours(hour, 0, 0, 0);
      const endTime = new Date(startTime);
      endTime.setHours(hour + 1, 0, 0, 0);
      
      slots.push({
        startTime,
        endTime,
        isAvailable: 1,
      });
    }
  }
  
  // Vendredi (5) : 9h-11h et 15h-17h
  if (dayOfWeek === 5) {
    for (let hour = 9; hour <= 11; hour++) {
      const startTime = new Date(currentDate);
      startTime.setHours(hour, 0, 0, 0);
      const endTime = new Date(startTime);
      endTime.setHours(hour + 1, 0, 0, 0);
      
      slots.push({
        startTime,
        endTime,
        isAvailable: 1,
      });
    }
    
    for (let hour = 15; hour <= 17; hour++) {
      const startTime = new Date(currentDate);
      startTime.setHours(hour, 0, 0, 0);
      const endTime = new Date(startTime);
      endTime.setHours(hour + 1, 0, 0, 0);
      
      slots.push({
        startTime,
        endTime,
        isAvailable: 1,
      });
    }
  }
  
  currentDate.setDate(currentDate.getDate() + 1);
}

console.log(`Total slots to insert: ${slots.length}`);

// Insérer les créneaux par batch
const batchSize = 100;
for (let i = 0; i < slots.length; i += batchSize) {
  const batch = slots.slice(i, i + batchSize);
  await db.execute(
    sql`INSERT IGNORE INTO appointment_slots (start_time, end_time, is_available) VALUES ${sql.raw(
      batch.map(() => '(?, ?, ?)').join(','),
      batch.flatMap(s => [s.startTime, s.endTime, s.isAvailable])
    )}`
  );
  console.log(`✅ ${Math.min(i + batchSize, slots.length)} / ${slots.length} créneaux insérés`);
}

// Vérifier le nombre de créneaux
const result = await db.execute(sql`SELECT COUNT(*) as total FROM appointment_slots`);
console.log(`\n✅ Total de créneaux générés : ${result[0][0].total}`);

process.exit(0);
