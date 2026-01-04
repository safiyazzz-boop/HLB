import { getDb } from '../../db';
import { reminderEmails, masterclassRegistrations, masterclasses } from '../../../drizzle/schema';
import { eq, and, isNull, lte } from 'drizzle-orm';
import { sendReminderEmail } from '../../email';

/**
 * Service pour gérer les rappels 24h avant les masterclass
 */

/**
 * Créer un rappel pour une inscription
 * Appelé après la confirmation du paiement
 */
export async function scheduleReminder(registrationId: number, masterclassId: number, email: string) {
  try {
    const db = await getDb();
    
    // Récupérer la masterclass pour calculer la date du rappel
    const [masterclass] = await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.id, masterclassId));

    if (!masterclass) {
      console.error(`[Reminder] Masterclass ${masterclassId} not found`);
      return;
    }

    // Calculer 24h avant la masterclass
    const masterclassDate = new Date(masterclass.date);
    const scheduledFor = new Date(masterclassDate.getTime() - 24 * 60 * 60 * 1000);

    // Créer l'enregistrement du rappel
    await db.insert(reminderEmails).values({
      registrationId,
      masterclassId,
      email,
      scheduledFor,
      status: 'pending',
    });

    console.log(`[Reminder] Scheduled reminder for ${email} at ${scheduledFor.toISOString()}`);
  } catch (error) {
    console.error('[Reminder] Error scheduling reminder:', error);
  }
}

/**
 * Envoyer tous les rappels qui sont dus
 * À appeler régulièrement (toutes les 5 minutes par exemple)
 */
export async function sendPendingReminders() {
  try {
    const db = await getDb();
    const now = new Date();

    // Récupérer tous les rappels qui doivent être envoyés
    const pendingReminders = await db
      .select()
      .from(reminderEmails)
      .where(
        and(
          eq(reminderEmails.status, 'pending'),
          lte(reminderEmails.scheduledFor, now)
        )
      );

    console.log(`[Reminder] Found ${pendingReminders.length} pending reminders to send`);

    for (const reminder of pendingReminders) {
      try {
        // Récupérer les détails de l'inscription et de la masterclass
        const [registration] = await db
          .select()
          .from(masterclassRegistrations)
          .where(eq(masterclassRegistrations.id, reminder.registrationId));

        const [masterclass] = await db
          .select()
          .from(masterclasses)
          .where(eq(masterclasses.id, reminder.masterclassId));

        if (!registration || !masterclass) {
          console.error(`[Reminder] Missing registration or masterclass for reminder ${reminder.id}`);
          await db
            .update(reminderEmails)
            .set({
              status: 'failed',
              errorMessage: 'Missing registration or masterclass data',
            })
            .where(eq(reminderEmails.id, reminder.id));
          continue;
        }

        // Envoyer l'email de rappel
        await sendReminderEmail({
          email: reminder.email,
          firstName: registration.firstName,
          lastName: registration.lastName,
          masterclassTitle: masterclass.title,
          masterclassDate: new Date(masterclass.date),
          teamsLink: masterclass.teamsLink || 'https://teams.microsoft.com',
          timezone: registration.timezone || 'Europe/Paris',
        });

        // Marquer comme envoyé
        await db
          .update(reminderEmails)
          .set({
            status: 'sent',
            sentAt: new Date(),
          })
          .where(eq(reminderEmails.id, reminder.id));

        console.log(`[Reminder] Successfully sent reminder to ${reminder.email}`);
      } catch (error) {
        console.error(`[Reminder] Error sending reminder ${reminder.id}:`, error);
        
        // Marquer comme échoué avec le message d'erreur
        await db
          .update(reminderEmails)
          .set({
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
          })
          .where(eq(reminderEmails.id, reminder.id));
      }
    }
  } catch (error) {
    console.error('[Reminder] Error in sendPendingReminders:', error);
  }
}

/**
 * Nettoyer les anciens rappels (optionnel)
 * Supprimer les rappels envoyés il y a plus de 30 jours
 */
export async function cleanupOldReminders() {
  try {
    const db = await getDb();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const result = await db
      .delete(reminderEmails)
      .where(
        and(
          eq(reminderEmails.status, 'sent'),
          lte(reminderEmails.sentAt, thirtyDaysAgo)
        )
      );

    console.log(`[Reminder] Cleaned up old reminders`);
  } catch (error) {
    console.error('[Reminder] Error cleaning up old reminders:', error);
  }
}
