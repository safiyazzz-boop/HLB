import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './drizzle/schema.js';
import { eq } from 'drizzle-orm';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection, { schema, mode: 'default' });

const admin = await db.query.adminAccounts.findFirst({
  where: eq(schema.adminAccounts.email, 'samantha@highlevel.business'),
  columns: { id: true, email: true, resetToken: true, resetTokenExpires: true }
});
console.log('Admin reset token:', JSON.stringify(admin, null, 2));
await connection.end();
