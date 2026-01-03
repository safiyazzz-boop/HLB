import mysql from 'mysql2/promise';

try {
  const pool = mysql.createPool(process.env.DATABASE_URL);
  const conn = await pool.getConnection();
  
  const [columns] = await conn.query('SHOW COLUMNS FROM masterclasses');
  console.log('Columns:', columns.map(c => c.Field).join(', '));
  
  await conn.end();
  await pool.end();
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}
