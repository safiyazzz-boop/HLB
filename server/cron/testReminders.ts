/**
 * Script de test des rappels (sans envoi réel)
 * 
 * Ce script teste la logique de détection des sessions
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
    
    // Vérifier les sessions dans 24 heures
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const in25Hours = new Date(now.getTime() + 25 * 60 * 60 * 1000);
    
    console.log(`\n🔍 Checking for sessions between ${in24Hours.toISOString()} and ${in25Hours.toISOString()}`);
    
    const sessions24h = await db
      .select()
      .from(schema.masterclassSessions)
      .where(
        and(
          gte(schema.masterclassSessions.startAtUtc, in24Hours),
          lte(schema.masterclassSessions.startAtUtc, in25Hours)
        )
      )
      .innerJoin(schema.masterclasses, eq(schema.masterclassSessions.masterclassId, schema.masterclasses.id));

    console.log(`Found ${sessions24h.length} session(s) in 24h window`);
    
    if (sessions24h.length > 0) {
      for (const row of sessions24h) {
        console.log(`\n📚 Masterclass: ${row.masterclasses.title}`);
        console.log(`   Date: ${row.masterclass_sessions.startAtUtc}`);
        
        const registrations = await db
          .select()
          .from(schema.masterclassRegistrations)
          .where(eq(schema.masterclassRegistrations.sessionId, row.masterclass_sessions.id));

        console.log(`   Participants: ${registrations.length}`);
        for (const reg of registrations) {
          console.log(`     - ${reg.firstName} ${reg.lastName} (${reg.email})`);
        }
      }
    }

    // Vérifier les sessions dans 1 heure
    const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);
    const in2Hours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    
    console.log(`\n🔍 Checking for sessions between ${in1Hour.toISOString()} and ${in2Hours.toISOString()}`);
    
    const sessions1h = await db
      .select()
      .from(schema.masterclassSessions)
      .where(
        and(
          gte(schema.masterclassSessions.startAtUtc, in1Hour),
          lte(schema.masterclassSessions.startAtUtc, in2Hours)
        )
      )
      .innerJoin(schema.masterclasses, eq(schema.masterclassSessions.masterclassId, schema.masterclasses.id));

    console.log(`Found ${sessions1h.length} session(s) in 1h window`);
    
    if (sessions1h.length > 0) {
      for (const row of sessions1h) {
        console.log(`\n📚 Masterclass: ${row.masterclasses.title}`);
        console.log(`   Date: ${row.masterclass_sessions.startAtUtc}`);
        
        const registrations = await db
          .select()
          .from(schema.masterclassRegistrations)
          .where(eq(schema.masterclassRegistrations.sessionId, row.masterclass_sessions.id));

        console.log(`   Participants: ${registrations.length}`);
        for (const reg of registrations) {
          console.log(`     - ${reg.firstName} ${reg.lastName} (${reg.email})`);
        }
      }
    }

    // Afficher toutes les sessions futures
    console.log(`\n📋 All upcoming sessions:`);
    const allSessions = await db
      .select()
      .from(schema.masterclassSessions)
      .where(gte(schema.masterclassSessions.startAtUtc, now))
      .innerJoin(schema.masterclasses, eq(schema.masterclassSessions.masterclassId, schema.masterclasses.id));

    console.log(`Total: ${allSessions.length}`);
    for (const row of allSessions) {
      const timeUntil = Math.round((new Date(row.masterclass_sessions.startAtUtc).getTime() - now.getTime()) / (1000 * 60 * 60));
      console.log(`  - ${row.masterclasses.title} (${row.masterclass_sessions.startAtUtc}) - ${timeUntil}h away`);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }

  console.log('\n✅ Test Reminders Completed (No emails sent)');
  console.log('='.repeat(60));
}

main();
