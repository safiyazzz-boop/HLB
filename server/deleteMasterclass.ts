import { drizzle } from "drizzle-orm/mysql2";
import { masterclasses } from "../drizzle/schema";
import { like, eq } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";

async function deleteMasterclassByTitle(titlePattern: string) {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL not configured");
    process.exit(1);
  }

  try {
    const db = drizzle(process.env.DATABASE_URL);

    console.log(`🔍 Searching for masterclass with title containing: "${titlePattern}"`);

    // Find the masterclass
    const result = await db
      .select()
      .from(masterclasses)
      .where(like(masterclasses.title, `%${titlePattern}%`));

    if (result.length === 0) {
      console.log("❌ No masterclass found with that title");
      process.exit(1);
    }

    console.log(`\n📋 Found ${result.length} masterclass(es):`);
    result.forEach((mc: InferSelectModel<typeof masterclasses>, index: number) => {
      console.log(`\n${index + 1}. ID: ${mc.id}`);
      console.log(`   Title: ${mc.title}`);
      console.log(`   Date: ${mc.date}`);
      console.log(`   Time: ${mc.timeHour}:${mc.timeMinute}`);
    });

    // Delete the masterclass(es)
    console.log(`\n🗑️  Deleting ${result.length} masterclass(es)...`);

    for (const mc of result) {
      await db.delete(masterclasses).where(like(masterclasses.title, `%${titlePattern}%`));
      console.log(`✅ Deleted: ${mc.title}`);
    }

    console.log(`\n✨ Done! ${result.length} masterclass(es) deleted successfully.`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

// Get the title pattern from command line argument
const titlePattern = process.argv[2];
if (!titlePattern) {
  console.error("Usage: npx ts-node server/deleteMasterclass.ts '<title pattern>'");
  console.error("Example: npx ts-node server/deleteMasterclass.ts 'levées de fonds'");
  process.exit(1);
}

deleteMasterclassByTitle(titlePattern);
