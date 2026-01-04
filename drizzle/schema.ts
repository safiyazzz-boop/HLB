import { mysqlTable, mysqlSchema, AnyMySqlColumn, int, datetime, timestamp, varchar, text, index, json, foreignKey, mysqlEnum, decimal, tinyint, bigint } from "drizzle-orm/mysql-core"
import { sql } from "drizzle-orm"

export const appointmentSlots = mysqlTable("appointment_slots", {
	id: int().autoincrement().notNull(),
	startTime: datetime("start_time", { mode: 'string'}).notNull(),
	endTime: datetime("end_time", { mode: 'string'}).notNull(),
	isAvailable: tinyint("is_available").default(1),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().onUpdateNow(),
});

export const appointments = mysqlTable("appointments", {
	id: int().autoincrement().notNull(),
	slotId: int("slot_id").notNull(),
	name: varchar({ length: 255 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	message: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
});

export const calendrier = mysqlTable("calendrier", {
	id: int().autoincrement().notNull(),
	dateTime: varchar({ length: 50 }).notNull(),
	disponible: tinyint().default(1).notNull(),
	preReserveUntil: timestamp({ mode: 'string' }),
	lienTeams: text(),
	calendlyEventUri: varchar({ length: 500 }),
	calendlyMetadata: json(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("calendrier_dateTime_unique").on(table.dateTime),
]);

export const clientActions = mysqlTable("client_actions", {
	id: int().autoincrement().notNull(),
	clientId: int("client_id").notNull().references(() => clients.id, { onDelete: "cascade" } ),
	actionType: mysqlEnum("action_type", ['newsletter','ebook_download','rdv_request','masterclass_registration']).notNull(),
	actionData: json("action_data").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
});

export const clients = mysqlTable("clients", {
	id: int().autoincrement().notNull(),
	email: varchar({ length: 255 }).notNull(),
	firstName: varchar("first_name", { length: 255 }),
	lastName: varchar("last_name", { length: 255 }),
	phone: varchar({ length: 50 }),
	companyName: varchar("company_name", { length: 255 }),
	companyType: varchar("company_type", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
},
(table) => [
	index("email").on(table.email),
]);

export const ebookDownloads = mysqlTable("ebook_downloads", {
	id: bigint({ mode: "number" }).autoincrement().notNull(),
	email: varchar({ length: 255 }).notNull(),
	token: varchar({ length: 36 }).notNull(),
	downloadedAt: timestamp("downloaded_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
},
(table) => [
	index("id").on(table.id),
]);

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
	masterclassId: int("masterclass_id").notNull(),
	firstName: varchar("first_name", { length: 255 }).notNull(),
	lastName: varchar("last_name", { length: 255 }).notNull(),
	phone: varchar({ length: 50 }),
	email: varchar({ length: 255 }).notNull(),
	companyType: varchar("company_type", { length: 255 }),
	stripePaymentId: varchar("stripe_payment_id", { length: 255 }),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
	status: varchar({ length: 32 }).default('pending').notNull(),
});

export const masterclasses = mysqlTable("masterclasses", {
	id: int().autoincrement().notNull(),
	title: varchar({ length: 255 }).notNull(),
	date: datetime({ mode: 'string'}).notNull(),
	priceHt: decimal("price_ht", { precision: 10, scale: 2 }).notNull(),
	placesTotal: int("places_total").default(20),
	placesAvailable: int("places_available").default(20),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
	hour: varchar({ length: 50 }).default('10h00').notNull(),
	timezone: varchar({ length: 100 }).default('UTC-4, heure de Martinique').notNull(),
	teamsLink: varchar("teams_link", { length: 500 }),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().onUpdateNow(),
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

export const stripePayments = mysqlTable("stripe_payments", {
	id: int().autoincrement().notNull(),
	sessionId: varchar("session_id", { length: 255 }),
	customerId: varchar("customer_id", { length: 255 }),
	email: varchar({ length: 255 }).notNull(),
	amount: decimal({ precision: 10, scale: 2 }).notNull(),
	currency: varchar({ length: 3 }).default('EUR'),
	status: varchar({ length: 50 }).default('pending'),
	paymentIntentId: varchar("payment_intent_id", { length: 255 }),
	invoiceId: varchar("invoice_id", { length: 255 }),
	metadata: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
	completedAt: timestamp("completed_at", { mode: 'string' }),
});

export const reminderEmails = mysqlTable("reminder_emails", {
  id: int("id").autoincrement().primaryKey(),
  registrationId: int("registration_id").notNull(),
  masterclassId: int("masterclass_id").notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  scheduledFor: datetime("scheduled_for").notNull(),
  sentAt: datetime("sent_at"),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { mode: 'string' }).default('CURRENT_TIMESTAMP'),
});

export type ReminderEmail = typeof reminderEmails.$inferSelect;
export type InsertReminderEmail = typeof reminderEmails.$inferInsert;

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
