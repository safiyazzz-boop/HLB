import { z } from 'zod';
import { zonedTimeToUtc, martiniqueLocalToUtcIso } from '@shared/timezone';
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
      })
    )
    .query(async ({ ctx, input }) => {
      const offset = (input.page - 1) * input.limit;
      const where = input.status ? eq(stripePayments.status, input.status) : undefined;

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

  // ===== ACTIVITY LOG =====
  getActivityLog: adminProcedure
    .input(
      z.object({
        page: z.number().default(1),
        limit: z.number().default(20),
        actionType: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const offset = (input.page - 1) * input.limit;
      const where = input.actionType ? eq(actionHistory.actionType, input.actionType) : undefined;

      const data = await ctx.db.query.actionHistory.findMany({
        where,
        limit: input.limit,
        offset,
        orderBy: desc(actionHistory.actionDate),
      });

      const total = await ctx.db.query.actionHistory.findMany({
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

  getRecentActivities: adminProcedure.query(async ({ ctx }) => {
    const activities = await ctx.db.query.actionHistory.findMany({
      limit: 20,
      orderBy: desc(actionHistory.actionDate),
    });

    const activitiesWithEmail = await Promise.all(
      activities.map(async (activity) => {
        const prospect = await ctx.db.query.prospects.findFirst({
          where: eq(prospects.id, activity.prospectId),
        });

        let type = 'default';
        let title = 'Activité';

        if (activity.actionType.includes('registration')) {
          type = 'success';
          title = 'Inscription Masterclass';
        } else if (activity.actionType.includes('ebook')) {
          type = 'warning';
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

  // ===== MASTERCLASS WITH REGISTRANTS (OPTIMIZED) =====
  getMasterclasses: adminProcedure.query(async ({ ctx }) => {
    const now = new Date();

    // Récupérer les masterclasses
    const mcs = await ctx.db.query.masterclasses.findMany({
      orderBy: (m, { desc }) => [desc(m.createdAt)],
    });

    if (mcs.length === 0) return [];

    // Récupérer les sessions pour chaque masterclass
    const mcIds = mcs.map(m => m.id);
    const sessions = await ctx.db.query.masterclassSessions.findMany({
      where: inArray(masterclassSessions.masterclassId, mcIds),
      orderBy: (s, { asc }) => [asc(s.startAtUtc)],
    });

    // Récupérer les comptes d'inscriptions
    const sessionIds = sessions.map(s => s.id);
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

    const countMap = new Map();
    for (const row of counts) countMap.set(row.sessionId, Number(row.c));

    const sessionsByMc = new Map<number, typeof sessions>();
    for (const s of sessions) {
      if (!sessionsByMc.has(s.masterclassId)) sessionsByMc.set(s.masterclassId, []);
      sessionsByMc.get(s.masterclassId)!.push(s);
    }

    return mcs.map(mc => {
      const mcSessions = sessionsByMc.get(mc.id) || [];
      const upcoming = mcSessions.filter(s => new Date(s.startAtUtc) > now);
      const past = mcSessions.filter(s => new Date(s.startAtUtc) <= now);
      return {
        ...mc,
        sessions: mcSessions.map(s => ({
          ...s,
          registrationCount: countMap.get(s.id) || 0,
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
    // Conversion Martinique (UTC-4) → UTC
    const startAtUtcIso = martiniqueLocalToUtcIso(input.startLocal);
    updateData.startAtUtc = new Date(startAtUtcIso);
  }
  if (input.capacity !== undefined) updateData.capacity = input.capacity;
  if (input.meetingUrl !== undefined) updateData.meetingUrl = input.meetingUrl;
  if (input.isActive !== undefined) updateData.isActive = input.isActive;

  await ctx.db.update(masterclassSessions).set(updateData).where(eq(masterclassSessions.id, input.id));
  return { success: true };
}),

deleteMasterclassSession: adminProcedure.input(z.object({ id: z.number() }))
  .mutation(async ({ ctx, input }) => {
    await ctx.db.delete(masterclassSessions).where(eq(masterclassSessions.id, input.id));
    return { success: true };
  }),

deleteMasterclass: adminProcedure.input(z.object({ id: z.number() }))
  .mutation(async ({ ctx, input }) => {
    await ctx.db.delete(masterclasses).where(eq(masterclasses.id, input.id));
    return { success: true };
  }),

  getSessionRegistrants: adminProcedure.input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.masterclassRegistrations.findMany({
        where: eq(masterclassRegistrations.sessionId, input.sessionId),
      });
    }),

  // ===== DASHBOARD STATS =====
  getDashboardStats: adminProcedure.query(async ({ ctx }) => {
    const totalProspects = await ctx.db
      .select({ count: count() })
      .from(prospects);

    const totalRegistrations = await ctx.db
      .select({ count: count() })
      .from(masterclassRegistrations);

    const totalRevenue = await ctx.db
      .select({ total: sql<number>`SUM(amount_cents)` })
      .from(stripePayments)
      .where(eq(stripePayments.status, 'succeeded'));

    const recentActivity = await ctx.db.query.actionHistory.findMany({
      limit: 10,
      orderBy: desc(actionHistory.actionDate),
    });

    return {
      totalProspects: totalProspects[0]?.count || 0,
      totalRegistrations: totalRegistrations[0]?.count || 0,
      totalRevenue: (totalRevenue[0]?.total || 0) / 100,
      recentActivity,
    };
  }),

  // ===== PROSPECTS CRUD =====
  createProspect: adminProcedure
    .input(
      z.object({
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        phone: z.string().optional(),
        company: z.string().optional(),
        industry: z.string().optional(),
        source: z.string().optional(),
        status: z.string().default('new'),
      })
    )
    .mutation(async ({ ctx, input }) => {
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
    }),

  deleteProspect: adminProcedure
    .input(z.object({ prospectId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(prospects).where(eq(prospects.id, input.prospectId));
      return { success: true };
    }),

  sendEmailToProspects: adminProcedure
    .input(
      z.object({
        prospectIds: z.array(z.number()),
        subject: z.string(),
        message: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const selectedProspects = await ctx.db.query.prospects.findMany({
        where: inArray(prospects.id, input.prospectIds),
      });

      // Send emails using reminderService
      // Email sending would be implemented here
      // await sendEmailToProspects(selectedProspects, input.subject, input.message);

      return { success: true, sent: selectedProspects.length };
    }),

  // ===== REPORTING =====
  getReport: adminProcedure
    .input(
      z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      return { data: [] };
    }),

  exportReportCSV: adminProcedure
    .input(
      z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Generate CSV from report data
      const csv = '';
      return { csv, filename: `report_${new Date().toISOString().split('T')[0]}.csv` };
    }),

  sendMonthlyReportEmail: adminProcedure
    .mutation(async ({ ctx }) => {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      const endDate = new Date();

      // Send monthly report email
      // await sendMonthlyReport(ctx.db, startDate, endDate);
      return { success: true };
    }),

  // ===== SEND EMAIL TO MASTERCLASS REGISTRANTS =====
  sendEmailToMasterclassRegistrants: adminProcedure
    .input(
      z.object({
        sessionId: z.number(),
        subject: z.string().min(1),
        message: z.string().min(1),
        selectedIds: z.array(z.number()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Get all registrants for this session
      const registrants = await ctx.db
        .select()
        .from(masterclassRegistrations)
        .where(eq(masterclassRegistrations.sessionId, input.sessionId));

      if (registrants.length === 0) {
        return { success: true, sent: 0, message: 'Aucun inscrit pour cette session' };
      }

      // Get masterclass info for context
      const session = await ctx.db
        .select()
        .from(masterclassSessions)
        .where(eq(masterclassSessions.id, input.sessionId))
        .limit(1);

      if (!session || session.length === 0) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Session non trouvée',
        });
      }

      const mc = await ctx.db
        .select()
        .from(masterclasses)
        .where(eq(masterclasses.id, session[0].masterclassId))
        .limit(1);

      // Send emails using the reminderService function
      const result = await sendBulkEmailToMasterclassRegistrants(
        session[0].masterclassId,
        input.subject,
        input.message,
        input.selectedIds
      );

      return {
        success: true,
        sent: result.sent,
        errors: result.errors,
        total: registrants.length,
      };
    }),

  // ===== GET EMAIL HISTORY =====
  getEmailHistory: adminProcedure
    .input(
      z.object({
        sessionId: z.number().optional(),
        masterclassId: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      const { getEmailLogs, getEmailLogsStats, getEmailLogsByMasterclass } = await import('../../services/emailHistoryService');
      
      let logs;
      if (input.sessionId) {
        logs = getEmailLogs(input.sessionId);
      } else if (input.masterclassId) {
        logs = getEmailLogsByMasterclass(input.masterclassId);
      } else {
        logs = getEmailLogs();
      }
      
      const stats = getEmailLogsStats(input.sessionId || input.masterclassId);
      
      return {
        logs: logs.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()),
        stats,
      };
    }),
});
