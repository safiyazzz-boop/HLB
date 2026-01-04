import { getDb } from '../../db';
import { masterclassRegistrations, masterclasses } from '../../../drizzle/schema';
import { eq, and, isNull, lte } from 'drizzle-orm';
import { sendReminderEmail } from '../../email';

/**
 * Service pour gérer les rappels 24h avant les masterclass
 */

/**
 * Créer un rappel pour une inscription
 * Appelé après la confirmation du paiement
 */
/**
 * DISABLED for v1 - reminderEmails table not yet created
 * TODO: Re-enable after database stabilization with proper migration
 */
export async function scheduleReminder(registrationId: number, masterclassId: number, email: string) {
  try {
    console.log(`[Reminder] Reminder scheduling disabled for v1 - email: ${email}`);
  } catch (error) {
    console.error('[Reminder] Error scheduling reminder:', error);
  }
}

/**
 * Envoyer tous les rappels qui sont dus
 * À appeler régulièrement (toutes les 5 minutes par exemple)
 */
/**
 * DISABLED for v1 - reminderEmails table not yet created
 * TODO: Re-enable after database stabilization with proper migration
 */
export async function sendPendingReminders() {
  try {
    console.log(`[Reminder] sendPendingReminders disabled for v1`);
  } catch (error) {
    console.error('[Reminder] Error in sendPendingReminders:', error);
  }
}

/**
 * Nettoyer les anciens rappels (optionnel)
 * Supprimer les rappels envoyés il y a plus de 30 jours
 */
/**
 * DISABLED for v1 - reminderEmails table not yet created
 * TODO: Re-enable after database stabilization with proper migration
 */
export async function cleanupOldReminders() {
  try {
    console.log(`[Reminder] cleanupOldReminders disabled for v1`);
  } catch (error) {
    console.error('[Reminder] Error cleaning up old reminders:', error);
  }
}
