import { drizzle, MySql2Database } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../../drizzle/schema';

type DbType = MySql2Database<typeof schema>;

let db: DbType | null = null;

export async function getDb(): Promise<DbType> {
  if (!db) {
    const pool = mysql.createPool(process.env.DATABASE_URL!);
    db = drizzle(pool, { schema, mode: 'default' });
  }
  return db;
}

export { schema };
