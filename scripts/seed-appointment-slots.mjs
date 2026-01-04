import mysql from 'mysql2/promise';
import 'dotenv/config';

const SLOTS_BY_WEEKDAY = {
  1: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'], // Lundi
  2: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'], // Mardi
  3: [], // Mercredi → fermé
  4: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'], // Jeudi
  5: ['09:00', '10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00'], // Vendredi
  6: [], // Samedi → fermé
  0: [], // Dimanche → fermé
};

async function seedAppointmentSlots() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);

  try {
    console.log('🌱 Seeding appointment slots...');

    // Générer les créneaux pour les 30 prochains jours
    const today = new Date(2026, 0, 4); // 4 janvier 2026
    const slots = [];

    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dayOfWeek = date.getDay();
      const times = SLOTS_BY_WEEKDAY[dayOfWeek] || [];

      for (const time of times) {
        const [hours, minutes] = time.split(':');
        const startTime = new Date(date);
        startTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        const endTime = new Date(startTime);
        endTime.setHours(endTime.getHours() + 1);

        slots.push({
          startTime,
          endTime,
          isAvailable: 1,
        });
      }
    }

    // Insérer les créneaux
    const query = 'INSERT INTO appointment_slots (start_time, end_time, is_available) VALUES (?, ?, ?)';
    
    for (const slot of slots) {
      await connection.execute(query, [
        slot.startTime,
        slot.endTime,
        slot.isAvailable,
      ]);
    }

    console.log(`✅ Created ${slots.length} appointment slots`);
  } catch (error) {
    console.error('❌ Error seeding appointment slots:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedAppointmentSlots();
