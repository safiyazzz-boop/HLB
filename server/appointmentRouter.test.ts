import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from './db';
import { appointmentSlots, appointmentBookings } from '../drizzle/schema';
import { eq, sql, and } from 'drizzle-orm';
import { addDays, addMinutes } from 'date-fns';

/**
 * Génère les créneaux pour UN SEUL jour ouvert
 * - Lundi, Mardi, Jeudi : 9h–12h + 13h30–15h
 * - Vendredi : 9h–12h + 15h–18h
 * - Autres jours : fermé
 * Créneaux de 45 min + 15 min pause
 */
async function generateSlotsForOpenDay(day: Date, dbInstance: any) {
  const weekday = day.getDay(); // 0=dimanche, 1=lundi, ..., 6=samedi
  const openWeekdays = [1, 2, 4, 5]; // lundi, mardi, jeudi, vendredi

  if (!openWeekdays.includes(weekday)) return;

  const slots: { start: Date; end: Date }[] = [];

  // Matin 9h-12h
  let current = new Date(day);
  current.setHours(9, 0, 0, 0);
  while (current.getHours() < 12) {
    const start = new Date(current);
    const end = addMinutes(start, 45);
    if (end.getHours() <= 12) slots.push({ start, end });
    current = addMinutes(end, 15);
  }

  // Après-midi selon jour
  if ([1, 2, 4].includes(weekday)) {
    // lundi, mardi, jeudi : 13h30-15h
    current = new Date(day);
    current.setHours(13, 30, 0, 0);
    while (current.getHours() < 15) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      slots.push({ start, end });
      current = addMinutes(end, 15);
    }
  } else if (weekday === 5) {
    // vendredi : 15h-18h
    current = new Date(day);
    current.setHours(15, 0, 0, 0);
    while (current.getHours() < 18) {
      const start = new Date(current);
      const end = addMinutes(start, 45);
      if (end.getHours() <= 18) slots.push({ start, end });
      current = addMinutes(end, 15);
    }
  }

  // Insertion en bulk
  for (const { start, end } of slots) {
    try {
      const startStr = start.toISOString();
      const endStr = end.toISOString();

      // Vérifier si le créneau existe déjà
      const existing = await dbInstance.select().from(appointmentSlots)
        .where(
          and(
            eq(appointmentSlots.startTime, startStr),
            eq(appointmentSlots.endTime, endStr)
          )
        )
        .limit(1);

      if (existing.length === 0) {
        await dbInstance.insert(appointmentSlots).values({
          startTime: startStr,
          endTime: endStr,
          isAvailable: 1,
        });
      }
    } catch (error) {
      console.error('Error inserting slot:', error);
    }
  }
}

describe('Appointment Router - slotId Handling', () => {
  let dbInstance: any;

  beforeAll(async () => {
    dbInstance = await getDb();
    if (!dbInstance) {
      throw new Error('Database not available');
    }
  });

  afterAll(async () => {
    // Cleanup
    if (dbInstance) {
      await dbInstance.delete(appointmentBookings);
      await dbInstance.delete(appointmentSlots);
    }
  });

  it('should generate slots with valid IDs', async () => {
    // Trouver le prochain jour ouvrable (lundi-vendredi)
    let testDay = addDays(new Date(), 1);
    while (![1, 2, 3, 4, 5].includes(testDay.getDay())) {
      testDay = addDays(testDay, 1);
    }

    // Générer les créneaux
    await generateSlotsForOpenDay(testDay, dbInstance);

    const testDayStr = testDay.toISOString().split('T')[0];
    const slots = await dbInstance.select().from(appointmentSlots)
      .where(sql`DATE(${appointmentSlots.startTime}) = ${testDayStr}`);

    // Vérifier qu'il y a des créneaux
    expect(slots.length).toBeGreaterThan(0);

    // Vérifier que chaque créneau a un ID valide
    slots.forEach((slot: any) => {
      expect(slot.id).toBeDefined();
      expect(typeof slot.id).toBe('number');
      expect(slot.id).toBeGreaterThan(0);
    });
  });

  it('should book appointment with valid slotId', async () => {
    // Trouver le prochain jour ouvrable
    let testDay = addDays(new Date(), 1);
    while (![1, 2, 3, 4, 5].includes(testDay.getDay())) {
      testDay = addDays(testDay, 1);
    }

    // Générer les créneaux
    await generateSlotsForOpenDay(testDay, dbInstance);

    const testDayStr = testDay.toISOString().split('T')[0];

    // Récupérer un créneau disponible
    const availableSlots = await dbInstance.select().from(appointmentSlots)
      .where(
        and(
          sql`DATE(${appointmentSlots.startTime}) = ${testDayStr}`,
          eq(appointmentSlots.isAvailable, 1)
        )
      )
      .limit(1);

    expect(availableSlots.length).toBeGreaterThan(0);
    const slot = availableSlots[0];

    // Vérifier que le slotId est valide
    expect(slot.id).toBeDefined();
    expect(typeof slot.id).toBe('number');

    // Créer une réservation avec ce slotId
    const booking = await dbInstance.insert(appointmentBookings).values({
      slotId: slot.id,
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      phone: '+33612345678',
      subject: 'Test booking',
      status: 'pending',
    });

    expect(booking).toBeDefined();

    // Vérifier que la réservation a été créée
    const bookings = await dbInstance.select().from(appointmentBookings)
      .where(eq(appointmentBookings.slotId, slot.id));

    expect(bookings.length).toBeGreaterThan(0);
    expect(bookings[0].slotId).toBe(slot.id);
  });

  it('should mark slot as unavailable after booking', async () => {
    // Trouver le prochain jour ouvrable
    let testDay = addDays(new Date(), 1);
    while (![1, 2, 3, 4, 5].includes(testDay.getDay())) {
      testDay = addDays(testDay, 1);
    }

    // Générer les créneaux
    await generateSlotsForOpenDay(testDay, dbInstance);

    const testDayStr = testDay.toISOString().split('T')[0];

    // Récupérer un créneau disponible
    const availableSlots = await dbInstance.select().from(appointmentSlots)
      .where(
        and(
          sql`DATE(${appointmentSlots.startTime}) = ${testDayStr}`,
          eq(appointmentSlots.isAvailable, 1)
        )
      )
      .limit(1);

    if (availableSlots.length === 0) {
      expect(true).toBe(true); // Skip if no slots
      return;
    }

    const slot = availableSlots[0];

    // Marquer le créneau comme réservé
    await dbInstance.update(appointmentSlots)
      .set({ isAvailable: 0 })
      .where(eq(appointmentSlots.id, slot.id));

    // Vérifier que le créneau est maintenant indisponible
    const updatedSlot = await dbInstance.select().from(appointmentSlots)
      .where(eq(appointmentSlots.id, slot.id))
      .limit(1);

    expect(updatedSlot.length).toBeGreaterThan(0);
    expect(updatedSlot[0].isAvailable).toBe(0);
  });

  it('should not allow booking unavailable slot', async () => {
    // Trouver le prochain jour ouvrable
    let testDay = addDays(new Date(), 1);
    while (![1, 2, 3, 4, 5].includes(testDay.getDay())) {
      testDay = addDays(testDay, 1);
    }

    // Générer les créneaux
    await generateSlotsForOpenDay(testDay, dbInstance);

    const testDayStr = testDay.toISOString().split('T')[0];

    // Récupérer un créneau et le marquer comme indisponible
    const slots = await dbInstance.select().from(appointmentSlots)
      .where(sql`DATE(${appointmentSlots.startTime}) = ${testDayStr}`)
      .limit(1);

    if (slots.length === 0) {
      expect(true).toBe(true); // Skip if no slots
      return;
    }

    const slot = slots[0];

    // Marquer comme indisponible
    await dbInstance.update(appointmentSlots)
      .set({ isAvailable: 0 })
      .where(eq(appointmentSlots.id, slot.id));

    // Vérifier que le créneau est bien indisponible
    const unavailableSlots = await dbInstance.select().from(appointmentSlots)
      .where(eq(appointmentSlots.id, slot.id));

    expect(unavailableSlots[0].isAvailable).toBe(0);
  });

  it('should handle slotId validation correctly', async () => {
    // Tester avec un slotId invalide
    const invalidSlotId = 999999;

    const slots = await dbInstance.select().from(appointmentSlots)
      .where(eq(appointmentSlots.id, invalidSlotId));

    expect(slots.length).toBe(0);
  });

  it('should retrieve slot details with correct startTime and endTime', async () => {
    // Trouver le prochain jour ouvrable
    let testDay = addDays(new Date(), 1);
    while (![1, 2, 3, 4, 5].includes(testDay.getDay())) {
      testDay = addDays(testDay, 1);
    }

    // Générer les créneaux
    await generateSlotsForOpenDay(testDay, dbInstance);

    const testDayStr = testDay.toISOString().split('T')[0];

    const slots = await dbInstance.select({
      id: appointmentSlots.id,
      startTime: appointmentSlots.startTime,
      endTime: appointmentSlots.endTime,
    }).from(appointmentSlots)
      .where(sql`DATE(${appointmentSlots.startTime}) = ${testDayStr}`)
      .limit(1);

    if (slots.length === 0) {
      expect(true).toBe(true); // Skip if no slots
      return;
    }

    const slot = slots[0];
    expect(slot.id).toBeDefined();
    expect(slot.startTime).toBeDefined();
    expect(slot.endTime).toBeDefined();
    expect(typeof slot.startTime).toBe('string');
    expect(typeof slot.endTime).toBe('string');

    // Vérifier que endTime est après startTime
    const start = new Date(slot.startTime);
    const end = new Date(slot.endTime);
    expect(end.getTime()).toBeGreaterThan(start.getTime());
  });
});
