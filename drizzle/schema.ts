import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, tinyint, boolean } from "drizzle-orm/mysql-core";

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

export const masterclassRegistrations = mysqlTable("masterclass_registrations", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  masterclassTitle: varchar("masterclassTitle", { length: 255 }).notNull(),
  masterclassDate: varchar("masterclassDate", { length: 50 }).notNull(),
  companyName: varchar("companyName", { length: 255 }),
  companyType: varchar("companyType", { length: 100 }),
  message: text("message"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MasterclassRegistration = typeof masterclassRegistrations.$inferSelect;
export type InsertMasterclassRegistration = typeof masterclassRegistrations.$inferInsert;

export const privateAppointments = mysqlTable("private_appointments", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  companyName: varchar("companyName", { length: 255 }),
  companyType: varchar("companyType", { length: 100 }),
  preferredDate: varchar("preferredDate", { length: 50 }),
  preferredTime: varchar("preferredTime", { length: 50 }),
  subject: varchar("subject", { length: 255 }).notNull(),
  message: text("message"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PrivateAppointment = typeof privateAppointments.$inferSelect;
export type InsertPrivateAppointment = typeof privateAppointments.$inferInsert;

export const masterclasses = mysqlTable("masterclasses", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  date: varchar("date", { length: 50 }).notNull(),
  timeHour: varchar("timeHour", { length: 10 }).notNull(),
  timeMinute: varchar("timeMinute", { length: 10 }).notNull(),
  timezone: varchar("timezone", { length: 50 }).default("America/Martinique").notNull(),
  price: int("price").default(4900).notNull(),
  maxParticipants: int("maxParticipants"),
  teamsLink: text("teamsLink"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Masterclass = typeof masterclasses.$inferSelect;
export type InsertMasterclass = typeof masterclasses.$inferInsert;

export const masterclassPayments = mysqlTable("masterclass_payments", {
  id: int("id").autoincrement().primaryKey(),
  masterclassId: int("masterclassId").notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  companyName: varchar("companyName", { length: 255 }),
  companyType: varchar("companyType", { length: 100 }),
  stripePaymentId: varchar("stripePaymentId", { length: 255 }).notNull(),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }).notNull(),
  amount: int("amount").notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  teamsLinkSent: tinyint("teamsLinkSent").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  paidAt: timestamp("paidAt"),
});

export type MasterclassPayment = typeof masterclassPayments.$inferSelect;
export type InsertMasterclassPayment = typeof masterclassPayments.$inferInsert;

export const newsletterSubscriptions = mysqlTable("newsletter_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  trackingId: varchar("trackingId", { length: 64 }).notNull().unique(),
  ebookSent: tinyint("ebookSent").default(0).notNull(),
  ebookOpened: tinyint("ebookOpened").default(0).notNull(),
  openedAt: timestamp("openedAt"),
  followupEmail1Sent: tinyint("followupEmail1Sent").default(0).notNull(),
  followupEmail1SentAt: timestamp("followupEmail1SentAt"),
  followupEmail1Opened: tinyint("followupEmail1Opened").default(0).notNull(),
  followupEmail2Sent: tinyint("followupEmail2Sent").default(0).notNull(),
  followupEmail2SentAt: timestamp("followupEmail2SentAt"),
  followupEmail2Opened: tinyint("followupEmail2Opened").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type InsertNewsletterSubscription = typeof newsletterSubscriptions.$inferInsert;
export const ebookFeedback = mysqlTable("ebook_feedback", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  rating: int("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EbookFeedback = typeof ebookFeedback.$inferSelect;
export type InsertEbookFeedback = typeof ebookFeedback.$inferInsert;

export const pageViews = mysqlTable("page_views", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("sessionId", { length: 64 }).notNull(),
  page: varchar("page", { length: 255 }).notNull(),
  enteredAt: timestamp("enteredAt").defaultNow().notNull(),
  exitedAt: timestamp("exitedAt"),
  duration: int("duration"), // in seconds
});

export type PageView = typeof pageViews.$inferSelect;
export type InsertPageView = typeof pageViews.$inferInsert;

export const adminUsers = mysqlTable("admin_users", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = typeof adminUsers.$inferInsert;

export const appointmentPayments = mysqlTable("appointment_payments", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  stripePaymentId: varchar("stripePaymentId", { length: 255 }).notNull(),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }).notNull().unique(),
  amount: int("amount").notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  calendlySlot: text("calendlySlot"),
  appointmentDateTime: timestamp("appointmentDateTime"),
  teamsLink: text("teamsLink"),
  confirmationEmailSent: tinyint("confirmationEmailSent").default(0).notNull(),
  confirmationEmailSentAt: timestamp("confirmationEmailSentAt"),
  reminderEmailSent: tinyint("reminderEmailSent").default(0).notNull(),
  reminderEmailSentAt: timestamp("reminderEmailSentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  paidAt: timestamp("paidAt"),
});

export type AppointmentPayment = typeof appointmentPayments.$inferSelect;
export type InsertAppointmentPayment = typeof appointmentPayments.$inferInsert;


export const ebooks = mysqlTable("ebooks", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileSize: int("fileSize"), // in bytes
  downloadCount: int("downloadCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;

export const ebookDownloads = mysqlTable("ebook_downloads", {
  id: int("id").autoincrement().primaryKey(),
  ebookId: int("ebookId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  firstName: varchar("firstName", { length: 100 }),
  lastName: varchar("lastName", { length: 100 }),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
  userAgent: text("userAgent"),
  ipAddress: varchar("ipAddress", { length: 45 }),
});

export type EbookDownload = typeof ebookDownloads.$inferSelect;
export type InsertEbookDownload = typeof ebookDownloads.$inferInsert;

export const masterclassFeedback = mysqlTable("masterclass_feedback", {
  id: int("id").autoincrement().primaryKey(),
  masterclassId: int("masterclassId").notNull(),
  masterclassTitle: varchar("masterclassTitle", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  firstName: varchar("firstName", { length: 100 }),
  lastName: varchar("lastName", { length: 100 }),
  rating: int("rating").notNull(), // 1-5 stars
  contentQuality: int("contentQuality"), // 1-5 stars
  presenterQuality: int("presenterQuality"), // 1-5 stars
  pacing: int("pacing"), // 1-5 stars
  interactivity: int("interactivity"), // 1-5 stars
  wouldRecommend: boolean("wouldRecommend"),
  comment: text("comment"),
  suggestedTopics: text("suggestedTopics"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MasterclassFeedback = typeof masterclassFeedback.$inferSelect;
export type InsertMasterclassFeedback = typeof masterclassFeedback.$inferInsert;

export const referralCodes = mysqlTable("referral_codes", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  discountAmount: int("discountAmount").notNull().default(500), // 5€ en centimes
  usageCount: int("usageCount").notNull().default(0),
  maxUsage: int("maxUsage"), // null = illimité
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});

export type ReferralCode = typeof referralCodes.$inferSelect;
export type InsertReferralCode = typeof referralCodes.$inferInsert;

export const referralUses = mysqlTable("referral_uses", {
  id: int("id").autoincrement().primaryKey(),
  referralCodeId: int("referralCodeId").notNull(),
  referrerEmail: varchar("referrerEmail", { length: 320 }).notNull(),
  referredEmail: varchar("referredEmail", { length: 320 }).notNull(),
  referredFirstName: varchar("referredFirstName", { length: 100 }).notNull(),
  referredLastName: varchar("referredLastName", { length: 100 }).notNull(),
  paymentType: varchar("paymentType", { length: 50 }).notNull(), // "masterclass" ou "appointment"
  paymentId: int("paymentId").notNull(),
  discountApplied: int("discountApplied").notNull(), // 5€ en centimes
  originalAmount: int("originalAmount").notNull(),
  finalAmount: int("finalAmount").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReferralUse = typeof referralUses.$inferSelect;
export type InsertReferralUse = typeof referralUses.$inferInsert;

export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  company: varchar("company", { length: 255 }),
  subject: text("subject").notNull(),
  calendlySlot: text("calendlySlot"),
  calendlyEventId: varchar("calendlyEventId", { length: 255 }),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }).notNull(),
  stripePaymentId: varchar("stripePaymentId", { length: 255 }),
  amount: int("amount").notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, paid, cancelled
  teamsLink: text("teamsLink"),
  teamsLinkSent: tinyint("teamsLinkSent").default(0).notNull(),
  reminderSent: tinyint("reminderSent").default(0).notNull(),
  reminderSentAt: timestamp("reminderSentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  paidAt: timestamp("paidAt"),
  scheduledAt: timestamp("scheduledAt"),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

/**
 * Table pour les pré-réservations de créneaux Calendly
 * Utilisée pour bloquer temporairement un créneau pendant le flux de paiement
 */
export const appointmentReservations = mysqlTable("appointment_reservations", {
  id: int("id").autoincrement().primaryKey(),
  calendlySlotId: varchar("calendlySlotId", { length: 255 }).notNull(),
  calendlySlotStart: varchar("calendlySlotStart", { length: 50 }).notNull(), // ISO 8601 format
  calendlySlotEnd: varchar("calendlySlotEnd", { length: 50 }).notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  company: varchar("company", { length: 255 }),
  subject: text("subject").notNull(),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }).unique(),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled", "expired"]).default("pending").notNull(),
  // Expiration de la pré-réservation (30 minutes par défaut)
  expiresAt: timestamp("expiresAt").notNull(),
  // Après confirmation du paiement
  appointmentId: int("appointmentId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  confirmedAt: timestamp("confirmedAt"),
  cancelledAt: timestamp("cancelledAt"),
});

export type AppointmentReservation = typeof appointmentReservations.$inferSelect;
export type InsertAppointmentReservation = typeof appointmentReservations.$inferInsert;
