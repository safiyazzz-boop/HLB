import { drizzle } from "drizzle-orm/mysql2";
import { masterclasses } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const masterclassData = [
  {
    title: "Entrepreneur individuel, EURL ou SASU : comment choisir le statut qui sert vraiment votre rémunération et votre trésorerie ?",
    date: "2026-01-11 10:00:00",
    hour: "10:00",
    timezone: "UTC-4, heure de Martinique",
    teamsLink: "https://teams.live.com/meet/9339137476130?p=DYvTcDOuEIOjyiW4Vr",
    priceHt: 49.00,
    placesTotal: 20,
    placesAvailable: 20,
  },
  {
    title: "Optimiser sa rémunération et préparer l'avenir avec une holding",
    date: "2026-01-18 10:00:00",
    hour: "10:00",
    timezone: "UTC-4, heure de Martinique",
    teamsLink: "https://teams.live.com/meet/9397281704502?p=1YvhNgRsRBdMjsf5bP",
    priceHt: 49.00,
    placesTotal: 20,
    placesAvailable: 20,
  },
];

async function seed() {
  try {
    console.log("Seeding masterclasses...");
    
    for (const masterclass of masterclassData) {
      // Utiliser ON DUPLICATE KEY UPDATE pour éviter les doublons
      await db.insert(masterclasses).values(masterclass);
      console.log(`✓ Inserted: ${masterclass.title}`);
    }
    
    console.log("✓ Seeding completed!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding:", error);
    process.exit(1);
  }
}

seed();
