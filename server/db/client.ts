import { drizzle, MySql2Database } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../../drizzle/schema';

type DbType = MySql2Database<typeof schema>;

let db: DbType | null = null;

export async function getDb(): Promise<DbType> {
  if (!db) {
    try {
      const connectionString = process.env.DATABASE_URL;
      if (!connectionString) {
        throw new Error('DATABASE_URL environment variable is not set');
      }

      const pool = mysql.createPool(connectionString);
      db = drizzle(pool, { schema, mode: 'default', logger: true });
      console.log('[DB] Connection pool initialized successfully');
    } catch (error: any) {
      console.error('[DB] Failed to initialize connection pool:', {
        error: error.message,
        code: error.code,
      });
      throw error;
    }
  }
  return db;
}

export { schema };
