import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../drizzle/schema';

let db: any = null;

export async function getDb() {
  if (!db) {
    const pool = mysql.createPool(process.env.DATABASE_URL!);
    db = drizzle(pool, { schema, mode: 'default' });
  }
  return db;
}

export { schema };
