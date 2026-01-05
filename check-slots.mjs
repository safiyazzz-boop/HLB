import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function checkSlots() {
  const dbUrl = new URL(process.env.DATABASE_URL);
  const connection = await mysql.createConnection({
    host: dbUrl.hostname,
    user: dbUrl.username,
    password: dbUrl.password,
    database: dbUrl.pathname.slice(1),
    ssl: { rejectUnauthorized: false },
  });

  try {
    const [rows] = await connection.execute('SELECT COUNT(*) as total FROM appointment_slots');
    console.log(`✅ Total créneaux: ${rows[0].total}`);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await connection.end();
  }
}

checkSlots();
