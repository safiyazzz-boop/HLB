import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function generateSlots() {
  // Parser la DATABASE_URL
  const dbUrl = new URL(process.env.DATABASE_URL);
  const connection = await mysql.createConnection({
    host: dbUrl.hostname,
    user: dbUrl.username,
    password: dbUrl.password,
    database: dbUrl.pathname.slice(1),
    ssl: {
      rejectUnauthorized: false,
    },
  });

  try {
    // Vider les créneaux existants
    await connection.execute('DELETE FROM appointment_slots');
    console.log('✅ Créneaux existants supprimés');

    const start = new Date('2026-01-01');
    const end = new Date('2026-12-31');

    let current = new Date(start);
    let count = 0;

    while (current <= end) {
      const day = current.getDay(); // 0=dimanche, 1=lundi...

      const hours = [];
      if (day === 1 || day === 2 || day === 4) { // Lundi, mardi, jeudi
        hours.push(...[9, 10, 11, 12, 13, 14]);
      } else if (day === 5) { // Vendredi
        hours.push(...[9, 10, 11, 15, 16, 17]);
      }

      for (const hour of hours) {
        const startTime = new Date(current);
        startTime.setHours(hour, 0, 0, 0);

        const endTime = new Date(startTime);
        endTime.setHours(hour + 1, 0, 0, 0);

        await connection.execute(
          'INSERT INTO appointment_slots (start_time, end_time, is_available) VALUES (?, ?, 1)',
          [startTime, endTime]
        );
        count++;
      }

      current.setDate(current.getDate() + 1);
    }

    console.log(`✅ ${count} créneaux RDV générés pour 2026 !`);
  } catch (error) {
    console.error('❌ Erreur lors de la génération des créneaux:', error);
  } finally {
    await connection.end();
  }
}

generateSlots();
