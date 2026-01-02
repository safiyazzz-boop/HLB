import { mysqlTable, mysqlSchema, AnyMySqlColumn, index, int, varchar, timestamp, text, mysqlEnum, tinyint, boolean, json } from "drizzle-orm/mysql-core"
import { sql } from "drizzle-orm"
import { relations } from "drizzle-orm"

	export const adminUsers = mysqlTable("admin_users", {
		id: int().autoincrement().notNull(),
		username: varchar({ length: 100 }).notNull(),
		passwordHash: varchar({ length: 255 }).notNull(),
		email: varchar({ length: 320 }).notNull(),
		isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("admin_users_username_unique").on(table.username),
]);

export const appointments = mysqlTable("appointments", {
	id: int().autoincrement().notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	company: varchar({ length: 255 }),
	subject: text().notNull(),
	calendlySlot: text(),
	calendlyEventId: varchar({ length: 255 }),
	stripeSessionId: varchar({ length: 255 }).notNull(),
	stripePaymentId: varchar({ length: 255 }),
	amount: int().notNull(),
	status: varchar({ length: 50 }).default('pending').notNull(),
	teamsLink: text(),
	teamsLinkSent: tinyint().default(0).notNull(),
	reminderSent: tinyint().default(0).notNull(),
	reminderSentAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	paidAt: timestamp({ mode: 'string' }),
	scheduledAt: timestamp({ mode: 'string' }),
});

export const ebookFeedback = mysqlTable("ebook_feedback", {
	id: int().autoincrement().notNull(),
	email: varchar({ length: 320 }).notNull(),
	rating: int().notNull(),
	comment: text(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const masterclassPayments = mysqlTable("masterclass_payments", {
	id: int().autoincrement().notNull(),
	masterclassId: int().notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	companyName: varchar({ length: 255 }),
	companyType: varchar({ length: 100 }),
	stripePaymentId: varchar({ length: 255 }).notNull(),
	stripeSessionId: varchar({ length: 255 }).notNull(),
	amount: int().notNull(),
	status: varchar({ length: 50 }).default('pending').notNull(),
	teamsLinkSent: tinyint().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	paidAt: timestamp({ mode: 'string' }),
});

export const masterclassRegistrations = mysqlTable("masterclass_registrations", {
	id: int().autoincrement().notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	masterclassTitle: varchar({ length: 255 }).notNull(),
	masterclassDate: varchar({ length: 50 }).notNull(),
	companyName: varchar({ length: 255 }),
	companyType: varchar({ length: 100 }),
	message: text(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const masterclasses = mysqlTable("masterclasses", {
	id: int().autoincrement().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	date: varchar({ length: 50 }).notNull(),
	timeHour: varchar({ length: 10 }).notNull(),
	timeMinute: varchar({ length: 10 }).notNull(),
	timezone: varchar({ length: 50 }).default('America/Martinique').notNull(),
	price: int().default(3900).notNull(),
	maxParticipants: int(),
	teamsLink: text(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const newsletterSubscriptions = mysqlTable("newsletter_subscriptions", {
	id: int().autoincrement().notNull(),
	email: varchar({ length: 320 }).notNull(),
	trackingId: varchar({ length: 64 }).notNull(),
	ebookSent: tinyint().default(0).notNull(),
	ebookOpened: tinyint().default(0).notNull(),
	openedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	followupEmail1Sent: tinyint().default(0).notNull(),
	followupEmail1SentAt: timestamp({ mode: 'string' }),
	followupEmail1Opened: tinyint().default(0).notNull(),
	followupEmail2Sent: tinyint().default(0).notNull(),
	followupEmail2SentAt: timestamp({ mode: 'string' }),
	followupEmail2Opened: tinyint().default(0).notNull(),
},
(table) => [
	index("newsletter_subscriptions_email_unique").on(table.email),
	index("newsletter_subscriptions_trackingId_unique").on(table.trackingId),
]);

export const pageViews = mysqlTable("page_views", {
	id: int().autoincrement().notNull(),
	sessionId: varchar({ length: 64 }).notNull(),
	page: varchar({ length: 255 }).notNull(),
	enteredAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	exitedAt: timestamp({ mode: 'string' }),
	duration: int(),
});

export const privateAppointments = mysqlTable("private_appointments", {
	id: int().autoincrement().notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	companyName: varchar({ length: 255 }),
	companyType: varchar({ length: 100 }),
	preferredDate: varchar({ length: 50 }),
	preferredTime: varchar({ length: 50 }),
	subject: varchar({ length: 255 }).notNull(),
	message: text(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const referralCodes = mysqlTable("referral_codes", {
	id: int().autoincrement().notNull(),
	code: varchar({ length: 20 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	discountAmount: int().default(500).notNull(),
	usageCount: int().default(0).notNull(),
	maxUsage: int(),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	expiresAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("code").on(table.code),
]);

export const referralUses = mysqlTable("referral_uses", {
	id: int().autoincrement().notNull(),
	referralCodeId: int().notNull(),
	referrerEmail: varchar({ length: 320 }).notNull(),
	referredEmail: varchar({ length: 320 }).notNull(),
	referredFirstName: varchar({ length: 100 }).notNull(),
	referredLastName: varchar({ length: 100 }).notNull(),
	paymentType: varchar({ length: 50 }).notNull(),
	paymentId: int().notNull(),
	discountApplied: int().notNull(),
	originalAmount: int().notNull(),
	finalAmount: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const calendlySlots = mysqlTable("calendly_slots", {
	id: int().autoincrement().notNull(),
	calendlySlotId: varchar({ length: 255 }).notNull().unique(),
	startTime: timestamp({ mode: 'string' }).notNull(),
	endTime: timestamp({ mode: 'string' }).notNull(),
	isAvailable: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const appointmentReservations = mysqlTable("appointment_reservations", {
	id: int().autoincrement().notNull(),
	calenddlySlotId: varchar({ length: 255 }).notNull(),
	calenddlySlotStart: varchar({ length: 50 }).notNull(),
	calenddlySlotEnd: varchar({ length: 50 }).notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	company: varchar({ length: 255 }),
	subject: text().notNull(),
	stripeSessionId: varchar({ length: 255 }),
	status: mysqlEnum(['pending','confirmed','cancelled','expired']).default('pending').notNull(),
	expiresAt: timestamp({ mode: 'string' }).notNull(),
	appointmentId: int(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	confirmedAt: timestamp({ mode: 'string' }),
	cancelledAt: timestamp({ mode: 'string' }),
},
	(table) => [
		index("appointment_reservations_stripeSessionId_unique").on(table.stripeSessionId),
	]);

// Calendrier de rendez-vous en heure de Martinique (UTC-4)
export const appointmentSlots = mysqlTable("appointment_slots", {
	id: int().autoincrement().notNull(),
	startTime: timestamp({ mode: 'string' }).notNull(),
	endTime: timestamp({ mode: 'string' }).notNull(),
	isAvailable: tinyint().default(1).notNull(),
	appointmentId: int(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("appointment_slots_startTime").on(table.startTime),
	index("appointment_slots_isAvailable").on(table.isAvailable),
]);

// Réservations de rendez-vous
export const appointmentBookings = mysqlTable("appointment_bookings", {
	id: int().autoincrement().notNull(),
	slotId: int().notNull(),
	firstName: varchar({ length: 100 }).notNull(),
	lastName: varchar({ length: 100 }).notNull(),
	email: varchar({ length: 320 }).notNull(),
	phone: varchar({ length: 20 }).notNull(),
	subject: text().notNull(),
	status: mysqlEnum(['pending','confirmed','cancelled']).default('pending').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	confirmedAt: timestamp({ mode: 'string' }),
	cancelledAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("appointment_bookings_slotId").on(table.slotId),
	index("appointment_bookings_email").on(table.email),
]);

export type AppointmentReservation = typeof appointmentReservations.$inferSelect;
export type InsertAppointmentReservation = typeof appointmentReservations.$inferInsert;

export type AppointmentSlot = typeof appointmentSlots.$inferSelect;
export type InsertAppointmentSlot = typeof appointmentSlots.$inferInsert;

export type AppointmentBooking = typeof appointmentBookings.$inferSelect;
export type InsertAppointmentBooking = typeof appointmentBookings.$inferInsert;

export const users = mysqlTable("users", {
	id: int().autoincrement().notNull(),
	openId: varchar({ length: 64 }).notNull(),
	name: text(),
	email: varchar({ length: 320 }),
	loginMethod: varchar({ length: 64 }),
	role: mysqlEnum(['user','admin']).default('user').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	lastSignedIn: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
},
(table) => [
	index("users_openId_unique").on(table.openId),
]);

// Types inférés depuis les tables
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = typeof adminUsers.$inferInsert;

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

export type EbookFeedback = typeof ebookFeedback.$inferSelect;
export type InsertEbookFeedback = typeof ebookFeedback.$inferInsert;

export type MasterclassPayment = typeof masterclassPayments.$inferSelect;
export type InsertMasterclassPayment = typeof masterclassPayments.$inferInsert;

export type MasterclassRegistration = typeof masterclassRegistrations.$inferSelect;
export type InsertMasterclassRegistration = typeof masterclassRegistrations.$inferInsert;

export type Masterclass = typeof masterclasses.$inferSelect;
export type InsertMasterclass = typeof masterclasses.$inferInsert;

export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type InsertNewsletterSubscription = typeof newsletterSubscriptions.$inferInsert;

export type PageView = typeof pageViews.$inferSelect;
export type InsertPageView = typeof pageViews.$inferInsert;

export type PrivateAppointment = typeof privateAppointments.$inferSelect;
export type InsertPrivateAppointment = typeof privateAppointments.$inferInsert;

export type ReferralCode = typeof referralCodes.$inferSelect;
export type InsertReferralCode = typeof referralCodes.$inferInsert;

export type ReferralUse = typeof referralUses.$inferSelect;
export type InsertReferralUse = typeof referralUses.$inferInsert;

export type CalendlySlot = typeof calendlySlots.$inferSelect;
export type InsertCalendlySlot = typeof calendlySlots.$inferInsert;

// Import appointment-related schemas
export { calendrier, clients, rdv } from './schema-appointment';
export type { Calendrier, InsertCalendrier, Client, InsertClient, Rdv, InsertRdv } from './schema-appointment';
export { calendrierRelations, clientsRelations, rdvRelations } from './schema-appointment';
