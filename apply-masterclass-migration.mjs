import mysql from 'mysql2/promise';

const pool = mysql.createPool(process.env.DATABASE_URL);
const conn = await pool.getConnection();

try {
  console.log('🔍 Checking existing columns in masterclasses table...');
  const [columns] = await conn.query('SHOW COLUMNS FROM masterclasses');
  const columnNames = columns.map(c => c.Field);
  console.log('Existing columns:', columnNames);
  
  // Add missing columns
  const missingColumns = [];
  if (!columnNames.includes('hour')) missingColumns.push('hour');
  if (!columnNames.includes('timezone')) missingColumns.push('timezone');
  if (!columnNames.includes('teams_link')) missingColumns.push('teams_link');
  if (!columnNames.includes('updated_at')) missingColumns.push('updated_at');
  
  if (missingColumns.length > 0) {
    console.log(`\n📝 Adding missing columns: ${missingColumns.join(', ')}`);
    
    if (missingColumns.includes('hour')) {
      await conn.query('ALTER TABLE masterclasses ADD COLUMN hour VARCHAR(50) NOT NULL DEFAULT "10h00"');
      console.log('✓ Added hour column');
    }
    
    if (missingColumns.includes('timezone')) {
      await conn.query('ALTER TABLE masterclasses ADD COLUMN timezone VARCHAR(100) NOT NULL DEFAULT "UTC-4, heure de Martinique"');
      console.log('✓ Added timezone column');
    }
    
    if (missingColumns.includes('teams_link')) {
      await conn.query('ALTER TABLE masterclasses ADD COLUMN teams_link VARCHAR(500)');
      console.log('✓ Added teams_link column');
    }
    
    if (missingColumns.includes('updated_at')) {
      await conn.query('ALTER TABLE masterclasses ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
      console.log('✓ Added updated_at column');
    }
  } else {
    console.log('✓ All columns already exist');
  }
  
  // Insert or update masterclasses
  console.log('\n📚 Inserting masterclasses...');
  
  const masterclasses = [
    {
      title: 'Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?',
      date: '2026-01-11 10:00:00',
      hour: '10:00',
      timezone: 'UTC-4, heure de Martinique',
      teamsLink: 'https://teams.live.com/meet/9339137476130?p=DYvTcDOuEIOjyiW4Vr',
      priceHt: 49.00
    },
    {
      title: 'Optimiser sa rémunération et préparer l\'avenir avec une holding',
      date: '2026-01-18 10:00:00',
      hour: '10:00',
      timezone: 'UTC-4, heure de Martinique',
      teamsLink: 'https://teams.live.com/meet/9397281704502?p=1YvhNgRsRBdMjsf5bP',
      priceHt: 49.00
    }
  ];
  
  for (const mc of masterclasses) {
    await conn.query(
      `INSERT INTO masterclasses (title, date, hour, timezone, teams_link, price_ht, places_total, places_available)
       VALUES (?, ?, ?, ?, ?, ?, 20, 20)
       ON DUPLICATE KEY UPDATE
       hour = VALUES(hour),
       timezone = VALUES(timezone),
       teams_link = VALUES(teams_link),
       date = VALUES(date)`,
      [mc.title, mc.date, mc.hour, mc.timezone, mc.teamsLink, mc.priceHt]
    );
    console.log(`✓ Inserted/updated: ${mc.title.substring(0, 50)}...`);
  }
  
  console.log('\n✅ Migration complete!');
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
} finally {
  await conn.end();
}
