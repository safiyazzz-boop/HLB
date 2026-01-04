import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { getDb } from '../../db';
import { scheduleReminder, sendPendingReminders } from './reminderService';
import { reminderEmails, masterclasses, masterclassRegistrations } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Reminder Service', () => {
  let db: any;
  let testMasterclassId: number;
  let testRegistrationId: number;

  beforeAll(async () => {
    db = await getDb();

    // Créer une masterclass de test (24h dans le futur)
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass',
        date: futureDate,
        priceHt: '49.00',
        placesTotal: 20,
        placesAvailable: 20,
        teamsLink: 'https://teams.microsoft.com/l/meetup-join/test',
      })
      .$returningId();

    testMasterclassId = masterclass.id;

    // Créer une inscription de test
    const [registration] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: testMasterclassId,
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '+33612345678',
        companyType: 'SARL',
        status: 'confirmed',
      })
      .$returningId();

    testRegistrationId = registration.id;
  });

  afterAll(async () => {
    // Nettoyer les données de test
    if (testRegistrationId) {
      await db
        .delete(reminderEmails)
        .where(eq(reminderEmails.registrationId, testRegistrationId));

      await db
        .delete(masterclassRegistrations)
        .where(eq(masterclassRegistrations.id, testRegistrationId));
    }

    if (testMasterclassId) {
      await db
        .delete(masterclasses)
        .where(eq(masterclasses.id, testMasterclassId));
    }
  });

  it('should schedule a reminder 24h before masterclass', async () => {
    await scheduleReminder(testRegistrationId, testMasterclassId, 'test@example.com');

    // Vérifier que le rappel a été créé
    const reminders = await db
      .select()
      .from(reminderEmails)
      .where(eq(reminderEmails.registrationId, testRegistrationId));

    expect(reminders).toHaveLength(1);
    expect(reminders[0].status).toBe('pending');
    expect(reminders[0].email).toBe('test@example.com');
    expect(reminders[0].masterclassId).toBe(testMasterclassId);

    // Vérifier que le rappel est planifié pour 24h avant
    const masterclass = await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.id, testMasterclassId))
      .limit(1);

    const masterclassDate = new Date(masterclass[0].date);
    const scheduledDate = new Date(reminders[0].scheduledFor);
    const expectedDate = new Date(masterclassDate.getTime() - 24 * 60 * 60 * 1000);

    // Vérifier que la date est à peu près correcte (±1 minute)
    const diff = Math.abs(scheduledDate.getTime() - expectedDate.getTime());
    expect(diff).toBeLessThan(60 * 1000);
  });

  it('should not send reminders that are not yet due', async () => {
    // Créer un rappel planifié pour dans 1 heure
    const futureTime = new Date(Date.now() + 60 * 60 * 1000);

    const [reminder] = await db
      .insert(reminderEmails)
      .values({
        registrationId: testRegistrationId,
        masterclassId: testMasterclassId,
        email: 'test@example.com',
        scheduledFor: futureTime,
        status: 'pending',
      })
      .$returningId();

    // Appeler sendPendingReminders
    await sendPendingReminders();

    // Vérifier que le rappel est toujours en attente
    const [updatedReminder] = await db
      .select()
      .from(reminderEmails)
      .where(eq(reminderEmails.id, reminder.id));

    expect(updatedReminder.status).toBe('pending');
    expect(updatedReminder.sentAt).toBeNull();

    // Nettoyer
    await db
      .delete(reminderEmails)
      .where(eq(reminderEmails.id, reminder.id));
  });

  it('should mark reminders as sent when they are due', async () => {
    // Créer un rappel planifié pour il y a 1 minute
    const pastTime = new Date(Date.now() - 60 * 1000);

    const [reminder] = await db
      .insert(reminderEmails)
      .values({
        registrationId: testRegistrationId,
        masterclassId: testMasterclassId,
        email: 'test@example.com',
        scheduledFor: pastTime,
        status: 'pending',
      })
      .$returningId();

    // Mock sendReminderEmail pour éviter d'envoyer un vrai email
    vi.mock('../../email', () => ({
      sendReminderEmail: vi.fn().mockResolvedValue({}),
    }));

    // Appeler sendPendingReminders
    await sendPendingReminders();

    // Vérifier que le rappel a été marqué comme envoyé
    const [updatedReminder] = await db
      .select()
      .from(reminderEmails)
      .where(eq(reminderEmails.id, reminder.id));

    expect(updatedReminder.status).toBe('sent');
    expect(updatedReminder.sentAt).not.toBeNull();

    // Nettoyer
    await db
      .delete(reminderEmails)
      .where(eq(reminderEmails.id, reminder.id));
  });
});
