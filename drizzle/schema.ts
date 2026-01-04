import { mysqlTable, serial, datetime, tinyint, timestamp, varchar, text, int, decimal } from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

export const appointmentSlots = mysqlTable('appointment_slots', {
  id: serial('id').primaryKey(),
  startTime: datetime('start_time').notNull(),
  endTime: datetime('end_time').notNull(),
  isAvailable: tinyint('is_available').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type AppointmentSlot = typeof appointmentSlots.$inferSelect;
export type InsertAppointmentSlot = typeof appointmentSlots.$inferInsert;

export const appointments = mysqlTable('appointments', {
  id: serial('id').primaryKey(),
  slotId: int('slot_id').notNull(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  companyType: varchar('company_type', { length: 100 }), // EI, EURL, SARL, SASU, SAS, Autre
  subject: text('subject'),
  message: text('message'),
  status: varchar('status', { length: 50 }).default('pre-reserved'), // pre-reserved, paid, confirmed
  stripeSessionId: varchar('stripe_session_id', { length: 255 }),
  stripePaymentStatus: varchar('stripe_payment_status', { length: 50 }).default('pending'),
  teamsLink: varchar('teams_link', { length: 500 }),
  timezone: varchar('timezone', { length: 100 }).default('Europe/Paris'), // Fuseau horaire du visiteur
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  slot: one(appointmentSlots, {
    fields: [appointments.slotId],
    references: [appointmentSlots.id],
  }),
}));

export const ebookDownloads = mysqlTable('ebook_downloads', {
  id: int('id').primaryKey().autoincrement(),
  email: varchar('email', { length: 255 }).notNull(),
  token: varchar('token', { length: 36 }).notNull(),
  downloadedAt: timestamp('downloaded_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type EbookDownload = typeof ebookDownloads.$inferSelect;
export type InsertEbookDownload = typeof ebookDownloads.$inferInsert;

export const masterclasses = mysqlTable('masterclasses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  date: datetime('date').notNull(),
  priceHt: decimal('price_ht', { precision: 10, scale: 2 }).notNull(),
  placesTotal: int('places_total').default(20),
  placesAvailable: int('places_available').default(20),
  teamsLink: varchar('teams_link', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export type Masterclass = typeof masterclasses.$inferSelect;
export type InsertMasterclass = typeof masterclasses.$inferInsert;

export const masterclassRegistrations = mysqlTable('masterclass_registrations', {
  id: serial('id').primaryKey(),
  masterclassId: int('masterclass_id').notNull(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  email: varchar('email', { length: 255 }).notNull(),
  companyType: varchar('company_type', { length: 255 }),
  status: varchar('status', { length: 32 }).notNull().default('pending'),
  timezone: varchar('timezone', { length: 100 }).default('Europe/Paris'), // Fuseau horaire du visiteur
  createdAt: timestamp('created_at').defaultNow(),
});

export type MasterclassRegistration = typeof masterclassRegistrations.$inferSelect;
export type InsertMasterclassRegistration = typeof masterclassRegistrations.$inferInsert;

export const stripePayments = mysqlTable('stripe_payments', {
  id: serial('id').primaryKey(),
  sessionId: varchar('session_id', { length: 255 }).unique(),
  customerId: varchar('customer_id', { length: 255 }),
  email: varchar('email', { length: 255 }).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('EUR'),
  status: varchar('status', { length: 50 }).default('pending'),
  paymentIntentId: varchar('payment_intent_id', { length: 255 }),
  invoiceId: varchar('invoice_id', { length: 255 }),
  metadata: text('metadata'), // JSON string: { type: 'masterclass' | 'appointment', id: number }
  createdAt: timestamp('created_at').defaultNow(),
  completedAt: timestamp('completed_at'),
});

export type StripePayment = typeof stripePayments.$inferSelect;
export type InsertStripePayment = typeof stripePayments.$inferInsert;

export const reminderEmails = mysqlTable('reminder_emails', {
  id: serial('id').primaryKey(),
  registrationId: int('registration_id').notNull(),
  masterclassId: int('masterclass_id').notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  scheduledFor: datetime('scheduled_for').notNull(),
  sentAt: timestamp('sent_at'),
  status: varchar('status', { length: 32 }).notNull().default('pending'), // pending, sent, failed
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type ReminderEmail = typeof reminderEmails.$inferSelect;
export type InsertReminderEmail = typeof reminderEmails.$inferInsert;
