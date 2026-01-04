import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { sql } from 'drizzle-orm';

const pool = await mysql.createPool({
  connectionLimit: 1,
  uri: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true },
});

const db = drizzle(pool);

const result = await db.execute(sql`
  SELECT 
    MIN(start_time) AS min_start,
    MAX(start_time) AS max_start,
    COUNT(*) AS total,
    SUM(is_available = 1) AS available
  FROM appointment_slots
`);

console.log('DB Result:', JSON.stringify(result[0][0], null, 2));

const result2 = await db.execute(sql`
  SELECT COUNT(*) AS in_next_30_days
  FROM appointment_slots
  WHERE is_available = 1
    AND start_time >= NOW()
    AND start_time < DATE_ADD(NOW(), INTERVAL 30 DAY)
`);

console.log('In next 30 days:', JSON.stringify(result2[0][0], null, 2));

await pool.end();
process.exit(0);
