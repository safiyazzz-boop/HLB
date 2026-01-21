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
import { getDb } from '../db';
import { masterclassRegistrations, masterclassSessions } from '../../drizzle/schema';
import { and, eq, gte } from 'drizzle-orm';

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
      const sessionId = metadata.session_id;
      const email = charge.billing_details?.email || metadata.email;

      if (!masterclassId || !email) {
        console.log(`⏭️  Skipping charge ${charge.id} - missing masterclass_id or email`);
        skipped++;
        continue;
      }

      // Si pas de sessionId, chercher la prochaine session active
      let finalSessionId = sessionId ? parseInt(sessionId) : null;

      if (!finalSessionId) {
        const [nextSession] = await db
          .select()
          .from(masterclassSessions)
          .where(
            and(
              eq(masterclassSessions.masterclassId, parseInt(masterclassId)),
              eq(masterclassSessions.isActive, 1),
              gte(masterclassSessions.startAtUtc, new Date())
            )
          )
          .limit(1);

        if (!nextSession) {
          console.log(`⏭️  Skipping charge ${charge.id} - no active session found`);
          skipped++;
          continue;
        }

        finalSessionId = nextSession.id;
      }

      // Vérifier si l'inscription existe déjà (unicité email + session)
      const existing = await db
        .select()
        .from(masterclassRegistrations)
        .where(
          and(
            eq(masterclassRegistrations.email, email),
            eq(masterclassRegistrations.sessionId, finalSessionId)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        console.log(`✅ Registration already exists for ${email}`);
        skipped++;
        continue;
      }

      // Créer l'inscription
      try {
        await db.insert(masterclassRegistrations).values({
          masterclassId: parseInt(masterclassId),
          sessionId: finalSessionId,
          email,
          firstName: metadata.name || 'Unknown',
          lastName: '',
          stripeCheckoutSessionId: metadata.stripe_session_id,
          status: 'confirmed',
        });

        console.log(`✅ Synced ${email} to masterclass ${masterclassId} session ${finalSessionId}`);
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
