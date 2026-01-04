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

    // Décalage Martinique : UTC-4 (donc +4 heures pour convertir Martinique → UTC)
    const MARTINIQUE_OFFSET_HOURS = 4;

    while (current <= end) {
      const day = current.getDay(); // 0=dimanche, 1=lundi...

      const hours = [];
      if (day === 1 || day === 2 || day === 4) { // Lundi, mardi, jeudi
        hours.push(...[9, 10, 11, 12, 13, 14]);
      } else if (day === 5) { // Vendredi
        hours.push(...[9, 10, 11, 15, 16, 17]);
      }

      for (const hour of hours) {
        // Créer un slot à l'heure Martinique demandée
        const startTime = new Date(current);
        startTime.setHours(hour, 0, 0, 0);

        // Convertir en UTC en ajoutant le décalage Martinique
        const startTimeUTC = new Date(startTime.getTime() + MARTINIQUE_OFFSET_HOURS * 60 * 60 * 1000);

        const endTime = new Date(startTimeUTC);
        endTime.setHours(endTime.getHours() + 1, 0, 0, 0);

        // Formater les dates en MySQL DATETIME string
        const formatDateTime = (date) => {
          const pad = (n) => String(n).padStart(2, '0');
          return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
        };

        await connection.execute(
          'INSERT INTO appointment_slots (start_time, end_time, is_available) VALUES (?, ?, 1)',
          [formatDateTime(startTimeUTC), formatDateTime(endTime)]
        );
        count++;
      }

      current.setDate(current.getDate() + 1);
    }

    console.log(`✅ ${count} créneaux RDV générés pour 2026 en UTC (Martinique UTC-4) !`);
  } catch (error) {
    console.error('❌ Erreur lors de la génération des créneaux:', error);
  } finally {
    await connection.end();
  }
}

generateSlots();
