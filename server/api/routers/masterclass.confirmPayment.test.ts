import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from '../../db';
import { eq } from 'drizzle-orm';
import { masterclassRegistrations, masterclasses, masterclassSessions } from '../../../drizzle/schema';

/**
 * Test pour vérifier que le champ status existe et fonctionne correctement
 * dans masterclassRegistrations avec sessionId obligatoire
 */
describe('masterclass.confirmPayment', () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  it('should create a masterclass registration with status field and sessionId', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass',
        priceCents: 4900,
        currency: 'EUR',
        isVisible: 1,
      })
      .$returningId();

    const [session] = await db
      .insert(masterclassSessions)
      .values({
        masterclassId: masterclass.id,
        startAtUtc: new Date('2026-02-01T10:00:00'),
        durationMinutes: 90,
        capacity: 20,
        meetingUrl: 'https://teams.microsoft.com/test',
        isActive: 1,
      })
      .$returningId();

    // Créer une inscription avec le champ status et sessionId
    const [registration] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        sessionId: session.id,
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        status: 'confirmed',
      })
      .$returningId();

    // Vérifier que l'inscription a été créée avec le status
    const [created] = await db
      .select()
      .from(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));

    expect(created).toBeDefined();
    expect(created.status).toBe('confirmed');
    expect(created.firstName).toBe('John');
    expect(created.lastName).toBe('Doe');
    expect(created.email).toBe('test@example.com');
    expect(created.masterclassId).toBe(masterclass.id);
    expect(created.sessionId).toBe(session.id);

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));
    await db.delete(masterclassSessions).where(eq(masterclassSessions.id, session.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });

  it('should have meetingUrl as optional field in sessions', async () => {
    // Créer une masterclass
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass 2',
        priceCents: 4900,
        currency: 'EUR',
        isVisible: 1,
      })
      .$returningId();

    // Créer une session sans meetingUrl
    const [session] = await db
      .insert(masterclassSessions)
      .values({
        masterclassId: masterclass.id,
        startAtUtc: new Date('2026-02-08T10:00:00'),
        durationMinutes: 90,
        capacity: 20,
        isActive: 1,
      })
      .$returningId();

    // Vérifier que meetingUrl est null
    const [created] = await db
      .select()
      .from(masterclassSessions)
      .where(eq(masterclassSessions.id, session.id));

    expect(created.meetingUrl).toBeNull();

    // Nettoyer
    await db.delete(masterclassSessions).where(eq(masterclassSessions.id, session.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });
});
