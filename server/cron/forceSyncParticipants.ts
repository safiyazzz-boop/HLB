/**
 * Script de synchronisation forcée des participants
 * 
 * Ce script inscrit directement les participants connus dans la base de données
 * en les liant aux bonnes masterclasses.
 * 
 * Usage:
 *   node dist/cron/forceSyncParticipants.js
 */

import { getDb, schema } from '../db';
import { eq } from 'drizzle-orm';

// Données des participants à inscrire
const PARTICIPANTS = [
  {
    masterclassId: 1, // Masterclass du 18/01/2026
    firstName: 'Mayowa',
    lastName: 'Services',
    email: 'mayowa.services@gmail.com',
    phone: null,
  },
  {
    masterclassId: 1,
    firstName: 'Myriam',
    lastName: 'Haidar',
    email: 'haidaramyriam@gmail.com',
    phone: null,
  },
  {
    masterclassId: 1,
    firstName: 'Safiya',
    lastName: 'User',
    email: 'safiyazzz@gmail.com',
    phone: null,
  },
  {
    masterclassId: 1,
    firstName: 'Samantha',
    lastName: 'Admin',
    email: 'samanthapl1978@gmail.com',
    phone: null,
  },
];

async function main() {
  console.log('='.repeat(60));
  console.log(`🔄 Force Sync Participants Started at ${new Date().toISOString()}`);
  console.log('='.repeat(60));

  try {
    const db = await getDb();

    let synced = 0;
    let skipped = 0;
    let errors = 0;

    for (const participant of PARTICIPANTS) {
      try {
        // Vérifier si le participant existe déjà
        const existing = await db
          .select()
          .from(schema.masterclassRegistrations)
          .where(eq(schema.masterclassRegistrations.email, participant.email))
          .limit(1);

        if (existing.length > 0) {
          console.log(`⏭️  ${participant.firstName} ${participant.lastName} (${participant.email}) - Already registered`);
          skipped++;
          continue;
        }

        // Insérer le participant
        await db.insert(schema.masterclassRegistrations).values({
          masterclassId: participant.masterclassId,
          firstName: participant.firstName,
          lastName: participant.lastName,
          email: participant.email,
          phone: participant.phone,
          status: 'confirmed',
          createdAt: new Date(),
        });

        console.log(`✅ ${participant.firstName} ${participant.lastName} (${participant.email}) - Registered to masterclass ${participant.masterclassId}`);
        synced++;
      } catch (error) {
        console.error(`❌ Error registering ${participant.email}:`, error);
        errors++;
      }
    }

    console.log(`\n📊 Sync Results:`);
    console.log(`   - Synced: ${synced}`);
    console.log(`   - Skipped: ${skipped}`);
    console.log(`   - Errors: ${errors}`);
  } catch (error) {
    console.error('❌ Force sync failed:', error);
    process.exit(1);
  }

  console.log('\n✅ Force Sync Participants Completed');
  console.log('='.repeat(60));
}

main();
