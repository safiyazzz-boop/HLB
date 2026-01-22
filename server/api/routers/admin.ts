import { z } from 'zod';
import { zonedTimeToUtc } from '@shared/timezone';
import { protectedProcedure, publicProcedure, router, adminProcedure } from '../../_core/trpc';
import { TRPCError } from '@trpc/server';
import { asc } from 'drizzle-orm';
import { users, prospects, actionHistory, ebooks, reminders, analytics, masterclasses, masterclassRegistrations, stripePayments, ebookDownloads, masterclassSessions } from '../../../drizzle/schema';
import { eq, desc, and, gte, lte, count, sql, or, inArray } from 'drizzle-orm';
import { checkAndSendReminders, sendBulkEmailToMasterclassRegistrants, sendEmailToProspects } from '../../services/reminderService';
import { notifyOwner } from '../../_core/notification';
import { generateReportData, generateReportCSV, sendMonthlyReport } from '../../services/reportingService';

export const adminRouter = router({
  registerParticipant: adminProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        sessionId: z.number(),
        firstName: z.string(),
        lastName: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db.insert(masterclassRegistrations).values({
        masterclassId: input.masterclassId,
        sessionId: input.sessionId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        status: 'confirmed',
        createdAt: new Date(),
      });
      return { success: true };
    }),
  deleteMasterclassRegistrant: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(masterclassRegistrations)
        .where(eq(masterclassRegistrations.id, input.id));
      return { success: true };
    }),
  // ===== CHECK ADMIN STATUS (PUBLIC) =====
  checkAdminStatus: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return { isAdmin: false, isAuthenticated: false };
    }
    
    const user = await ctx.db.query.users.findFirst({
      where: eq(users.email, ctx.user.email),
    });
    
    return {
      isAdmin: user?.role === 'admin' || ctx.user.role === 'admin',
      isAuthenticated: true,
      email: ctx.user.email,
      name: ctx.user.name,
    };
  }),

  // ===== ADMIN MANAGEMENT =====
  getAdmins: adminProcedure.query(async ({ ctx }) => {
    return await ctx.db.query.users.findMany({
      where: eq(users.role, 'admin'),
      columns: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    });
  }),

  addAdmin: adminProcedure
    .input(z.object({ email: z.string().email(), name: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existingUser = await ctx.db.query.users.findFirst({
        where: eq(users.email, input.email),
      });

      if (existingUser) {
        // Si l'utilisateur existe déjà et est admin, erreur
        if (existingUser.role === 'admin') {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Cet utilisateur est déjà administrateur',
          });
        }
        // Sinon, on le promeut en admin
        await ctx.db.update(users)
          .set({ role: 'admin', name: input.name })
          .where(eq(users.id, existingUser.id));
        return { success: true, id: existingUser.id, promoted: true };
      }

      const newAdmin = await ctx.db.insert(users).values({
        email: input.email,
        name: input.name,
        role: 'admin',
      });

      return { success: true, id: newAdmin[0], promoted: false };
    }),

  removeAdmin: adminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(users).where(eq(users.id, input.userId));
      return { success: true };
    }),

  // ===== PROSPECTS / CLIENTS =====
  getProspects: adminProcedure
    .input(
      z.object({
        page: z.number().default(1),
        limit: z.number().default(20),
        status: z.string().optional(),
        source: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const offset = (input.page - 1) * input.limit;
      const conditions = [];

      if (input.status) {
        conditions.push(eq(prospects.status, input.status));
      }
      if (input.source) {
        conditions.push(eq(prospects.source, input.source));
      }

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const data = await ctx.db.query.prospects.findMany({
        where,
        limit: input.limit,
        offset,
        orderBy: desc(prospects.createdAt),
      });

      const total = await ctx.db.query.prospects.findMany({
        where,
        columns: { id: true },
      });

      return {
        data,
        total: total.length,
        page: input.page,
        pages: Math.ceil(total.length / input.limit),
      };
    }),

  getProspectDetail: adminProcedure
    .input(z.object({ prospectId: z.number() }))
    .query(async ({ ctx, input }) => {
      const prospect = await ctx.db.query.prospects.findFirst({
        where: eq(prospects.id, input.prospectId),
      });

      if (!prospect) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Prospect non trouvé',
        });
      }

      const actions = await ctx.db.query.actionHistory.findMany({
        where: eq(actionHistory.prospectId, input.prospectId),
        orderBy: desc(actionHistory.actionDate),
      });

      return { prospect, actions };
    }),

  updateProspect: adminProcedure
    .input(
      z.object({
        prospectId: z.number(),
        status: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(prospects)
        .set({
          status: input.status,
          notes: input.notes,
          updatedAt: new Date(),
        })
        .where(eq(prospects.id, input.prospectId));

      return { success: true };
    }),

  // ===== EXPORT CSV =====
  exportProspectsCSV: adminProcedure
    .input(z.object({ prospectIds: z.array(z.number()) }))
    .mutation(async ({ ctx, input }) => {
      const selectedProspects = await ctx.db.query.prospects.findMany({
        where: input.prospectIds.length > 0
          ? inArray(prospects.id, input.prospectIds)
          : undefined,
      });

      // Build CSV
      const headers = ['Email', 'Prénom', 'Nom', 'Téléphone', 'Entreprise', 'Secteur', 'Source', 'Statut', 'Date'];
      const rows = selectedProspects.map((p) => [
        p.email,
        p.firstName || '',
        p.lastName || '',
        p.phone || '',
        p.company || '',
        p.industry || '',
        p.source || '',
        p.status || '',
        p.createdAt?.toISOString().split('T')[0] || '',
      ]);

      const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

      return { csv, filename: `prospects_${new Date().toISOString().split('T')[0]}.csv` };
    }),

  // ===== EBOOKS =====
  getEbooks: adminProcedure.query(async ({ ctx }) => {
    const allEbooks = await ctx.db.query.ebooks.findMany({
      orderBy: desc(ebooks.createdAt),
    });

    // Get download count for each ebook (based on email requests)
    const ebooksWithCount = await Promise.all(
      allEbooks.map(async (ebook) => {
        const downloadCount = await ctx.db
          .select({ count: count() })
          .from(ebookDownloads);

        return {
          ...ebook,
          downloadCount: downloadCount[0]?.count || 0,
        };
      })
    );

    return ebooksWithCount;
  }),

  createEbook: adminProcedure
    .input(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        fileUrl: z.string(),
        fileKey: z.string(),
        price: z.string().default('0'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await ctx.db.insert(ebooks).values({
        title: input.title,
        description: input.description,
        fileUrl: input.fileUrl,
        fileKey: input.fileKey,
        price: input.price,
      });

      return { success: true, id: result[0] };
    }),

  updateEbook: adminProcedure
    .input(
      z.object({
        ebookId: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        price: z.string().optional(),
        visible: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(ebooks)
        .set({
          title: input.title,
          description: input.description,
          price: input.price,
          visible: input.visible,
          updatedAt: new Date(),
        })
        .where(eq(ebooks.id, input.ebookId));

      return { success: true };
    }),

  deleteEbook: adminProcedure
    .input(z.object({ ebookId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(ebooks).where(eq(ebooks.id, input.ebookId));
      return { success: true };
    }),

  toggleEbookVisibility: adminProcedure
    .input(z.object({ ebookId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const ebook = await ctx.db.query.ebooks.findFirst({
        where: eq(ebooks.id, input.ebookId),
      });

      if (!ebook) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Ebook non trouvé',
        });
      }

      const newVisibility = ebook.visible === 1 ? 0 : 1;
      await ctx.db
        .update(ebooks)
        .set({ visible: newVisibility })
        .where(eq(ebooks.id, input.ebookId));

      return { success: true, visible: newVisibility };
    }),

  // ===== PAYMENTS =====
  getPayments: adminProcedure
    .input(
      z.object({
        page: z.number().default(1),
        limit: z.number().default(20),
        status: z.string().optional(),
        search: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const offset = (input.page - 1) * input.limit;
      const conditions: any[] = [];

      if (input.status) {
        conditions.push(eq(stripePayments.status, input.status));
      }
      if (input.search) {
        conditions.push(
          or(
            sql`${stripePayments.email} LIKE ${`%${input.search}%`}`,
            sql`${stripePayments.sessionId} LIKE ${`%${input.search}%`}`
          )
        );
      }

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const data = await ctx.db.query.stripePayments.findMany({
        where,
        limit: input.limit,
        offset,
        orderBy: desc(stripePayments.createdAt),
      });

      const total = await ctx.db.query.stripePayments.findMany({
        where,
        columns: { id: true },
      });

      return {
        data,
        total: total.length,
        page: input.page,
        pages: Math.ceil(total.length / input.limit),
      };
    }),

  // ===== NOTIFICATIONS =====
  getNotifications: adminProcedure.query(async ({ ctx }) => {
    // Get recent activity as notifications with prospect info
    const recentActivity = await ctx.db.query.actionHistory.findMany({
      orderBy: desc(actionHistory.createdAt),
      limit: 50,
    });

    // Get prospect emails for each activity
    const activitiesWithEmail = await Promise.all(
      recentActivity.map(async (activity) => {
        const prospect = await ctx.db.query.prospects.findFirst({
          where: eq(prospects.id, activity.prospectId),
        });

        let type = 'info';
        let title = 'Activité';

        if (activity.actionType.includes('payment')) {
          type = 'success';
          title = 'Paiement Reçu';
        } else if (activity.actionType.includes('masterclass')) {
          type = 'success';
          title = 'Inscription Masterclass';
        } else if (activity.actionType.includes('ebook')) {
          type = 'info';
          title = 'Demande Ebook';
        } else if (activity.actionType.includes('contact')) {
          type = 'info';
          title = 'Message Contact';
        }

        return {
          id: activity.id,
          type,
          title,
          message: activity.details || `Action: ${activity.actionType}`,
          email: prospect?.email || 'Inconnu',
          date: activity.createdAt,
          read: false,
        };
      })
    );

    return activitiesWithEmail;
  }),

  // ===== ANALYTICS =====
  getAnalytics: adminProcedure
    .input(
      z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];

      if (input.startDate) {
        conditions.push(gte(analytics.date, input.startDate));
      }
      if (input.endDate) {
        conditions.push(lte(analytics.date, input.endDate));
      }

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      return await ctx.db.query.analytics.findMany({
        where,
        orderBy: desc(analytics.date),
      });
    }),

  // ===== REMINDERS =====
  getReminders: adminProcedure
    .input(
      z.object({
        status: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const where = input.status ? eq(reminders.status, input.status) : undefined;

      const remindersList = await ctx.db.query.reminders.findMany({
        where,
        orderBy: desc(reminders.scheduledAt),
      });

      // Get prospect info for each reminder
      const remindersWithProspect = await Promise.all(
        remindersList.map(async (reminder) => {
          const prospect = await ctx.db.query.prospects.findFirst({
            where: eq(prospects.id, reminder.prospectId),
          });
          return {
            ...reminder,
            prospectEmail: prospect?.email || 'Inconnu',
            prospectName: prospect ? [prospect.firstName, prospect.lastName].filter(Boolean).join(' ') : '',
          };
        })
      );

      return remindersWithProspect;
    }),

  createReminder: adminProcedure
    .input(
      z.object({
        prospectId: z.number(),
        type: z.string(),
        scheduledAt: z.string(),
        message: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db.insert(reminders).values({
        prospectId: input.prospectId,
        type: input.type,
        scheduledAt: new Date(input.scheduledAt),
        status: 'pending',
      });
      return { success: true };
    }),

  deleteReminder: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(reminders).where(eq(reminders.id, input.id));
      return { success: true };
    }),

  markReminderSent: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(reminders)
        .set({ status: 'sent', sentAt: new Date() })
        .where(eq(reminders.id, input.id));
      return { success: true };
    }),

  // ===== MASTERCLASS WITH REGISTRANTS =====
  getMasterclasses: adminProcedure.query(async ({ ctx }) => {
  const now = new Date();

  const mcs = await ctx.db.query.masterclasses.findMany({
    with: {
      sessions: {
        orderBy: (s, { asc }) => [asc(s.startAtUtc)],
      },
    },
    orderBy: (m, { desc }) => [desc(m.createdAt)],
  });

  const sessionIds = mcs.flatMap(m => m.sessions.map(s => s.id));
  const counts = sessionIds.length
    ? await ctx.db
        .select({
          sessionId: masterclassRegistrations.sessionId,
          c: sql<number>`count(*)`
        })
        .from(masterclassRegistrations)
        .where(inArray(masterclassRegistrations.sessionId, sessionIds))
        .groupBy(masterclassRegistrations.sessionId)
    : [];

  const map = new Map();
  for (const row of counts) map.set(row.sessionId, Number(row.c));

  return mcs.map(mc => {
    const upcoming = mc.sessions.filter(s => s.isActive === 1 && new Date(s.startAtUtc) > now);
    const past = mc.sessions.filter(s => new Date(s.startAtUtc) <= now);
    return {
      ...mc,
      sessions: mc.sessions.map(s => ({
        ...s,
        registrationCount: map.get(s.id) || 0,
        isPast: new Date(s.startAtUtc) <= now,
      })),
      upcomingCount: upcoming.length,
      pastCount: past.length,
    };
  });
}),

createMasterclass: adminProcedure.input(z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  priceCents: z.number(),
  currency: z.string().default('EUR'),
  isVisible: z.number().default(1),
})).mutation(async ({ ctx, input }) => {
  const result = await ctx.db.insert(masterclasses).values({
    title: input.title,
    subtitle: input.subtitle,
    description: input.description,
    priceCents: input.priceCents,
    currency: input.currency,
    isVisible: input.isVisible,
  });
  return { success: true, id: result[0] };
}),

updateMasterclass: adminProcedure.input(z.object({
  id: z.number(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  priceCents: z.number().optional(),
  currency: z.string().optional(),
  isVisible: z.number().optional(),
})).mutation(async ({ ctx, input }) => {
  const updateData: any = {};
  if (input.title !== undefined) updateData.title = input.title;
  if (input.subtitle !== undefined) updateData.subtitle = input.subtitle;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.priceCents !== undefined) updateData.priceCents = input.priceCents;
  if (input.currency !== undefined) updateData.currency = input.currency;
  if (input.isVisible !== undefined) updateData.isVisible = input.isVisible;

  await ctx.db.update(masterclasses).set(updateData).where(eq(masterclasses.id, input.id));
  return { success: true };
}),

toggleMasterclassVisibility: adminProcedure.input(z.object({ id: z.number() }))
  .mutation(async ({ ctx, input }) => {
    const mc = await ctx.db.query.masterclasses.findFirst({ where: eq(masterclasses.id, input.id) });
    if (!mc) throw new Error('Masterclass non trouvée');
    const newVisibility = mc.isVisible === 1 ? 0 : 1;
    await ctx.db.update(masterclasses).set({ isVisible: newVisibility }).where(eq(masterclasses.id, input.id));
    return { success: true, isVisible: newVisibility };
  }),

addMasterclassSession: adminProcedure.input(z.object({
  masterclassId: z.number(),
  startLocal: z.string(),
  timezone: z.string(),
  capacity: z.number().default(20),
  meetingUrl: z.string().optional(),
  isActive: z.number().default(1),
})).mutation(async ({ ctx, input }) => {
  const startAtUtc = zonedTimeToUtc(input.startLocal, input.timezone);

  const result = await ctx.db.insert(masterclassSessions).values({
    masterclassId: input.masterclassId,
    startAtUtc,
    capacity: input.capacity,
    meetingUrl: input.meetingUrl,
    isActive: input.isActive,
  });

  return { success: true, id: result[0] };
}),

updateMasterclassSession: adminProcedure.input(z.object({
  id: z.number(),
  startLocal: z.string().optional(),
  timezone: z.string().optional(),
  capacity: z.number().optional(),
  meetingUrl: z.string().optional(),
  isActive: z.number().optional(),
})).mutation(async ({ ctx, input }) => {
  const updateData: any = {};

  if (input.startLocal !== undefined) {
    const tz = input.timezone || 'UTC';
    updateData.startAtUtc = zonedTimeToUtc(input.startLocal, tz);
  }
  if (input.capacity !== undefined) updateData.capacity = input.capacity;
  if (input.meetingUrl !== undefined) updateData.meetingUrl = input.meetingUrl;
  if (input.isActive !== undefined) updateData.isActive = input.isActive;

  await ctx.db.update(masterclassSessions).set(updateData).where(eq(masterclassSessions.id, input.id));
  return { success: true };
}),

deleteMasterclassSession: adminProcedure.input(z.object({ id: z.number() }))
  .mutation(async ({ ctx, input }) => {
    await ctx.db.delete(masterclassRegistrations).where(eq(masterclassRegistrations.sessionId, input.id));
    await ctx.db.delete(masterclassSessions).where(eq(masterclassSessions.id, input.id));
    return { success: true };
  }),

deleteMasterclass: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const sessions = await ctx.db.select({ id: masterclassSessions.id })
        .from(masterclassSessions)
        .where(eq(masterclassSessions.masterclassId, input.id));

      const ids = sessions.map(s => s.id);
      if (ids.length) {
        await ctx.db.delete(masterclassRegistrations).where(inArray(masterclassRegistrations.sessionId, ids));
      }
      await ctx.db.delete(masterclassSessions).where(eq(masterclassSessions.masterclassId, input.id));
      await ctx.db.delete(masterclasses).where(eq(masterclasses.id, input.id));
      return { success: true };
    }),

  // ===== ANALYTICS DASHBOARD =====
  getDashboardStats: adminProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);
      
      // Previous period for comparison
      const prevStartDate = new Date();
      prevStartDate.setDate(prevStartDate.getDate() - (input.days * 2));
      const prevEndDate = new Date();
      prevEndDate.setDate(prevEndDate.getDate() - input.days);

      // Get analytics data for current period
      const analyticsData = await ctx.db.query.analytics.findMany({
        where: gte(analytics.date, startDate),
        orderBy: desc(analytics.date),
      });

      // Get analytics data for previous period
      const prevAnalyticsData = await ctx.db.query.analytics.findMany({
        where: and(gte(analytics.date, prevStartDate), lte(analytics.date, prevEndDate)),
      });

      // Calculate totals from analytics
      const totalVisitors = analyticsData.reduce((sum, a) => sum + (a.visitors || 0), 0);
      const prevVisitors = prevAnalyticsData.reduce((sum, a) => sum + (a.visitors || 0), 0);

      // Conversions = masterclass registrations + ebook downloads
      const masterclassConversions = await ctx.db
        .select({ count: count() })
        .from(masterclassRegistrations)
        .where(gte(masterclassRegistrations.createdAt, startDate));
      
      const ebookConversions = await ctx.db
        .select({ count: count() })
        .from(ebookDownloads)
        .where(gte(ebookDownloads.createdAt, startDate));
      
      const totalConversions = (masterclassConversions[0]?.count || 0) + (ebookConversions[0]?.count || 0);

      // Previous period conversions
      const prevMasterclassConversions = await ctx.db
        .select({ count: count() })
        .from(masterclassRegistrations)
        .where(and(gte(masterclassRegistrations.createdAt, prevStartDate), lte(masterclassRegistrations.createdAt, prevEndDate)));
      
      const prevEbookConversions = await ctx.db
        .select({ count: count() })
        .from(ebookDownloads)
        .where(and(gte(ebookDownloads.createdAt, prevStartDate), lte(ebookDownloads.createdAt, prevEndDate)));
      
      const prevConversions = (prevMasterclassConversions[0]?.count || 0) + (prevEbookConversions[0]?.count || 0);

      // Revenue from Stripe payments
      const revenueData = await ctx.db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          gte(stripePayments.createdAt, startDate),
          eq(stripePayments.status, 'completed')
        ));
      const totalRevenue = parseFloat(revenueData[0]?.total || '0');

      // Previous period revenue
      const prevRevenueData = await ctx.db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          gte(stripePayments.createdAt, prevStartDate),
          lte(stripePayments.createdAt, prevEndDate),
          eq(stripePayments.status, 'completed')
        ));
      const prevRevenue = parseFloat(prevRevenueData[0]?.total || '0');

      // New prospects count
      const newProspectsCount = await ctx.db
        .select({ count: count() })
        .from(prospects)
        .where(gte(prospects.createdAt, startDate));

      const prevProspectsCount = await ctx.db
        .select({ count: count() })
        .from(prospects)
        .where(and(gte(prospects.createdAt, prevStartDate), lte(prospects.createdAt, prevEndDate)));

      // Calculate percentage changes
      const calcChange = (current: number, previous: number): string => {
        if (previous === 0) return current > 0 ? '+100%' : '0%';
        const change = ((current - previous) / previous) * 100;
        return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
      };

      // Revenue breakdown by type
      const masterclassRevenue = await ctx.db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          gte(stripePayments.createdAt, startDate),
          eq(stripePayments.status, 'completed'),
          sql`JSON_EXTRACT(metadata, '$.type') = 'masterclass'`
        ));

      const appointmentRevenue = await ctx.db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          gte(stripePayments.createdAt, startDate),
          eq(stripePayments.status, 'completed'),
          sql`JSON_EXTRACT(metadata, '$.type') = 'appointment'`
        ));

      // Revenue since beginning of year (01/01/2026)
      const yearStartDate = new Date(2026, 0, 1); // 01/01/2026
      const revenueYearData = await ctx.db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          gte(stripePayments.createdAt, yearStartDate),
          eq(stripePayments.status, 'completed')
        ));
      const revenueYear = parseFloat(revenueYearData[0]?.total || '0');

      // Revenue since beginning of activity (01/01/2026)
      const activityStartDate = new Date(2026, 0, 1); // 01/01/2026
      const revenueActivityData = await ctx.db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          gte(stripePayments.createdAt, activityStartDate),
          eq(stripePayments.status, 'completed')
        ));
      const revenueActivity = parseFloat(revenueActivityData[0]?.total || '0');

      // Recent activity
      const recentActivity = await ctx.db.query.actionHistory.findMany({
        orderBy: desc(actionHistory.actionDate),
        limit: 10,
      });

      // Get prospect names for recent activity
      const prospectIds = recentActivity.map(a => a.prospectId).filter(Boolean);
      const prospectNames = prospectIds.length > 0 
        ? await ctx.db.query.prospects.findMany({
            where: inArray(prospects.id, prospectIds),
            columns: { id: true, firstName: true, lastName: true, email: true },
          })
        : [];

      const prospectMap = new Map(prospectNames.map(p => [p.id, p]));

      const formattedActivity = recentActivity.map(activity => {
        const prospect = prospectMap.get(activity.prospectId);
        return {
          id: activity.id,
          date: activity.actionDate,
          type: activity.actionType,
          user: prospect ? `${prospect.firstName || ''} ${prospect.lastName || ''}`.trim() || prospect.email : 'Inconnu',
          status: activity.actionType.includes('payment') ? 'Validé' : 'Complété',
        };
      });

      return {
        totalVisitors,
        visitorsChange: calcChange(totalVisitors, prevVisitors),
        totalConversions,
        conversionsChange: calcChange(totalConversions, prevConversions),
        totalRevenue,
        revenueChange: calcChange(totalRevenue, prevRevenue),
        newProspectsCount: newProspectsCount[0]?.count || 0,
        prospectsChange: calcChange(newProspectsCount[0]?.count || 0, prevProspectsCount[0]?.count || 0),
        analyticsData,
        revenueBreakdown: {
          masterclass: parseFloat(masterclassRevenue[0]?.total || '0'),
          appointment: parseFloat(appointmentRevenue[0]?.total || '0'),
          other: totalRevenue - parseFloat(masterclassRevenue[0]?.total || '0') - parseFloat(appointmentRevenue[0]?.total || '0'),
        },
        revenueYear,
        revenueActivity,
        recentActivity: formattedActivity,
      };
    }),

  // ===== CREATE PROSPECT MANUALLY =====
  createProspect: adminProcedure
    .input(
      z.object({
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        phone: z.string().optional(),
        company: z.string().optional(),
        industry: z.string().optional(),
        source: z.string().default('manual'),
        status: z.string().default('prospect'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await ctx.db.insert(prospects).values({
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          company: input.company,
          industry: input.industry,
          source: input.source,
          status: input.status,
        });

        return { success: true, id: result[0] };
      } catch (error: any) {
        if (error.code === 'ER_DUP_ENTRY') {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Cet email est déjà enregistré',
          });
        }
        throw error;
      }
    }),

  deleteProspect: adminProcedure
    .input(z.object({ prospectId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Delete related action history
      await ctx.db.delete(actionHistory).where(eq(actionHistory.prospectId, input.prospectId));
      // Delete prospect
      await ctx.db.delete(prospects).where(eq(prospects.id, input.prospectId));
      return { success: true };
    }),

  // ===== UPDATE MASTERCLASS TEAMS LINK =====
  // Note: meetingUrl est maintenant dans masterclassSessions, pas dans masterclasses
  // Utiliser updateMasterclassSession pour modifier le lien de la session

  // ===== DUPLICATE MASTERCLASS =====
  duplicateMasterclass: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const original = await ctx.db.query.masterclasses.findFirst({
        where: eq(masterclasses.id, input.id),
      });

      if (!original) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Masterclass non trouvée',
        });
      }

      // Créer une copie - les sessions doivent être créées séparément
      const result = await ctx.db.insert(masterclasses).values({
        title: `${original.title} (copie)`,
        description: original.description,
        priceCents: original.priceCents,
        currency: original.currency,
        isVisible: 0, // Non visible par défaut
      });

      return { success: true, id: result[0] };
    }),

  // ===== SEND BULK EMAIL TO MASTERCLASS REGISTRANTS =====
  sendBulkEmail: adminProcedure
    .input(z.object({
      masterclassId: z.number(),
      subject: z.string().min(1),
      message: z.string().min(1),
      selectedIds: z.array(z.number()).optional(),
    }))
    .mutation(async ({ input }) => {
      const result = await sendBulkEmailToMasterclassRegistrants(
        input.masterclassId,
        input.subject,
        input.message,
        input.selectedIds
      );
      return result;
    }),

  // ===== TRIGGER REMINDER CHECK =====
  triggerReminderCheck: adminProcedure
    .mutation(async () => {
      const result = await checkAndSendReminders();
      return result;
    }),

  // ===== REPORTING =====
  getReport: adminProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .query(async ({ input }) => {
      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      endDate.setHours(23, 59, 59, 999);
      
      const data = await generateReportData(startDate, endDate);
      return data;
    }),

  exportReportCSV: adminProcedure
    .input(z.object({
      startDate: z.string(),
      endDate: z.string(),
    }))
    .mutation(async ({ input }) => {
      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      endDate.setHours(23, 59, 59, 999);
      
      const data = await generateReportData(startDate, endDate);
      const csv = generateReportCSV(data);
      
      return {
        csv,
        filename: `rapport_${input.startDate}_${input.endDate}.csv`,
      };
    }),

  sendMonthlyReportEmail: adminProcedure
    .mutation(async () => {
      await sendMonthlyReport();
      return { success: true };
    }),

  // ===== SEND EMAIL TO PROSPECTS =====
  sendEmailToProspects: adminProcedure
    .input(z.object({
      prospectIds: z.array(z.number()),
      subject: z.string().min(1),
      message: z.string().min(1),
    }))
    .mutation(async ({ input }) => {
      const result = await sendEmailToProspects(
        input.prospectIds,
        input.subject,
        input.message
      );
      return result;
    }),

  // ===== GET MASTERCLASSES WITH REGISTRATIONS AND PAYMENTS =====
  getMasterclassesWithRegistrations: adminProcedure.query(async ({ ctx }) => {
    const now = new Date();

    const mcs = await ctx.db.query.masterclasses.findMany({
      with: {
        sessions: {
          orderBy: (s, { asc }) => [asc(s.startAtUtc)],
        },
      },
      orderBy: (m, { desc }) => [desc(m.createdAt)],
    });

    // Get all registrations with their payment status
    const allRegistrations = await ctx.db.query.masterclassRegistrations.findMany();
    
    // Get all payments (excluding test payments)
    const allPayments = await ctx.db.query.stripePayments.findMany({
      where: eq(stripePayments.status, 'succeeded'),
    });

    const paymentMap = new Map();
    for (const payment of allPayments) {
      if (payment.metadata) {
        try {
          const meta = JSON.parse(payment.metadata);
          if (meta.type === 'masterclass' && meta.id) {
            paymentMap.set(payment.sessionId || `${meta.id}`, { status: 'paid', amount: payment.amount });
          }
        } catch (e) {
          // Ignore parse errors
        }
      }
    }

    return mcs.map(mc => {
      const sessions = mc.sessions.map(session => {
        const registrations = allRegistrations
          .filter(r => r.sessionId === session.id)
          .map(reg => {
            const payment = paymentMap.get(session.id);
            return {
              ...reg,
              paymentStatus: payment ? 'paid' : 'pending',
              paymentAmount: payment?.amount || null,
            };
          });

        return {
          ...session,
          registrations,
          registrationCount: registrations.length,
          isPast: new Date(session.startAtUtc) <= now,
        };
      });

      return {
        ...mc,
        sessions,
        totalRegistrations: sessions.reduce((sum, s) => sum + s.registrationCount, 0),
      };
    });
  }),

  sendTestReminder: adminProcedure
    .input(z.object({ email: z.string().email(), masterclassTitle: z.string(), hoursUntil: z.number() }))
    .mutation(async ({ input }) => {
      const { sendReminderEmail } = await import('../../services/reminderService');
      const testDate = new Date(Date.now() + input.hoursUntil * 60 * 60 * 1000);
      const success = await sendReminderEmail(input.email, input.masterclassTitle, testDate, input.hoursUntil);
      return { success };
    }),
});
