import { db } from './server/db.ts';
import { appointmentSlots } from './drizzle/schema.ts';
import { sql } from 'drizzle-orm';

async function addMissing15hSlots() {
  const slots = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Générer pour 30 jours
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + i);
    
    const dayOfWeek = date.getDay();
    
    // Lundi(1), Mardi(2), Jeudi(4)
    if (dayOfWeek === 1 || dayOfWeek === 2 || dayOfWeek === 4) {
      // 15h Martinique = 19:00 UTC
      const startTime = new Date(date);
      startTime.setUTCHours(19, 0, 0, 0);
      
      const endTime = new Date(startTime);
      endTime.setUTCMinutes(45);
      
      slots.push({
        startTime: startTime.toISOString().slice(0, 19).replace('T', ' '),
        endTime: endTime.toISOString().slice(0, 19).replace('T', ' '),
        isAvailable: true,
      });
    }
  }

  console.log(`📅 Ajout de ${slots.length} slots 15h manquants...`);
  
  // Insérer avec INSERT IGNORE (ou ON DUPLICATE KEY UPDATE)
  for (const slot of slots) {
    try {
      await db.insert(appointmentSlots).values({
        startTime: slot.startTime,
        endTime: slot.endTime,
        isAvailable: slot.isAvailable,
      }).onConflictDoNothing();
      
      console.log(`✅ ${slot.startTime}`);
    } catch (err) {
      console.log(`⚠️  ${slot.startTime} - ${err.message}`);
    }
  }

  console.log(`\n🎉 Slots 15h ajoutés avec succès !`);
}

await addMissing15hSlots();
