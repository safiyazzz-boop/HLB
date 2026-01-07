import { getDb } from './server/db.ts';

const db = await getDb();
const allUsers = await db.query.users.findMany();
console.log('All users in database:');
console.log(JSON.stringify(allUsers, null, 2));
