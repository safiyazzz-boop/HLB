import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { appointmentSlots } from './drizzle/schema.ts';
// Note: This will be transpiled at runtime

// Créer la connexion
const poolConnection = await mysql.createPool({
  connectionLimit: 1,
  uri: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true },
});

const db = drizzle(poolConnection);

console.log('🔄 Génération des créneaux 2026...');

// Vider la table
await db.delete(appointmentSlots);

const slots = [];
const startDate = new Date();
startDate.setHours(0, 0, 0, 0);
const endDate = new Date(startDate);
endDate.setDate(endDate.getDate() + 365); // 1 an à partir d'aujourd'hui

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

// Insérer les créneaux un par un (plus robuste)
let inserted = 0;
for (const slot of slots) {
  await db.insert(appointmentSlots).values({
    startTime: slot.startTime,
    endTime: slot.endTime,
    isAvailable: slot.isAvailable,
  });
  inserted++;
  if (inserted % 100 === 0) {
    console.log(`✅ ${inserted} / ${slots.length} créneaux insérés`);
  }
}

console.log(`\n✅ Total de créneaux générés : ${inserted}`);

await poolConnection.end();
process.exit(0);
