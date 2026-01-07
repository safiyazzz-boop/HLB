import { z } from 'zod';
import { protectedProcedure, router } from '../../_core/trpc';
import { TRPCError } from '@trpc/server';
import { users, prospects, actionHistory, ebooks, reminders, analytics, masterclasses, masterclassRegistrations } from '../../../drizzle/schema';
import { eq, desc, and, gte, lte, count } from 'drizzle-orm';

// Helper: Check if user is admin
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  // Ensure ctx.user exists
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Utilisateur non authentifié',
    });
  }

  // Ensure email exists
  if (!ctx.user.email) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Email utilisateur manquant',
    });
  }

  // Fetch user from database to get the role
  let dbUser;
  try {
    const result = await ctx.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
      })
      .from(users)
      .where(eq(users.email, ctx.user.email))
      .limit(1);
    dbUser = result[0] || null;
  } catch (error: any) {
    console.error('[adminProcedure] Database query failed:', {
      email: ctx.user.email,
      error: error.message,
      code: error.code,
      sqlState: error.sqlState,
      sql: error.query,
      cause: error.cause?.message,
    });
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: `Erreur de base de données: ${error.message}`,
      cause: error,
    });
  }

  // Check if user exists and has admin role
  if (!dbUser) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Utilisateur non trouvé',
    });
  }

  if (dbUser.role !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Vous n\'avez pas accès à cette ressource',
    });
  }

  // Pass the user with role from database
  return next({ ctx: { ...ctx, user: { ...ctx.user, role: dbUser.role } } });
});

export const adminRouter = router({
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
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Cet email est déjà enregistré',
        });
      }

      const newAdmin = await ctx.db.insert(users).values({
        email: input.email,
        name: input.name,
        role: 'admin',
      });

      return { success: true, id: newAdmin[0] };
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
          ? eq(prospects.id, input.prospectIds[0])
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
    return await ctx.db.query.ebooks.findMany({
      orderBy: desc(ebooks.createdAt),
    });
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
        columns: {
          id: true,
          date: true,
          visitors: true,
          conversions: true,
          revenue: true,
          createdAt: true,
        },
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

      return await ctx.db.query.reminders.findMany({
        columns: {
          id: true,
          prospectId: true,
          type: true,
          scheduledAt: true,
          sentAt: true,
          status: true,
          createdAt: true,
        },
        where,
        orderBy: desc(reminders.scheduledAt),
      });
    }),

  // ===== MASTERCLASS WITH REGISTRANTS =====
  getMasterclasses: adminProcedure.query(async ({ ctx }) => {
    return await ctx.db.query.masterclasses.findMany({
      columns: {
        id: true,
        title: true,
        date: true,
        priceHt: true,
        placesTotal: true,
        placesAvailable: true,
        teamsLink: true,
        createdAt: true,
      },
      orderBy: desc(masterclasses.date),
    });
  }),

  getMasterclassRegistrants: adminProcedure
    .input(z.object({ masterclassId: z.number() }))
    .query(async ({ ctx, input }) => {
      const registrations = await ctx.db.query.masterclassRegistrations.findMany({
        columns: {
          id: true,
          masterclassId: true,
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
          companyType: true,
          status: true,
          createdAt: true,
        },
        where: eq(masterclassRegistrations.masterclassId, input.masterclassId),
        orderBy: desc(masterclassRegistrations.createdAt),
      });

      // Get participation count for each registrant
      const registrantsWithCount = await Promise.all(
        registrations.map(async (reg) => {
          // Valider que l'email existe
          if (!reg.email || reg.email.trim() === '') {
            console.warn(`[WARNING] Registration ${reg.id} has missing email for masterclass ${input.masterclassId}`);
            return {
              ...reg,
              participationCount: 0,
            };
          }

          const participationCount = await ctx.db
            .select({ count: count() })
            .from(masterclassRegistrations)
            .where(eq(masterclassRegistrations.email, reg.email));

          return {
            ...reg,
            participationCount: participationCount[0]?.count || 0,
          };
        })
      );

      return registrantsWithCount;
    }),

  // ===== ANALYTICS DASHBOARD =====
  getDashboardStats: adminProcedure
    .input(
      z.object({
        days: z.number().default(7),
      })
    )
    .query(async ({ ctx, input }) => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);

      // Get analytics data
      const analyticsData = await ctx.db.query.analytics.findMany({
        where: gte(analytics.date, startDate),
        orderBy: desc(analytics.date),
      });

      // Calculate totals
      const totalVisitors = analyticsData.reduce((sum, a) => sum + (a.visitors || 0), 0);
      const totalConversions = analyticsData.reduce((sum, a) => sum + (a.conversions || 0), 0);
      const totalRevenue = analyticsData.reduce((sum, a) => sum + parseFloat(a.revenue?.toString() || '0'), 0);

      // Get new prospects count
      const newProspectsCount = await ctx.db
        .select({ count: count() })
        .from(prospects)
        .where(gte(prospects.createdAt, startDate));

      return {
        totalVisitors,
        totalConversions,
        totalRevenue,
        newProspectsCount: newProspectsCount[0]?.count || 0,
        analyticsData,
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
});
