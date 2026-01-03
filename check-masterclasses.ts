import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./drizzle/schema";

const pool = mysql.createPool(process.env.DATABASE_URL || "");
const db = drizzle(pool, { schema, mode: 'default' });

async function check() {
  try {
    const masterclasses = await db.select().from(schema.masterclasses);
    console.log("📚 Masterclasses en base de données:");
    masterclasses.forEach((mc, idx) => {
      console.log(`\n${idx + 1}. ${mc.title}`);
      console.log(`   Date: ${mc.date}`);
      console.log(`   Heure: ${mc.hour}`);
      console.log(`   Fuseau: ${mc.timezone}`);
      console.log(`   Teams: ${mc.teamsLink}`);
      console.log(`   Prix HT: ${mc.priceHt}€`);
    });
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

check();
