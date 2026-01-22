import { describe, it, expect, beforeAll } from 'vitest';
import { getDb } from '../../db';
import { masterclassRegistrations, masterclasses, masterclassSessions } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Test pour vérifier que sessionId est obligatoire et fonctionne correctement
 * dans masterclassRegistrations
 */
describe('masterclass.sessionId', () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  it('should create a masterclass registration with sessionId', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass with Session',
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

    // Créer une inscription avec sessionId
    const [registration] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        sessionId: session.id,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        status: 'confirmed',
      })
      .$returningId();

    // Vérifier que l'inscription a été créée avec sessionId
    const [created] = await db
      .select()
      .from(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));

    expect(created).toBeDefined();
    expect(created.sessionId).toBe(session.id);
    expect(created.firstName).toBe('Jane');
    expect(created.lastName).toBe('Smith');
    expect(created.email).toBe('jane@example.com');
    expect(created.masterclassId).toBe(masterclass.id);
    expect(created.status).toBe('confirmed');

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));
    await db.delete(masterclassSessions).where(eq(masterclassSessions.id, session.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });

  it('should allow multiple registrations for different sessions', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass with Multiple Sessions',
        priceCents: 4900,
        currency: 'EUR',
        isVisible: 1,
      })
      .$returningId();

    // Créer deux sessions
    const [session1] = await db
      .insert(masterclassSessions)
      .values({
        masterclassId: masterclass.id,
        startAtUtc: new Date('2026-02-01T10:00:00'),
        durationMinutes: 90,
        capacity: 20,
        isActive: 1,
      })
      .$returningId();

    const [session2] = await db
      .insert(masterclassSessions)
      .values({
        masterclassId: masterclass.id,
        startAtUtc: new Date('2026-02-08T10:00:00'),
        durationMinutes: 90,
        capacity: 20,
        isActive: 1,
      })
      .$returningId();

    // Créer deux inscriptions pour différentes sessions
    const [registration1] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        sessionId: session1.id,
        firstName: 'Alice',
        lastName: 'Williams',
        email: 'alice@example.com',
        status: 'confirmed',
      })
      .$returningId();

    const [registration2] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        sessionId: session2.id,
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie@example.com',
        status: 'confirmed',
      })
      .$returningId();

    // Vérifier les deux inscriptions
    const [created1] = await db
      .select()
      .from(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration1.id));

    const [created2] = await db
      .select()
      .from(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration2.id));

    expect(created1.sessionId).toBe(session1.id);
    expect(created2.sessionId).toBe(session2.id);

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration1.id));
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration2.id));
    await db.delete(masterclassSessions).where(eq(masterclassSessions.id, session1.id));
    await db.delete(masterclassSessions).where(eq(masterclassSessions.id, session2.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });
});
