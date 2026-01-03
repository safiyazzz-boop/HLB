import { getDb } from './server/db-client.js';
import { ebookDownloads } from './drizzle/schema.js';
import { v4 as uuidv4 } from 'uuid';

const testToken = uuidv4();
const db = await getDb();

// Insérer un token de test
await db.insert(ebookDownloads).values({
  email: 'test@example.com',
  token: testToken,
});

console.log('✅ Token de test inséré:', testToken);
console.log('URL de test:', `https://3000-icheh9bsx5hzltp2kw4wt-d314c9fc.us1.manus.computer/api/download-ebook?token=${testToken}`);

process.exit(0);
