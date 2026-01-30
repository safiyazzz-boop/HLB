import { mysqlTable, serial, datetime, tinyint, timestamp, varchar, text, int, decimal } from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';
import { index, uniqueIndex } from 'drizzle-orm/mysql-core';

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
  phone: varchar('phone', { length: 50 }),
  message: text('message'),
  stripeSessionId: varchar('stripe_session_id', { length: 255 }),
  stripePaymentStatus: varchar('stripe_payment_status', { length: 50 }).default('pending'),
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
  id: int('id').primaryKey().autoincrement(),
  email: varchar('email', { length: 255 }).notNull(),
  token: varchar('token', { length: 36 }).notNull(),
  source: varchar('source', { length: 100 }).default('direct'), // 'instagram', 'whatsapp', 'direct', etc.
  downloadedAt: timestamp('downloaded_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type EbookDownload = typeof ebookDownloads.$inferSelect;
export type InsertEbookDownload = typeof ebookDownloads.$inferInsert;

// ===== EBOOK TOKENS (PRE-GENERATED FOR SOURCES) =====
export const ebookTokens = mysqlTable('ebook_tokens', {
  id: serial('id').primaryKey(),
  token: varchar('token', { length: 36 }).notNull().unique(),
  source: varchar('source', { length: 100 }).notNull(), // 'instagram', 'whatsapp', etc.
  isActive: tinyint('is_active').default(1),
  usageCount: int('usage_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  expiresAt: timestamp('expires_at'),
});

export type EbookToken = typeof ebookTokens.$inferSelect;
export type InsertEbookToken = typeof ebookTokens.$inferInsert;

export const masterclasses = mysqlTable('masterclasses', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  subtitle: varchar('subtitle', { length: 255 }),
  description: text('description'),
  priceCents: int('price_cents').notNull().default(0),
  currency: varchar('currency', { length: 10 }).notNull().default('EUR'),
  isVisible: tinyint('is_visible').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type Masterclass = typeof masterclasses.$inferSelect;
export type InsertMasterclass = typeof masterclasses.$inferInsert;

export const masterclassSessions = mysqlTable(
  'masterclass_sessions',
  {
    id: serial('id').primaryKey(),
    masterclassId: int('masterclass_id').notNull().references(() => masterclasses.id, { onDelete: 'cascade' }),
    startAtUtc: datetime('start_at_utc').notNull(),
    durationMinutes: int('duration_minutes').notNull().default(90),
    isActive: tinyint('is_active').notNull().default(1),
    capacity: int('capacity').notNull().default(20),
    meetingUrl: text('meeting_url'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
  },
  (t) => ({
    masterclassIdx: index('mcs_masterclass_idx').on(t.masterclassId),
    startIdx: index('mcs_start_idx').on(t.startAtUtc),
    uniqMasterclassStart: uniqueIndex('mcs_unique_masterclass_start').on(t.masterclassId, t.startAtUtc),
  })
);

export type MasterclassSession = typeof masterclassSessions.$inferSelect;
export type InsertMasterclassSession = typeof masterclassSessions.$inferInsert;

export const masterclassRegistrations = mysqlTable(
  'masterclass_registrations',
  {
    id: serial('id').primaryKey(),
    masterclassId: int('masterclass_id').notNull().references(() => masterclasses.id, { onDelete: 'cascade' }),
    sessionId: int('session_id').notNull().references(() => masterclassSessions.id, { onDelete: 'cascade' }),
    firstName: varchar('first_name', { length: 120 }).notNull().default(''),
    lastName: varchar('last_name', { length: 120 }).notNull().default(''),
    email: varchar('email', { length: 255 }).notNull(),
    stripeCheckoutSessionId: varchar('stripe_checkout_session_id', { length: 255 }),
    stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
    status: varchar('status', { length: 32 }).notNull().default('confirmed'),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => ({
    sessionIdx: index('mcr_session_idx').on(t.sessionId),
    emailIdx: index('mcr_email_idx').on(t.email),
    uniqEmailPerSession: uniqueIndex('mcr_unique_email_session').on(t.sessionId, t.email),
  })
);

export type MasterclassRegistration = typeof masterclassRegistrations.$inferSelect;
export type InsertMasterclassRegistration = typeof masterclassRegistrations.$inferInsert;

export const masterclassesRelations = relations(masterclasses, ({ many }) => ({
  sessions: many(masterclassSessions),
}));

export const masterclassSessionsRelations = relations(masterclassSessions, ({ one, many }) => ({
  masterclass: one(masterclasses, {
    fields: [masterclassSessions.masterclassId],
    references: [masterclasses.id],
  }),
  registrations: many(masterclassRegistrations),
}));

export const masterclassRegistrationsRelations = relations(masterclassRegistrations, ({ one }) => ({
  masterclass: one(masterclasses, {
    fields: [masterclassRegistrations.masterclassId],
    references: [masterclasses.id],
  }),
  session: one(masterclassSessions, {
    fields: [masterclassRegistrations.sessionId],
    references: [masterclassSessions.id],
  }),
}));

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

// ===== ADMIN & USERS =====
export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).default('user'), // 'admin' | 'user'
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ===== ADMIN ACCOUNTS (Email/Password Authentication) =====
export const adminAccounts = mysqlTable('admin_accounts', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  emailVerified: tinyint('email_verified').default(0),
  verificationToken: varchar('verification_token', { length: 64 }),
  verificationTokenExpires: timestamp('verification_token_expires'),
  resetToken: varchar('reset_token', { length: 64 }),
  resetTokenExpires: timestamp('reset_token_expires'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type AdminAccount = typeof adminAccounts.$inferSelect;
export type InsertAdminAccount = typeof adminAccounts.$inferInsert;

// ===== EBOOKS =====
export const ebooks = mysqlTable('ebooks', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  fileUrl: varchar('file_url', { length: 500 }).notNull(), // S3 URL
  fileKey: varchar('file_key', { length: 500 }).notNull(), // S3 key for reference
  price: decimal('price', { precision: 10, scale: 2 }).default('0'),
  visible: tinyint('visible').default(1),
  archived: tinyint('archived').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;

export const ebookDownloadTracking = mysqlTable('ebook_download_tracking', {
  id: serial('id').primaryKey(),
  ebookId: int('ebook_id').notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  downloadedAt: timestamp('downloaded_at').defaultNow(),
  ipAddress: varchar('ip_address', { length: 50 }),
});

export type EbookDownloadTracking = typeof ebookDownloadTracking.$inferSelect;
export type InsertEbookDownloadTracking = typeof ebookDownloadTracking.$inferInsert;

// ===== PROSPECTS / CLIENTS CRM =====
export const prospects = mysqlTable('prospects', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  firstName: varchar('first_name', { length: 255 }),
  lastName: varchar('last_name', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  company: varchar('company', { length: 255 }),
  industry: varchar('industry', { length: 255 }),
  source: varchar('source', { length: 100 }), // 'website', 'referral', 'masterclass', etc.
  status: varchar('status', { length: 50 }).default('prospect'), // 'prospect', 'qualified', 'client', 'inactive'
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type Prospect = typeof prospects.$inferSelect;
export type InsertProspect = typeof prospects.$inferInsert;

// ===== ACTION HISTORY =====
export const actionHistory = mysqlTable('action_history', {
  id: serial('id').primaryKey(),
  prospectId: int('prospect_id').notNull(),
  actionType: varchar('action_type', { length: 100 }).notNull(), // 'ebook_request', 'contact_message', 'ebook_download', 'masterclass_registration', 'appointment', 'payment'
  actionDate: timestamp('action_date').defaultNow(),
  details: text('details'), // JSON string with action-specific data
  teamsLink: varchar('teams_link', { length: 500 }), // For masterclass/appointment
  createdAt: timestamp('created_at').defaultNow(),
});

export type ActionHistory = typeof actionHistory.$inferSelect;
export type InsertActionHistory = typeof actionHistory.$inferInsert;

// ===== ANALYTICS =====
export const analytics = mysqlTable('analytics', {
  id: serial('id').primaryKey(),
  date: datetime('date').notNull(),
  visitors: int('visitors').default(0),
  conversions: int('conversions').default(0),
  revenue: decimal('revenue', { precision: 10, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
});

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

// ===== REMINDERS =====
export const reminders = mysqlTable('reminders', {
  id: serial('id').primaryKey(),
  prospectId: int('prospect_id').notNull(),
  type: varchar('type', { length: 100 }).notNull(), // 'masterclass_24h', 'appointment_24h', etc.
  scheduledAt: datetime('scheduled_at').notNull(),
  sentAt: timestamp('sent_at'),
  status: varchar('status', { length: 50 }).default('pending'), // 'pending', 'sent', 'failed'
  createdAt: timestamp('created_at').defaultNow(),
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = typeof reminders.$inferInsert;

// ===== DOCUMENTS =====
export const documents = mysqlTable('documents', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  fileUrl: varchar('file_url', { length: 500 }).notNull(), // S3 URL
  fileKey: varchar('file_key', { length: 500 }).notNull(), // S3 key for reference
  fileName: varchar('file_name', { length: 255 }).notNull(),
  fileSize: int('file_size'), // in bytes
  mimeType: varchar('mime_type', { length: 100 }).default('application/pdf'),
  uploadedBy: varchar('uploaded_by', { length: 255 }), // admin email
  isActive: tinyint('is_active').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

// ===== DOCUMENT ACCESS LINKS =====
export const documentAccessLinks = mysqlTable(
  'document_access_links',
  {
    id: serial('id').primaryKey(),
    documentId: int('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
    token: varchar('token', { length: 64 }).notNull().unique(),
    comment: varchar('comment', { length: 255 }), // e.g., client name
    expiresAt: timestamp('expires_at'), // null = permanent
    isActive: tinyint('is_active').default(1),
    accessCount: int('access_count').default(0),
    lastAccessedAt: timestamp('last_accessed_at'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
  },
  (t) => ({
    documentIdx: index('dal_document_idx').on(t.documentId),
    tokenIdx: index('dal_token_idx').on(t.token),
  })
);

export type DocumentAccessLink = typeof documentAccessLinks.$inferSelect;
export type InsertDocumentAccessLink = typeof documentAccessLinks.$inferInsert;

export const documentsRelations = relations(documents, ({ many }) => ({
  accessLinks: many(documentAccessLinks),
}));

export const documentAccessLinksRelations = relations(documentAccessLinks, ({ one }) => ({
  document: one(documents, {
    fields: [documentAccessLinks.documentId],
    references: [documents.id],
  }),
}));

