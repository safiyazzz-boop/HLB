import { z } from 'zod';
import { protectedProcedure, router } from '../../_core/trpc';
import { TRPCError } from '@trpc/server';
import { users, prospects, actionHistory, ebooks, reminders, analytics } from '../../../drizzle/schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';

// Helper: Check if user is admin
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  const user = await ctx.db.query.users.findFirst({
    where: eq(users.email, ctx.user?.email || ''),
  });

  if (!user || user.role !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Vous n\'avez pas accès à cette ressource',
    });
  }

  return next({ ctx: { ...ctx, user } });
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
    .query(async ({ ctx, input }) => {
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
        where,
        orderBy: desc(reminders.scheduledAt),
      });
    }),
});
