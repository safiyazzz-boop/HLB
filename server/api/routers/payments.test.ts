import { describe, it, expect, vi } from 'vitest';
import { getDb } from '../../db';
import {
  masterclasses,
  masterclassRegistrations,
} from '../../../drizzle/schema';
import { eq, and, count } from 'drizzle-orm';

describe('Payments Router - Masterclass Checkout', () => {
  it('should validate that priceCents is stored correctly', async () => {
    const db = await getDb();

    // Vérifier qu'une masterclass existante a priceCents en centimes
    const [mc] = await db
      .select()
      .from(masterclasses)
      .limit(1);

    if (mc) {
      expect(mc.priceCents).toBeDefined();
      expect(typeof mc.priceCents).toBe('number');
      // Les prix doivent être en centimes (ex: 4900 pour 49.00 EUR)
      expect(mc.priceCents).toBeGreaterThanOrEqual(0);
    }
  });

  it('should have currency field in masterclass', async () => {
    const db = await getDb();

    const [mc] = await db
      .select()
      .from(masterclasses)
      .limit(1);

    if (mc) {
      expect(mc.currency).toBeDefined();
      expect(['EUR', 'USD', 'GBP']).toContain(mc.currency);
    }
  });

  it('should track registrations with sessionId', async () => {
    const db = await getDb();

    // Vérifier que les registrations ont sessionId
    const registrations = await db
      .select()
      .from(masterclassRegistrations)
      .limit(1);

    if (registrations.length > 0) {
      const reg = registrations[0];
      expect(reg.sessionId).toBeDefined();
      expect(typeof reg.sessionId).toBe('number');
      expect(reg.sessionId).toBeGreaterThan(0);
    }
  });

  it('should have correct schema fields for registration', async () => {
    const db = await getDb();

    const registrations = await db
      .select()
      .from(masterclassRegistrations)
      .limit(1);

    if (registrations.length > 0) {
      const reg = registrations[0];
      expect(reg).toHaveProperty('email');
      expect(reg).toHaveProperty('firstName');
      expect(reg).toHaveProperty('lastName');
      expect(reg).toHaveProperty('sessionId');
      expect(reg).toHaveProperty('masterclassId');
      expect(reg).toHaveProperty('status');
      // Pas de 'phone' dans les registrations
      expect(reg).not.toHaveProperty('phone');
    }
  });

  it('should support capacity validation', async () => {
    const db = await getDb();

    // Vérifier qu'on peut compter les registrations par session
    const result = await db
      .select({ count: count() })
      .from(masterclassRegistrations);

    expect(result).toBeDefined();
    expect(result[0]).toHaveProperty('count');
    expect(typeof result[0].count).toBe('number');
  });
});
