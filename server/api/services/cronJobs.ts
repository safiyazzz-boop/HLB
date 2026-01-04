import cron from 'node-cron';
import { sendPendingReminders, cleanupOldReminders } from './reminderService';
import { initAppointmentReminderCron } from './appointmentReminderCron';
import { getDb } from '../../db';

let reminderJobStarted = false;
let cleanupJobStarted = false;
let appointmentReminderJobStarted = false;

/**
 * Initialiser les tâches cron
 * À appeler au démarrage du serveur
 */
export function initializeCronJobs() {
  console.log('[Cron] Initializing cron jobs...');

  // Tâche de rappel : toutes les 5 minutes
  if (!reminderJobStarted) {
    reminderJobStarted = true;
    cron.schedule('*/5 * * * *', async () => {
      console.log('[Cron] Running reminder job...');
      try {
        await sendPendingReminders();
      } catch (error) {
        console.error('[Cron] Error in reminder job:', error);
      }
    });
    console.log('[Cron] ✅ Reminder job scheduled (every 5 minutes)');
  }

  // Tâche de nettoyage : tous les jours à 2h du matin
  if (!cleanupJobStarted) {
    cleanupJobStarted = true;
    cron.schedule('0 2 * * *', async () => {
      console.log('[Cron] Running cleanup job...');
      try {
        await cleanupOldReminders();
      } catch (error) {
        console.error('[Cron] Error in cleanup job:', error);
      }
    });
    console.log('[Cron] ✅ Cleanup job scheduled (daily at 2 AM)');
  }

  // Tâche de rappel 24h pour rendez-vous : toutes les 5 minutes
  if (!appointmentReminderJobStarted) {
    appointmentReminderJobStarted = true;
    getDb().then((db: any) => {
      initAppointmentReminderCron({ db });
      console.log('[Cron] ✅ Appointment reminder job scheduled (every 5 minutes)');
    }).catch((err: any) => {
      console.error('[Cron] Failed to initialize appointment reminder job:', err);
    });
  }

  console.log('[Cron] All cron jobs initialized');
}

/**
 * Arrêter les tâches cron (optionnel)
 */
export function stopCronJobs() {
  console.log('[Cron] Stopping all cron jobs...');
  cron.getTasks().forEach(task => task.stop());
  reminderJobStarted = false;
  cleanupJobStarted = false;
  appointmentReminderJobStarted = false;
  console.log('[Cron] All cron jobs stopped');
}
