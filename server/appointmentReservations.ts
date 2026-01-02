/**
 * Fonctions de gestion des pré-réservations de rendez-vous
 * Gère le cycle de vie complet: création, confirmation, expiration, annulation
 */

import { getDb } from "./db";
import { appointmentReservations, InsertAppointmentReservation, AppointmentReservation } from "../drizzle/schema";
import { eq, and, lt } from "drizzle-orm";

/**
 * Crée une pré-réservation pour un créneau Calendly
 * La pré-réservation expire après 30 minutes
 */
export async function createAppointmentReservation(
  data: Omit<InsertAppointmentReservation, "createdAt" | "status" | "confirmedAt" | "cancelledAt" | "expiresAt">
): Promise<AppointmentReservation | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    // Calculer l'expiration (30 minutes à partir de maintenant)
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 19);

    await db
      .insert(appointmentReservations)
      .values({
        ...data,
        expiresAt,
        status: "pending",
      });

    // Récupérer la réservation créée
    const created = await db
      .select()
      .from(appointmentReservations)
      .where(and(
        eq(appointmentReservations.email, data.email),
        eq(appointmentReservations.status, "pending")
      ))
      .orderBy(appointmentReservations.createdAt)
      .limit(1);

    return created[0] || null;
  } catch (error) {
    console.error("[DB] Error creating appointment reservation:", error);
    return null;
  }
}

/**
 * Récupère une pré-réservation par son ID
 */
export async function getAppointmentReservationById(id: number): Promise<AppointmentReservation | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(appointmentReservations)
      .where(eq(appointmentReservations.id, id))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[DB] Error getting appointment reservation:", error);
    return null;
  }
}

/**
 * Récupère une pré-réservation par son Stripe Session ID
 */
export async function getAppointmentReservationByStripeSessionId(
  stripeSessionId: string
): Promise<AppointmentReservation | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(appointmentReservations)
      .where(eq(appointmentReservations.stripeSessionId, stripeSessionId))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[DB] Error getting appointment reservation by stripe session:", error);
    return null;
  }
}

/**
 * Récupère une pré-réservation par son Calendly Slot ID
 */
export async function getAppointmentReservationByCalendlySlotId(
  calendlySlotId: string
): Promise<AppointmentReservation | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(appointmentReservations)
      .where(
        and(
          eq(appointmentReservations.calendlySlotId, calendlySlotId),
          eq(appointmentReservations.status, "pending")
        )
      )
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[DB] Error getting appointment reservation by calendly slot:", error);
    return null;
  }
}

/**
 * Confirme une pré-réservation (après paiement réussi)
 */
export async function confirmAppointmentReservation(
  id: number,
  appointmentId: number
): Promise<AppointmentReservation | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    await db
      .update(appointmentReservations)
      .set({
        status: "confirmed",
        appointmentId,
        confirmedAt: now,
      })
      .where(eq(appointmentReservations.id, id));

    return getAppointmentReservationById(id);
  } catch (error) {
    console.error("[DB] Error confirming appointment reservation:", error);
    return null;
  }
}

/**
 * Annule une pré-réservation
 */
export async function cancelAppointmentReservation(id: number): Promise<AppointmentReservation | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    await db
      .update(appointmentReservations)
      .set({
        status: "cancelled",
        cancelledAt: now,
      })
      .where(eq(appointmentReservations.id, id));

    return getAppointmentReservationById(id);
  } catch (error) {
    console.error("[DB] Error cancelling appointment reservation:", error);
    return null;
  }
}

/**
 * Nettoie les pré-réservations expirées
 * À appeler régulièrement (via un cron job ou webhook)
 */
export async function cleanupExpiredReservations(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  try {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    await db
      .update(appointmentReservations)
      .set({ status: "expired" })
      .where(
        and(
          eq(appointmentReservations.status, "pending"),
          lt(appointmentReservations.expiresAt, now)
        )
      );

    return 0;
  } catch (error) {
    console.error("[DB] Error cleaning up expired reservations:", error);
    return 0;
  }
}

/**
 * Vérifie si un créneau Calendly est disponible (pas de réservation pending)
 */
export async function isCalendlySlotAvailable(calendlySlotId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return true;

  try {
    const result = await db
      .select()
      .from(appointmentReservations)
      .where(
        and(
          eq(appointmentReservations.calendlySlotId, calendlySlotId),
          eq(appointmentReservations.status, "pending")
        )
      )
      .limit(1);

    return result.length === 0;
  } catch (error) {
    console.error("[DB] Error checking slot availability:", error);
    return true;
  }
}

/**
 * Récupère toutes les pré-réservations actives (pending) d'un utilisateur
 */
export async function getActiveReservationsByEmail(email: string): Promise<AppointmentReservation[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db
      .select()
      .from(appointmentReservations)
      .where(
        and(
          eq(appointmentReservations.email, email),
          eq(appointmentReservations.status, "pending")
        )
      );

    return result;
  } catch (error) {
    console.error("[DB] Error getting active reservations:", error);
    return [];
  }
}
