import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from '../../db';
import { masterclassRegistrations, masterclasses } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Test pour vérifier que le champ status existe et fonctionne correctement
 * dans masterclassRegistrations
 */
describe('masterclass.confirmPayment', () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  it('should create a masterclass registration with status field', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass',
        date: new Date('2026-02-01T10:00:00'),
        priceHt: '49.00',
        placesTotal: 20,
        placesAvailable: 20,
        teamsLink: 'https://teams.microsoft.com/test',
      })
      .$returningId();

    // Créer une inscription avec le champ status
    const [registration] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com',
        phone: '0123456789',
        companyType: 'SARL',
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

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });

  it('should have teamsLink as optional field in masterclasses', async () => {
    // Créer une masterclass sans teamsLink
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass 2',
        date: new Date('2026-02-08T10:00:00'),
        priceHt: '49.00',
        placesTotal: 20,
        placesAvailable: 20,
      })
      .$returningId();

    // Vérifier que teamsLink est null
    const [created] = await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.id, masterclass.id));

    expect(created.teamsLink).toBeNull();

    // Nettoyer
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });
});
