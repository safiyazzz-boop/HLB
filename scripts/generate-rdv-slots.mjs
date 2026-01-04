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

    // Helper pour convertir une date UTC en string MySQL
    function toMysqlDateTimeUTC(d) {
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    }

    let count = 0;

    // Générer les créneaux pour chaque jour de 2026
    for (let month = 1; month <= 12; month++) {
      for (let day = 1; day <= 31; day++) {
        // Créer une date UTC pour ce jour
        const dateUtc = new Date(Date.UTC(2026, month - 1, day, 0, 0, 0));
        
        // Vérifier que le jour existe dans ce mois
        if (dateUtc.getUTCMonth() !== month - 1) break;
        
        const dayOfWeek = dateUtc.getUTCDay(); // 0=dimanche, 1=lundi...
        
        let hoursToGenerate = [];
        if (dayOfWeek === 1 || dayOfWeek === 2 || dayOfWeek === 4) { // Lundi, mardi, jeudi
          hoursToGenerate = [9, 10, 11, 12, 13, 14];
        } else if (dayOfWeek === 5) { // Vendredi
          hoursToGenerate = [9, 10, 11, 15, 16, 17];
        }
        
        // Pour chaque heure Martinique, créer le slot UTC correspondant
        for (const hourMTQ of hoursToGenerate) {
          // hourMTQ: 9..15 (heure Martinique)
          // UTC = MTQ + 4
          const hourUTC = hourMTQ + 4;
          
          // Créer les instants UTC directement
          const startUtc = new Date(Date.UTC(2026, month - 1, day, hourUTC, 0, 0));
          const endUtc = new Date(Date.UTC(2026, month - 1, day, hourUTC + 1, 0, 0));
          
          const startTime = toMysqlDateTimeUTC(startUtc);
          const endTime = toMysqlDateTimeUTC(endUtc);
          
          await connection.execute(
            'INSERT INTO appointment_slots (start_time, end_time, is_available) VALUES (?, ?, 1)',
            [startTime, endTime]
          );
          count++;
        }
      }
    }

    console.log(`✅ ${count} créneaux RDV générés pour 2026 en UTC (Martinique UTC-4) !`);
    console.log('📝 Vérification : un slot "09:00 Martinique" est stocké "13:00 UTC"');
  } catch (error) {
    console.error('❌ Erreur lors de la génération des créneaux:', error);
  } finally {
    await connection.end();
  }
}

generateSlots();
