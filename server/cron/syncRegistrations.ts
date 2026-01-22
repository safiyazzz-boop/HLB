/**
 * Script de synchronisation des inscriptions depuis Stripe
 * 
 * Ce script récupère les paiements Stripe et crée les inscriptions manquantes
 * dans la table masterclass_registrations.
 * 
 * Usage:
 *   node dist/cron/syncRegistrations.js
 */

import Stripe from 'stripe';
import { getDb, schema } from '../db';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_CLE_SECRETE || '', {
  apiVersion: '2025-11-17.clover' as any,
});

async function main() {
  console.log('='.repeat(50));
  console.log(`🔄 Sync Registrations Started at ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    const db = await getDb();

    // Récupérer tous les paiements réussis de Stripe
    const charges = await stripe.charges.list({
      limit: 100,
    });

    console.log(`\n📊 Found ${charges.data.length} successful charges in Stripe`);

    let synced = 0;
    let skipped = 0;

    for (const charge of charges.data) {
      const metadata = charge.metadata || {};
      const masterclassId = metadata.masterclass_id;
      const email = charge.billing_details?.email || metadata.email;

      if (!masterclassId || !email) {
        console.log(`⏭️  Skipping charge ${charge.id} - missing masterclass_id or email`);
        skipped++;
        continue;
      }

      // Vérifier si l'inscription existe déjà
      const existing = await db
        .select()
        .from(schema.masterclassRegistrations)
        .where(eq(schema.masterclassRegistrations.email, email))
        .limit(1);

      if (existing.length > 0) {
        console.log(`✅ Registration already exists for ${email}`);
        skipped++;
        continue;
      }

      // Créer l'inscription
      try {
        await db.insert(schema.masterclassRegistrations).values({
          masterclassId: parseInt(masterclassId),
          email,
          firstName: metadata.name || 'Unknown',
          lastName: '',
          phone: metadata.phone || null,
          createdAt: new Date(),
        });

        console.log(`✅ Synced ${email} to masterclass ${masterclassId}`);
        synced++;
      } catch (error) {
        console.error(`❌ Error syncing ${email}:`, error);
      }
    }

    console.log(`\n📊 Sync Results:`);
    console.log(`   - Synced: ${synced}`);
    console.log(`   - Skipped: ${skipped}`);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  }

  console.log('\n✅ Sync Registrations Completed');
  console.log('='.repeat(50));
}

main();
