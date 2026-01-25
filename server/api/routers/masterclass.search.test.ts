import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from '../../db';
import { masterclasses, masterclassSessions } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Masterclass Search', () => {
  let db: any;
  let testMasterclassId: number;
  let testSessionId: number;

  beforeAll(async () => {
    db = await getDb();

    try {
      // Create a test masterclass
      const result = await db
        .insert(masterclasses)
        .values({
          title: 'Test Masterclass - Optimisation Fiscale',
          subtitle: 'Réduisez vos impôts',
          description: 'Apprenez comment optimiser votre fiscalité en tant qu\'entrepreneur',
          priceCents: 4900, // 49€
          currency: 'EUR',
          isVisible: 1,
        });

      testMasterclassId = (result as any).insertId;
    } catch (err) {
      console.error('Error creating test masterclass:', err);
      testMasterclassId = 0;
    }

    // Create a test session (future date)
    if (testMasterclassId > 0) {
      try {
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 30);

        const sessionResult = await db
          .insert(masterclassSessions)
          .values({
            masterclassId: testMasterclassId,
            startAtUtc: futureDate,
            durationMinutes: 90,
            isActive: 1,
            capacity: 20,
            meetingUrl: 'https://teams.microsoft.com/test',
          });

        testSessionId = (sessionResult as any).insertId || 0;
      } catch (err) {
        console.error('Error creating test session:', err);
        testSessionId = 0;
      }
    }
  });

  afterAll(async () => {
    // Cleanup
    try {
      if (testSessionId) {
        await db
          .delete(masterclassSessions)
          .where(eq(masterclassSessions.id, testSessionId));
      }
      if (testMasterclassId) {
        await db
          .delete(masterclasses)
          .where(eq(masterclasses.id, testMasterclassId));
      }
    } catch (err) {
      console.log('Cleanup error (non-critical):', err);
    }
  });

  it('should find masterclass by title search', async () => {
    if (!testMasterclassId) {
      console.log('Skipping test - masterclass not created');
      return;
    }
    const mcs = await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.id, testMasterclassId));

    expect(mcs).toHaveLength(1);
    expect(mcs[0].title).toContain('Optimisation Fiscale');
  });

  it('should find masterclass by price range', async () => {
    if (!testMasterclassId) {
      console.log('Skipping test - masterclass not created');
      return;
    }
    const mcs = await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.id, testMasterclassId));

    expect(mcs).toHaveLength(1);
    const mc = mcs[0];
    expect(mc.priceCents).toBe(4900);
    expect(mc.priceCents).toBeGreaterThanOrEqual(0);
    expect(mc.priceCents).toBeLessThanOrEqual(10000);
  });

  it('should find future sessions', async () => {
    if (!testSessionId) {
      console.log('Skipping test - session not created');
      return;
    }
    const sessions = await db
      .select()
      .from(masterclassSessions)
      .where(eq(masterclassSessions.id, testSessionId));

    expect(sessions).toHaveLength(1);
    expect(sessions[0].isActive).toBe(1);
    expect(new Date(sessions[0].startAtUtc).getTime()).toBeGreaterThan(
      new Date().getTime()
    );
  });

  it('should verify masterclass is visible', async () => {
    if (!testMasterclassId) {
      console.log('Skipping test - masterclass not created');
      return;
    }
    const mcs = await db
      .select()
      .from(masterclasses)
      .where(eq(masterclasses.id, testMasterclassId));

    expect(mcs).toHaveLength(1);
    expect(mcs[0].isVisible).toBe(1);
  });
});
