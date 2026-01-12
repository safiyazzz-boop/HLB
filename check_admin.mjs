import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const [rows] = await connection.execute("SELECT id, email, name, email_verified, last_login_at, created_at FROM admin_accounts WHERE email = 'samantha@highlevel.business'");
console.log('Résultat:');
console.log(JSON.stringify(rows, null, 2));
await connection.end();
