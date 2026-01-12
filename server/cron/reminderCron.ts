/**
 * Script de tâche cron pour les rappels automatiques de masterclass
 * 
 * Ce script doit être exécuté toutes les heures via un cron job ou un scheduler
 * pour vérifier et envoyer les rappels J-1 et H-1 aux inscrits des masterclass.
 * 
 * Usage:
 *   node dist/cron/reminderCron.js
 * 
 * Cron recommandé (toutes les heures):
 *   0 * * * * cd /path/to/project && node dist/cron/reminderCron.js >> /var/log/reminders.log 2>&1
 */

import { checkAndSendReminders } from '../services/reminderService';

async function main() {
  console.log('='.repeat(50));
  console.log(`🕐 Reminder Cron Job Started at ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    const result = await checkAndSendReminders();
    console.log(`\n📊 Results:`);
    console.log(`   - Reminders sent: ${result.sent}`);
    console.log(`   - Errors: ${result.errors}`);
  } catch (error) {
    console.error('❌ Cron job failed:', error);
    process.exit(1);
  }

  console.log('\n✅ Reminder Cron Job Completed');
  console.log('='.repeat(50));
}

main();
