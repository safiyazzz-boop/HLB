/**
 * Script de test des rappels (sans envoi réel)
 * 
 * Ce script teste la logique de détection des masterclasses
 * et affiche les participants qui recevraient des rappels,
 * SANS envoyer les emails réellement.
 * 
 * Usage:
 *   node dist/cron/testReminders.js
 */

import { getDb, schema } from '../db';
import { eq, and, gte, lte } from 'drizzle-orm';

async function main() {
  console.log('='.repeat(60));
  console.log(`🧪 Test Reminders Started at ${new Date().toISOString()}`);
  console.log('='.repeat(60));

  try {
    const db = await getDb();
    const now = new Date();
    
    console.log(`\n📅 Current time: ${now.toISOString()}`);
    
    // Vérifier les masterclasses dans 24 heures
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const in25Hours = new Date(now.getTime() + 25 * 60 * 60 * 1000);
    
    console.log(`\n🔍 Checking for masterclasses between ${in24Hours.toISOString()} and ${in25Hours.toISOString()}`);
    
    const masterclasses24h = await db
      .select()
      .from(schema.masterclasses)
      .where(
        and(
          gte(schema.masterclasses.date, in24Hours),
          lte(schema.masterclasses.date, in25Hours)
        )
      );

    console.log(`Found ${masterclasses24h.length} masterclass(es) in 24h window`);
    
    if (masterclasses24h.length > 0) {
      for (const masterclass of masterclasses24h) {
        console.log(`\n📚 Masterclass: ${masterclass.title}`);
        console.log(`   Date: ${masterclass.date.toISOString()}`);
        
        const registrations = await db
          .select()
          .from(schema.masterclassRegistrations)
          .where(eq(schema.masterclassRegistrations.masterclassId, masterclass.id));

        console.log(`   Participants: ${registrations.length}`);
        for (const reg of registrations) {
          console.log(`     - ${reg.firstName} ${reg.lastName} (${reg.email})`);
        }
      }
    }

    // Vérifier les masterclasses dans 1 heure
    const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
    const in2Hours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    
    console.log(`\n🔍 Checking for masterclasses between ${in1Hour.toISOString()} and ${in2Hours.toISOString()}`);
    
    const masterclasses1h = await db
      .select()
      .from(schema.masterclasses)
      .where(
        and(
          gte(schema.masterclasses.date, in1Hour),
          lte(schema.masterclasses.date, in2Hours)
        )
      );

    console.log(`Found ${masterclasses1h.length} masterclass(es) in 1h window`);
    
    if (masterclasses1h.length > 0) {
      for (const masterclass of masterclasses1h) {
        console.log(`\n📚 Masterclass: ${masterclass.title}`);
        console.log(`   Date: ${masterclass.date.toISOString()}`);
        
        const registrations = await db
          .select()
          .from(schema.masterclassRegistrations)
          .where(eq(schema.masterclassRegistrations.masterclassId, masterclass.id));

        console.log(`   Participants: ${registrations.length}`);
        for (const reg of registrations) {
          console.log(`     - ${reg.firstName} ${reg.lastName} (${reg.email})`);
        }
      }
    }

    // Afficher toutes les masterclasses futures
    console.log(`\n📋 All upcoming masterclasses:`);
    const allMasterclasses = await db
      .select()
      .from(schema.masterclasses)
      .where(gte(schema.masterclasses.date, now));

    console.log(`Total: ${allMasterclasses.length}`);
    for (const mc of allMasterclasses) {
      const timeUntil = Math.round((mc.date.getTime() - now.getTime()) / (1000 * 60 * 60));
      console.log(`  - ${mc.title} (${mc.date.toISOString()}) - ${timeUntil}h away`);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }

  console.log('\n✅ Test Reminders Completed (No emails sent)');
  console.log('='.repeat(60));
}

main();
