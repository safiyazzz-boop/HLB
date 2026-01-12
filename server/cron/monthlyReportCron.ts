/**
 * Script de tâche cron pour l'envoi automatique du rapport mensuel
 * 
 * Ce script doit être exécuté le 1er de chaque mois pour envoyer
 * le rapport du mois précédent par email.
 * 
 * Usage:
 *   node dist/cron/monthlyReportCron.js
 * 
 * Cron recommandé (le 1er de chaque mois à 9h):
 *   0 9 1 * * cd /path/to/project && node dist/cron/monthlyReportCron.js >> /var/log/monthly-report.log 2>&1
 */

import { sendMonthlyReport } from '../services/reportingService';

async function main() {
  console.log('='.repeat(50));
  console.log(`📊 Monthly Report Cron Job Started at ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    await sendMonthlyReport();
    console.log('\n✅ Monthly report sent successfully');
  } catch (error) {
    console.error('❌ Cron job failed:', error);
    process.exit(1);
  }

  console.log('\n✅ Monthly Report Cron Job Completed');
  console.log('='.repeat(50));
}

main();
