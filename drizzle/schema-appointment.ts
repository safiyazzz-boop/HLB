import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Table calendrier - Gère les créneaux disponibles pour les rendez-vous exploratoires
 * Synchronisée avec Calendly via cron job
 */
export const calendrier = mysqlTable("calendrier", {
  id: int("id").autoincrement().primaryKey(),
  // Date et heure du créneau (ISO format: "2025-01-15T14:00:00Z")
  dateTime: varchar("dateTime", { length: 50 }).notNull().unique(),
  // Statut du créneau
  disponible: boolean("disponible").default(true).notNull(),
  // Timestamp jusqu'auquel le créneau est pré-réservé (null si disponible)
  preReserveUntil: timestamp("preReserveUntil"),
  // Lien Teams généré après confirmation du paiement
  lienTeams: text("lienTeams"),
  // URI de l'événement Calendly
  calendlyEventUri: varchar("calendlyEventUri", { length: 500 }),
  // Métadonnées Calendly (JSON)
  calendlyMetadata: json("calendlyMetadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Calendrier = typeof calendrier.$inferSelect;
export type InsertCalendrier = typeof calendrier.$inferInsert;

/**
 * Table clients - Stocke les informations des clients
 */
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  nom: varchar("nom", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  telephone: varchar("telephone", { length: 20 }),
  entreprise: varchar("entreprise", { length: 255 }),
  // Array JSON des prestations achetées: ["rdv-exploratoire", "masterclass-1", ...]
  prestations: json("prestations").default([]).notNull(),
  // Commentaires internes sur le client
  commentaires: text("commentaires"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

/**
 * Table rdv - Gère les rendez-vous exploratoires
 */
export const rdv = mysqlTable("rdv", {
  id: int("id").autoincrement().primaryKey(),
  // Références aux tables clients et calendrier
  clientId: int("clientId").notNull(),
  creneauId: int("creneauId").notNull(),
  // Statut du rendez-vous
  statut: mysqlEnum("statut", ["pré-réservé", "confirmé", "annulé", "complété"]).default("pré-réservé").notNull(),
  // Lien Teams pour le rendez-vous
  lienTeams: text("lienTeams"),
  // Sujet/description du rendez-vous
  sujet: text("sujet"),
  // Montant payé (en centimes)
  montant: int("montant"),
  // ID de session Stripe
  stripeSessionId: varchar("stripeSessionId", { length: 255 }),
  // ID de paiement Stripe
  stripePaymentId: varchar("stripePaymentId", { length: 255 }),
  // Statut du paiement
  paiementStatut: mysqlEnum("paiementStatut", ["pending", "succeeded", "failed", "canceled"]).default("pending").notNull(),
  // Timestamps
  paiementAt: timestamp("paiementAt"),
  confirmationEmailSentAt: timestamp("confirmationEmailSentAt"),
  reminderEmailSentAt: timestamp("reminderEmailSentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Rdv = typeof rdv.$inferSelect;
export type InsertRdv = typeof rdv.$inferInsert;

/**
 * Relations Drizzle ORM
 */
export const calendrierRelations = relations(calendrier, ({ many }) => ({
  rdvs: many(rdv),
}));

export const clientsRelations = relations(clients, ({ many }) => ({
  rdvs: many(rdv),
}));

export const rdvRelations = relations(rdv, ({ one }) => ({
  client: one(clients, {
    fields: [rdv.clientId],
    references: [clients.id],
  }),
  creneau: one(calendrier, {
    fields: [rdv.creneauId],
    references: [calendrier.id],
  }),
}));
