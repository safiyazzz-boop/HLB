import mysql from 'mysql2/promise';

const pool = mysql.createPool(process.env.DATABASE_URL);
const conn = await pool.getConnection();

try {
  const [rows] = await conn.query('SHOW TABLES LIKE "__drizzle_migrations"');
  console.log('Migrations table exists:', rows.length > 0);
  
  if (rows.length > 0) {
    const [migrations] = await conn.query('SELECT * FROM __drizzle_migrations ORDER BY id DESC LIMIT 5');
    console.log('Recent migrations:', migrations);
  }
  
  // Check masterclasses columns
  const [columns] = await conn.query('SHOW COLUMNS FROM masterclasses');
  console.log('\nMasterclasses columns:');
  columns.forEach(col => console.log(`  - ${col.Field}: ${col.Type}`));
} finally {
  await conn.end();
}
