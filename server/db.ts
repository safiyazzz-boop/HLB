import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, masterclassRegistrations, InsertMasterclassRegistration, privateAppointments, InsertPrivateAppointment, masterclasses, masterclassPayments, InsertMasterclassPayment, newsletterSubscriptions, InsertNewsletterSubscription, ebookFeedback, InsertEbookFeedback, ebooks, InsertEbook, ebookDownloads, InsertEbookDownload, masterclassFeedback, InsertMasterclassFeedback, pageViews, InsertPageView, referralCodes, InsertReferralCode, referralUses, InsertReferralUse, appointments, InsertAppointment } from "../drizzle/schema";
import { eq, and, lt } from "drizzle-orm";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createMasterclassRegistration(data: InsertMasterclassRegistration) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.insert(masterclassRegistrations).values(data);
}

export async function createPrivateAppointment(data: InsertPrivateAppointment) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(privateAppointments).values(data);
  return result;
}

export async function getAllMasterclassRegistrations() {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(masterclassRegistrations);
}

export async function getAllPrivateAppointments() {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(privateAppointments);
}

export async function getAllMasterclasses() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get masterclasses: database not available");
    return [];
  }
  try {
    return await db.select().from(masterclasses);
  } catch (error) {
    console.error("[Database] Failed to get masterclasses:", error);
    return [];
  }
}

export async function getMasterclassById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get masterclass: database not available");
    return undefined;
  }
  try {
    const result = await db.select().from(masterclasses).where(eq(masterclasses.id, id)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get masterclass by id:", error);
    return undefined;
  }
}

export async function createMasterclassPayment(data: InsertMasterclassPayment) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(masterclassPayments).values(data);
  return result;
}

export async function getMasterclassPaymentByStripeSessionId(sessionId: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(masterclassPayments).where(eq(masterclassPayments.stripeSessionId, sessionId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateMasterclassPaymentStatus(id: number, status: string, paidAt?: Date) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const updateData: any = { status };
  if (paidAt) {
    updateData.paidAt = paidAt;
  }
  await db.update(masterclassPayments).set(updateData).where(eq(masterclassPayments.id, id));
}

export async function createNewsletterSubscription(data: InsertNewsletterSubscription) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(newsletterSubscriptions).values(data);
  return result;
}

export async function getNewsletterSubscriptionByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(newsletterSubscriptions).where(eq(newsletterSubscriptions.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getNewsletterSubscriptionByTrackingId(trackingId: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(newsletterSubscriptions).where(eq(newsletterSubscriptions.trackingId, trackingId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateNewsletterSubscription(id: number, data: Partial<InsertNewsletterSubscription>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(newsletterSubscriptions).set(data).where(eq(newsletterSubscriptions.id, id));
}

export async function getAllNewsletterSubscriptions() {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(newsletterSubscriptions);
}

export async function getEbookSubscriptionsForFollowup1() {
  const db = await getDb();
  if (!db) {
    return [];
  }
  // Get subscriptions where ebook was sent but followup1 hasn't been sent yet
  // and it's been at least 7 days since ebook was sent
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const result = await db
    .select()
    .from(newsletterSubscriptions)
    .where(
      and(
        eq(newsletterSubscriptions.ebookSent, 1),
        eq(newsletterSubscriptions.followupEmail1Sent, 0),
        lt(newsletterSubscriptions.createdAt, sevenDaysAgo)
      )
    );
  return result;
}

export async function getEbookSubscriptionsForFollowup2() {
  const db = await getDb();
  if (!db) {
    return [];
  }
  // Get subscriptions where ebook was sent but followup2 hasn't been sent yet
  // and it's been at least 30 days since ebook was sent
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const result = await db
    .select()
    .from(newsletterSubscriptions)
    .where(
      and(
        eq(newsletterSubscriptions.ebookSent, 1),
        eq(newsletterSubscriptions.followupEmail2Sent, 0),
        lt(newsletterSubscriptions.createdAt, thirtyDaysAgo)
      )
    );
  return result;
}


export async function createEbookFeedback(feedback: InsertEbookFeedback): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create feedback: database not available");
    return;
  }

  try {
    await db.insert(ebookFeedback).values(feedback);
    console.log(`[Database] Feedback created for ${feedback.email}`);
  } catch (error) {
    console.error("[Database] Failed to create feedback:", error);
    throw error;
  }
}

export async function getEbookFeedback(): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get feedback: database not available");
    return [];
  }

  try {
    const result = await db.select().from(ebookFeedback);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get feedback:", error);
    return [];
  }
}

export async function createPageView(pageView: InsertPageView): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create page view: database not available");
    return;
  }

  try {
    await db.insert(pageViews).values(pageView);
  } catch (error) {
    console.error("[Database] Failed to create page view:", error);
  }
}

export async function getAnalytics(): Promise<any> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get analytics: database not available");
    return null;
  }

  try {
    const ebooksDownloaded = await db.select().from(newsletterSubscriptions);
    const ebooksOpened = await db.select().from(newsletterSubscriptions).where(eq(newsletterSubscriptions.ebookOpened, 1));
    const masterclassRegistered = await db.select().from(masterclassPayments).where(eq(masterclassPayments.status, 'succeeded'));
    const appointmentsBooked = await db.select().from(privateAppointments);
    const newsletterSubscribers = await db.select().from(newsletterSubscriptions);
    const feedback = await db.select().from(ebookFeedback);

    return {
      ebooksDownloaded: ebooksDownloaded.length,
      ebooksOpened: ebooksOpened.length,
      ebookOpenRate: ebooksDownloaded.length > 0 ? ((ebooksOpened.length / ebooksDownloaded.length) * 100).toFixed(2) : 0,
      masterclassRegistered: masterclassRegistered.length,
      conversionRate: ebooksDownloaded.length > 0 ? ((masterclassRegistered.length / ebooksDownloaded.length) * 100).toFixed(2) : 0,
      appointmentsBooked: appointmentsBooked.length,
      newsletterSubscribers: newsletterSubscribers.length,
      feedback: feedback,
      averageRating: feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(2) : 0,
      totalRevenue: masterclassRegistered.reduce((sum, p) => sum + (p.amount || 0), 0) / 100, // Convert cents to euros
    };
  } catch (error) {
    console.error("[Database] Failed to get analytics:", error);
    return null;
  }
}


// Ebook management functions
export async function createEbook(ebook: InsertEbook): Promise<any> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(ebooks).values(ebook);
  return result;
}

export async function getAllEbooks(): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(ebooks);
}

export async function getEbookById(id: number): Promise<any> {
  const db = await getDb();
  if (!db) {
    return null;
  }
  const result = await db.select().from(ebooks).where(eq(ebooks.id, id));
  return result[0] || null;
}

export async function updateEbook(id: number, data: Partial<InsertEbook>): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(ebooks).set(data).where(eq(ebooks.id, id));
}

export async function deleteEbook(id: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.delete(ebooks).where(eq(ebooks.id, id));
}

// Ebook download tracking
export async function trackEbookDownload(download: InsertEbookDownload): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot track download: database not available");
    return;
  }
  await db.insert(ebookDownloads).values(download);
}

export async function getEbookDownloads(ebookId: number): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(ebookDownloads).where(eq(ebookDownloads.ebookId, ebookId));
}

export async function getAllEbookDownloads(): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }
  return db.select().from(ebookDownloads);
}

// Masterclass feedback functions
export async function createMasterclassFeedback(feedback: InsertMasterclassFeedback): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create masterclass feedback: database not available");
    return;
  }

  try {
    await db.insert(masterclassFeedback).values(feedback);
    console.log(`[Database] Masterclass feedback created for ${feedback.email}`);
  } catch (error) {
    console.error("[Database] Failed to create masterclass feedback:", error);
    throw error;
  }
}

export async function getMasterclassFeedback(masterclassId?: number): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get masterclass feedback: database not available");
    return [];
  }

  try {
    if (masterclassId) {
      return await db.select().from(masterclassFeedback).where(eq(masterclassFeedback.masterclassId, masterclassId));
    }
    return await db.select().from(masterclassFeedback);
  } catch (error) {
    console.error("[Database] Failed to get masterclass feedback:", error);
    return [];
  }
}

export async function getMasterclassFeedbackStats(masterclassId: number): Promise<any> {
  const db = await getDb();
  if (!db) {
    return null;
  }

  try {
    const feedbacks = await db.select().from(masterclassFeedback).where(eq(masterclassFeedback.masterclassId, masterclassId));
    
    if (feedbacks.length === 0) {
      return {
        totalFeedbacks: 0,
        averageRating: 0,
        averageContentQuality: 0,
        averagePresenterQuality: 0,
        averagePacing: 0,
        averageInteractivity: 0,
        recommendationRate: 0,
      };
    }

    const avgRating = feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length;
    const avgContent = feedbacks.reduce((sum, f) => sum + (f.contentQuality || 0), 0) / feedbacks.length;
    const avgPresenter = feedbacks.reduce((sum, f) => sum + (f.presenterQuality || 0), 0) / feedbacks.length;
    const avgPacing = feedbacks.reduce((sum, f) => sum + (f.pacing || 0), 0) / feedbacks.length;
    const avgInteractivity = feedbacks.reduce((sum, f) => sum + (f.interactivity || 0), 0) / feedbacks.length;
    const recommendCount = feedbacks.filter(f => f.wouldRecommend).length;

    return {
      totalFeedbacks: feedbacks.length,
      averageRating: avgRating.toFixed(2),
      averageContentQuality: avgContent.toFixed(2),
      averagePresenterQuality: avgPresenter.toFixed(2),
      averagePacing: avgPacing.toFixed(2),
      averageInteractivity: avgInteractivity.toFixed(2),
      recommendationRate: ((recommendCount / feedbacks.length) * 100).toFixed(2),
    };
  } catch (error) {
    console.error("[Database] Failed to get masterclass feedback stats:", error);
    return null;
  }
}


// Referral functions
export async function createReferralCode(code: InsertReferralCode): Promise<any> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(referralCodes).values(code);
    console.log(`[Database] Referral code created: ${code.code}`);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create referral code:", error);
    throw error;
  }
}

export async function getReferralCodeByCode(code: string): Promise<any> {
  const db = await getDb();
  if (!db) {
    return null;
  }

  try {
    const result = await db.select().from(referralCodes).where(eq(referralCodes.code, code.toUpperCase())).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get referral code:", error);
    return null;
  }
}

export async function getReferralCodesByEmail(email: string): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(referralCodes).where(eq(referralCodes.email, email));
  } catch (error) {
    console.error("[Database] Failed to get referral codes by email:", error);
    return [];
  }
}

export async function updateReferralCode(id: number, updates: Partial<InsertReferralCode>): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(referralCodes).set(updates).where(eq(referralCodes.id, id));
    console.log(`[Database] Referral code updated: ${id}`);
  } catch (error) {
    console.error("[Database] Failed to update referral code:", error);
    throw error;
  }
}

export async function createReferralUse(use: InsertReferralUse): Promise<any> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(referralUses).values(use);
    console.log(`[Database] Referral use created for ${use.referredEmail}`);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create referral use:", error);
    throw error;
  }
}

export async function getReferralUsesByReferrer(email: string): Promise<any[]> {
  const db = await getDb();
  if (!db) {
    return [];
  }

  try {
    return await db.select().from(referralUses).where(eq(referralUses.referrerEmail, email));
  } catch (error) {
    console.error("[Database] Failed to get referral uses:", error);
    return [];
  }
}

export async function getReferralStats(email: string): Promise<any> {
  const db = await getDb();
  if (!db) {
    return null;
  }

  try {
    const codes = await db.select().from(referralCodes).where(eq(referralCodes.email, email));
    const uses = await db.select().from(referralUses).where(eq(referralUses.referrerEmail, email));

    const totalDiscountGiven = uses.reduce((sum: number, use: any) => sum + use.discountApplied, 0);

    return {
      totalReferrals: uses.length,
      totalDiscountGiven: totalDiscountGiven,
      uses: uses,
      codes: codes,
    };
  } catch (error) {
    console.error("[Database] Failed to get referral stats:", error);
    return null;
  }
}

export async function createAppointment(data: InsertAppointment) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const result = await db.insert(appointments).values(data);
  return { id: (result as any).insertId as number };
}

export async function getAppointmentByStripeSessionId(sessionId: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }
  const result = await db.select().from(appointments).where(eq(appointments.stripeSessionId, sessionId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateAppointmentStatus(id: number, status: string, paidAt?: Date) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  const updateData: any = { status };
  if (paidAt) {
    updateData.paidAt = paidAt;
  }
  await db.update(appointments).set(updateData).where(eq(appointments.id, id));
}

export async function updateAppointmentTeamsLink(id: number, teamsLink: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  await db.update(appointments).set({ teamsLink, teamsLinkSent: 1 }).where(eq(appointments.id, id));
}

export async function getAppointmentsNeedingReminder() {
  const db = await getDb();
  if (!db) {
    return [];
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStart = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 23, 59, 59);
  
  const result = await db.select().from(appointments)
    .where(and(
      eq(appointments.status, 'paid'),
      eq(appointments.reminderSent, 0),
      lt(appointments.scheduledAt, tomorrowEnd)
    ));
  return result;
}
