import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, datetime, tinyint, foreignKey } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Appointment Slots Table
export const appointmentSlots = mysqlTable(
  "appointment_slots",
  {
    id: int("id").autoincrement().primaryKey(),
    start_time: datetime("start_time").notNull(),
    end_time: datetime("end_time").notNull(),
    is_available: tinyint("is_available").default(1).notNull(),
    created_at: timestamp("created_at").defaultNow().notNull(),
    updated_at: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    idx_start_time: { name: "idx_start_time", columns: [table.start_time] },
    idx_is_available: { name: "idx_is_available", columns: [table.is_available] },
  })
);

export type AppointmentSlot = typeof appointmentSlots.$inferSelect;
export type InsertAppointmentSlot = typeof appointmentSlots.$inferInsert;

// Appointment Bookings Table
export const appointmentBookings = mysqlTable(
  "appointment_bookings",
  {
    id: int("id").autoincrement().primaryKey(),
    slot_id: int("slot_id").notNull(),
    first_name: varchar("first_name", { length: 100 }).notNull(),
    last_name: varchar("last_name", { length: 100 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    subject: text("subject"),
    payment_status: mysqlEnum("payment_status", ["pending", "confirmed", "cancelled"]).default("pending").notNull(),
    created_at: timestamp("created_at").defaultNow().notNull(),
    confirmed_at: timestamp("confirmed_at"),
    cancelled_at: timestamp("cancelled_at"),
  },
  (table) => ({
    idx_email: { name: "idx_email", columns: [table.email] },
    idx_payment_status: { name: "idx_payment_status", columns: [table.payment_status] },
    idx_slot_id: { name: "idx_slot_id", columns: [table.slot_id] },
    fk_slot_id: foreignKey({
      columns: [table.slot_id],
      foreignColumns: [appointmentSlots.id],
    }),
  })
);

export type AppointmentBooking = typeof appointmentBookings.$inferSelect;
export type InsertAppointmentBooking = typeof appointmentBookings.$inferInsert;

// Clients Table
export const clients = mysqlTable(
  "clients",
  {
    id: int("id").autoincrement().primaryKey(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    first_name: varchar("first_name", { length: 255 }),
    last_name: varchar("last_name", { length: 255 }),
    phone: varchar("phone", { length: 50 }),
    company_name: varchar("company_name", { length: 255 }),
    company_type: varchar("company_type", { length: 100 }),
    created_at: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    idx_email: { name: "idx_email", columns: [table.email] },
  })
);

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

// Client Actions Table
export const clientActions = mysqlTable(
  "client_actions",
  {
    id: int("id").autoincrement().primaryKey(),
    client_id: int("client_id").notNull(),
    action_type: mysqlEnum("action_type", ["newsletter", "ebook_download", "rdv_request", "masterclass_registration"]).notNull(),
    action_data: text("action_data").notNull(), // JSON stringified
    created_at: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    idx_client_id: { name: "idx_client_id", columns: [table.client_id] },
    idx_action_type: { name: "idx_action_type", columns: [table.action_type] },
    fk_client_id: foreignKey({
      columns: [table.client_id],
      foreignColumns: [clients.id],
    }),
  })
);

export type ClientAction = typeof clientActions.$inferSelect;
export type InsertClientAction = typeof clientActions.$inferInsert;

// Masterclasses Table
export const masterclasses = mysqlTable(
  "masterclasses",
  {
    id: int("id").autoincrement().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    note: text("note"),
    price_ht: varchar("price_ht", { length: 20 }).default("49.00").notNull(),
    visible: tinyint("visible").default(1).notNull(),
    date_time: datetime("date_time").notNull(),
    created_at: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    idx_visible: { name: "idx_visible", columns: [table.visible] },
    idx_date_time: { name: "idx_date_time", columns: [table.date_time] },
  })
);

export type Masterclass = typeof masterclasses.$inferSelect;
export type InsertMasterclass = typeof masterclasses.$inferInsert;

// Ebooks Table
export const ebooks = mysqlTable(
  "ebooks",
  {
    id: int("id").autoincrement().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    filename: varchar("filename", { length: 255 }).notNull(),
    price_ht: varchar("price_ht", { length: 20 }).default("0.00").notNull(),
    visible: tinyint("visible").default(1).notNull(),
    created_at: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    idx_visible: { name: "idx_visible", columns: [table.visible] },
  })
);

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;

// Ebook Views Table (tracking)
export const ebookViews = mysqlTable(
  "ebook_views",
  {
    id: int("id").autoincrement().primaryKey(),
    client_id: int("client_id"),
    ebook_id: int("ebook_id").notNull(),
    page_number: int("page_number"),
    viewed_at: timestamp("viewed_at").defaultNow().notNull(),
  },
  (table) => ({
    idx_client_id: { name: "idx_client_id", columns: [table.client_id] },
    idx_ebook_id: { name: "idx_ebook_id", columns: [table.ebook_id] },
    fk_client_id: foreignKey({
      columns: [table.client_id],
      foreignColumns: [clients.id],
    }),
    fk_ebook_id: foreignKey({
      columns: [table.ebook_id],
      foreignColumns: [ebooks.id],
    }),
  })
);

export type EbookView = typeof ebookViews.$inferSelect;
export type InsertEbookView = typeof ebookViews.$inferInsert;

// TODO: Add your tables here