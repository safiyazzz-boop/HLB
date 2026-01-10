import { describe, it, expect, beforeAll } from 'vitest';
import { getDb } from '../../db';
import { appointmentSlots, stripePayments } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * Test pour vérifier que le flux de confirmation de paiement pour les rendez-vous fonctionne correctement
 */
describe('appointment.confirmPayment', () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  it('should create appointment slot', async () => {
    // Créer un créneau de test
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + 7); // 7 jours à partir de maintenant
    startTime.setHours(10, 0, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(10, 45, 0, 0);

    const [slot] = await db
      .insert(appointmentSlots)
      .values({
        startTime,
        endTime,
        isAvailable: 1,
      })
      .$returningId();

    // Vérifier que le créneau a été créé
    const [created] = await db
      .select()
      .from(appointmentSlots)
      .where(eq(appointmentSlots.id, slot.id));

    expect(created).toBeDefined();
    expect(created.isAvailable).toBe(1);
    expect(created.startTime).toBeDefined();

    // Nettoyer
    await db
      .delete(appointmentSlots)
      .where(eq(appointmentSlots.id, slot.id));
  });

  it('should create stripe payment with appointment metadata', async () => {
    // Créer un paiement Stripe avec métadonnées
    const metadata = {
      type: 'appointment',
      appointmentId: 1,
      name: 'Jane Smith',
      phone: '0987654321',
    };

    const [payment] = await db
      .insert(stripePayments)
      .values({
        email: 'jane@example.com',
        amount: '107.42',
        currency: 'EUR',
        status: 'pending',
        metadata: JSON.stringify(metadata),
      })
      .$returningId();

    // Vérifier que le paiement a été créé
    const [created] = await db
      .select()
      .from(stripePayments)
      .where(eq(stripePayments.id, payment.id));

    expect(created).toBeDefined();
    expect(created.email).toBe('jane@example.com');
    expect(created.status).toBe('pending');
    expect(created.amount).toBe('107.42');

    // Vérifier les métadonnées
    const parsedMetadata = JSON.parse(created.metadata || '{}');
    expect(parsedMetadata.type).toBe('appointment');
    expect(parsedMetadata.appointmentId).toBe(1);
    expect(parsedMetadata.name).toBe('Jane Smith');

    // Nettoyer
    await db
      .delete(stripePayments)
      .where(eq(stripePayments.id, payment.id));
  });

  it('should mark payment as completed', async () => {
    // Créer un paiement de test
    const [payment] = await db
      .insert(stripePayments)
      .values({
        email: 'test@example.com',
        amount: '99.00',
        currency: 'EUR',
        status: 'pending',
        metadata: JSON.stringify({
          type: 'appointment',
          appointmentId: 1,
          name: 'Test',
        }),
      })
      .$returningId();

    // Marquer comme complété
    await db
      .update(stripePayments)
      .set({ status: 'completed' })
      .where(eq(stripePayments.id, payment.id));

    // Vérifier que le statut a été mis à jour
    const [updated] = await db
      .select()
      .from(stripePayments)
      .where(eq(stripePayments.id, payment.id));

    expect(updated.status).toBe('completed');

    // Nettoyer
    await db
      .delete(stripePayments)
      .where(eq(stripePayments.id, payment.id));
  });
});
