import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function verifyDB() {
  const dbUrl = new URL(process.env.DATABASE_URL);
  const connection = await mysql.createConnection({
    host: dbUrl.hostname,
    user: dbUrl.username,
    password: dbUrl.password,
    database: dbUrl.pathname.slice(1),
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log('\n📊 === VÉRIFICATION DE LA BASE DE DONNÉES ===\n');

    // Vérifier les tables
    console.log('1️⃣  Tables existantes:');
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
    `);
    tables.forEach(t => console.log(`   ✅ ${t.TABLE_NAME}`));

    // Compter les créneaux
    console.log('\n2️⃣  Nombre de créneaux générés:');
    const [countSlots] = await connection.execute('SELECT COUNT(*) as total FROM appointment_slots');
    console.log(`   ✅ ${countSlots[0].total} créneaux`);

    // Afficher les 10 premiers créneaux
    console.log('\n3️⃣  Premiers créneaux (LIMIT 10):');
    const [slots] = await connection.execute(`
      SELECT id, start_time, end_time, is_available 
      FROM appointment_slots 
      LIMIT 10
    `);
    slots.forEach(slot => {
      console.log(`   ID ${slot.id}: ${slot.start_time} → ${slot.end_time} (Disponible: ${slot.is_available})`);
    });

    // Vérifier les horaires
    console.log('\n4️⃣  Vérification des horaires:');
    const [hourStats] = await connection.execute(`
      SELECT 
        HOUR(start_time) as hour,
        DAYNAME(start_time) as day,
        COUNT(*) as count
      FROM appointment_slots
      GROUP BY HOUR(start_time), DAYNAME(start_time)
      ORDER BY hour
    `);
    console.log('   Horaires par jour:');
    hourStats.forEach(stat => {
      console.log(`   - ${stat.day} ${stat.hour}h: ${stat.count} créneaux`);
    });

    // Compter les rendez-vous
    console.log('\n5️⃣  Nombre de rendez-vous réservés:');
    const [countAppts] = await connection.execute('SELECT COUNT(*) as total FROM appointments');
    console.log(`   ✅ ${countAppts[0].total} rendez-vous`);

    console.log('\n✅ === VÉRIFICATION COMPLÉTÉE ===\n');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await connection.end();
  }
}

verifyDB();
