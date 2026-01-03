import mysql from 'mysql2/promise';

const connection = await mysql.createConnection(process.env.DATABASE_URL);

// Supprimer les données existantes
await connection.execute('DELETE FROM masterclass_registrations');
await connection.execute('DELETE FROM masterclasses');

// Insérer les masterclass
await connection.execute(
  `INSERT INTO masterclasses (title, date, price_ht, places_total, places_available) VALUES (?, ?, ?, ?, ?)`,
  [
    'Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?',
    new Date('2026-01-11T10:00:00Z'),
    '49.00',
    20,
    20,
  ]
);

await connection.execute(
  `INSERT INTO masterclasses (title, date, price_ht, places_total, places_available) VALUES (?, ?, ?, ?, ?)`,
  [
    'Optimiser sa rémunération et préparer l\'avenir avec une holding',
    new Date('2026-01-18T10:00:00Z'),
    '49.00',
    20,
    20,
  ]
);

console.log('✅ Masterclass seeded successfully!');
await connection.end();
