import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from '../../db';
import { masterclassRegistrations, masterclasses } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Test pour vérifier que le champ selectedDate est enregistré correctement
 * dans masterclassRegistrations
 */
describe('masterclass.selectedDate', () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  it('should create a masterclass registration with selectedDate field', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass with Date Selection',
        date: new Date('2026-02-01T10:00:00'),
        priceHt: '49.00',
        placesTotal: 20,
        placesAvailable: 20,
        teamsLink: 'https://teams.microsoft.com/test',
      })
      .$returningId();

    // Créer une inscription avec le champ selectedDate
    const selectedDate = 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)';
    const [registration] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        phone: '0123456789',
        companyType: 'SASU',
        selectedDate: selectedDate,
        status: 'confirmed',
      })
      .$returningId();

    // Vérifier que l'inscription a été créée avec la date sélectionnée
    const [created] = await db
      .select()
      .from(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));

    expect(created).toBeDefined();
    expect(created.selectedDate).toBe(selectedDate);
    expect(created.firstName).toBe('Jane');
    expect(created.lastName).toBe('Smith');
    expect(created.email).toBe('jane@example.com');
    expect(created.masterclassId).toBe(masterclass.id);
    expect(created.status).toBe('confirmed');

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });

  it('should allow null selectedDate if not provided', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass without Date Selection',
        date: new Date('2026-02-08T10:00:00'),
        priceHt: '49.00',
        placesTotal: 20,
        placesAvailable: 20,
      })
      .$returningId();

    // Créer une inscription sans selectedDate
    const [registration] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        firstName: 'Bob',
        lastName: 'Johnson',
        email: 'bob@example.com',
        status: 'pending',
      })
      .$returningId();

    // Vérifier que selectedDate est null
    const [created] = await db
      .select()
      .from(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));

    expect(created.selectedDate).toBeNull();

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });

  it('should store both date options correctly', async () => {
    // Créer une masterclass de test
    const [masterclass] = await db
      .insert(masterclasses)
      .values({
        title: 'Test Masterclass with Multiple Dates',
        date: new Date('2026-02-15T10:00:00'),
        priceHt: '49.00',
        placesTotal: 20,
        placesAvailable: 20,
      })
      .$returningId();

    // Créer deux inscriptions avec des dates différentes
    const date1 = 'Dimanche 11 janvier 2026 · 10h00 (UTC-4, heure de Martinique)';
    const date2 = 'Dimanche 18 janvier 2026 · 10h00 (UTC-4, heure de Martinique)';

    const [registration1] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        firstName: 'Alice',
        lastName: 'Williams',
        email: 'alice@example.com',
        selectedDate: date1,
        status: 'confirmed',
      })
      .$returningId();

    const [registration2] = await db
      .insert(masterclassRegistrations)
      .values({
        masterclassId: masterclass.id,
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie@example.com',
        selectedDate: date2,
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

    expect(created1.selectedDate).toBe(date1);
    expect(created2.selectedDate).toBe(date2);

    // Nettoyer
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration1.id));
    await db
      .delete(masterclassRegistrations)
      .where(eq(masterclassRegistrations.id, registration2.id));
    await db.delete(masterclasses).where(eq(masterclasses.id, masterclass.id));
  });
});
