import { mysqlTable, serial, datetime, tinyint, timestamp, varchar, text, int } from 'drizzle-orm/mysql-core';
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
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  subject: text('subject'),
  createdAt: timestamp('created_at').defaultNow(),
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
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull(),
  token: varchar('token', { length: 36 }).notNull(),
  downloadedAt: timestamp('downloaded_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type EbookDownload = typeof ebookDownloads.$inferSelect;
export type InsertEbookDownload = typeof ebookDownloads.$inferInsert;
