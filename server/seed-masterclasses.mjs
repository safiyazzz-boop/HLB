import { drizzle } from "drizzle-orm/mysql2";
import { masterclasses } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const masterclassData = [
  {
    title: "Je suis entrepreneur individuel, en SARL / EURL : quel intérêt à changer de statut ?",
    description: `Découvrez les différences entre l'entrepreneur individuel et la SASU, et apprenez comment optimiser votre statut fiscal et social.

Au programme :
- Régime social : différences et implications
- Maîtrise de la rémunération et des charges
- Avantages fiscaux et déductions possibles
- Image, crédibilité et protection du patrimoine`,
    date: "2026-01-10",
    timeHour: "10",
    timeMinute: "30",
    timezone: "America/Martinique",
    price: 3900,
  },
  {
    title: "Je voudrais comprendre comment fonctionne les levées de fonds",
    description: `Une masterclass complète sur les mécanismes du financement privé et des levées de fonds.

Au programme :
1. Introduction - Pourquoi lever des fonds, alternatives et stades
2. Fondamentaux du capital - Valorisation, actions, capital social
3. Déroulement d'une levée - Préparation, due diligence, term sheet
4. Acteurs clés - Business angels, fonds VC/PE, family offices
5. Stratégies de sortie - Vente, fusion, IPO, rachat
6. Peut-on récupérer son entreprise ? - Scénarios et contraintes
7. Gouvernance & pacte d'actionnaires - Clauses essentielles
8. Étude de cas - Analyse d'une levée fictive
9. Synthèse & recommandations - Points de vigilance
10. Questions / discussion - Échanges et retours d'expérience`,
    date: "2026-02-07",
    timeHour: "11",
    timeMinute: "30",
    timezone: "America/Martinique",
    price: 3900,
  },
  {
    title: "Optimisation de la rémunération et succession via une holding",
    description: `Apprenez comment structurer votre entreprise via une holding pour optimiser votre rémunération et préparer votre succession.

Au programme :
- Structure et fonctionnement d'une holding
- Optimisation fiscale via la holding
- Gestion de la rémunération
- Planification successorale
- Cas pratiques et exemples`,
    date: "2026-03-07",
    timeHour: "10",
    timeMinute: "30",
    timezone: "America/Martinique",
    price: 3900,
  },
];

async function seed() {
  try {
    console.log("Seeding masterclasses...");
    
    for (const masterclass of masterclassData) {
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
