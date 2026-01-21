// server/api/routers/adminMasterclass.ts
import { z } from 'zod';
import { adminProcedure, router } from '../../_core/trpc';
import {
  masterclasses,
  masterclassSessions,
  masterclassRegistrations,
} from '../../../drizzle/schema';
import { and, eq, gte, lte, desc, asc } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';

export const adminMasterclassRouter = router({
  // ===== MASTERCLASS CRUD =====
  
  listAll: adminProcedure.query(async ({ ctx }) => {
    return ctx.db.query.masterclasses.findMany({
      with: {
        sessions: {
          orderBy: desc(masterclassSessions.startAtUtc),
        },
      },
      orderBy: asc(masterclasses.createdAt),
    });
  }),

  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const mc = await ctx.db.query.masterclasses.findFirst({
        where: eq(masterclasses.id, input.id),
        with: {
          sessions: {
            orderBy: desc(masterclassSessions.startAtUtc),
          },
        },
      });

      if (!mc) throw new TRPCError({ code: 'NOT_FOUND' });
      return mc;
    }),

  create: adminProcedure
    .input(
      z.object({
        title: z.string().min(1),
        subtitle: z.string().optional(),
        description: z.string().optional(),
        priceHt: z.number().positive(),
        priceCents: z.number().positive(),
        currency: z.string().default('EUR'),
        isVisible: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [result] = await ctx.db
        .insert(masterclasses)
        .values({
          title: input.title,
          subtitle: input.subtitle,
          description: input.description,
          priceHt: input.priceHt,
          priceCents: input.priceCents,
          currency: input.currency,
          isVisible: input.isVisible ? 1 : 0,
        })
        .$returningId();

      return result;
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        subtitle: z.string().optional(),
        description: z.string().optional(),
        priceHt: z.number().positive().optional(),
        priceCents: z.number().positive().optional(),
        currency: z.string().optional(),
        isVisible: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;

      const updateData: any = {};
      if (updates.title !== undefined) updateData.title = updates.title;
      if (updates.subtitle !== undefined) updateData.subtitle = updates.subtitle;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.priceHt !== undefined) updateData.priceHt = updates.priceHt;
      if (updates.priceCents !== undefined) updateData.priceCents = updates.priceCents;
      if (updates.currency !== undefined) updateData.currency = updates.currency;
      if (updates.isVisible !== undefined) updateData.isVisible = updates.isVisible ? 1 : 0;

      await ctx.db
        .update(masterclasses)
        .set(updateData)
        .where(eq(masterclasses.id, id));

      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Supprimer les sessions et inscriptions associées
      const sessions = await ctx.db
        .select({ id: masterclassSessions.id })
        .from(masterclassSessions)
        .where(eq(masterclassSessions.masterclassId, input.id));

      for (const session of sessions) {
        await ctx.db
          .delete(masterclassRegistrations)
          .where(eq(masterclassRegistrations.sessionId, session.id));
      }

      await ctx.db
        .delete(masterclassSessions)
        .where(eq(masterclassSessions.masterclassId, input.id));

      await ctx.db
        .delete(masterclasses)
        .where(eq(masterclasses.id, input.id));

      return { success: true };
    }),

  // ===== SESSIONS CRUD =====

  createSession: adminProcedure
    .input(
      z.object({
        masterclassId: z.number(),
        startAtUtc: z.date(),
        creatorTimezone: z.string().default('UTC'),
        placesTotal: z.number().positive().default(20),
        teamsLink: z.string().url().optional(),
        isActive: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Vérifier que la masterclass existe
      const mc = await ctx.db.query.masterclasses.findFirst({
        where: eq(masterclasses.id, input.masterclassId),
      });

      if (!mc) throw new TRPCError({ code: 'NOT_FOUND', message: 'Masterclass not found' });

      const [result] = await ctx.db
        .insert(masterclassSessions)
        .values({
          masterclassId: input.masterclassId,
          startAtUtc: input.startAtUtc,
          creatorTimezone: input.creatorTimezone,
          placesTotal: input.placesTotal,
          placesAvailable: input.placesTotal,
          teamsLink: input.teamsLink,
          isActive: input.isActive ? 1 : 0,
        })
        .$returningId();

      return result;
    }),

  updateSession: adminProcedure
    .input(
      z.object({
        id: z.number(),
        startAtUtc: z.date().optional(),
        placesTotal: z.number().positive().optional(),
        teamsLink: z.string().url().optional().nullable(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;

      const updateData: any = {};
      if (updates.startAtUtc !== undefined) updateData.startAtUtc = updates.startAtUtc;
      if (updates.placesTotal !== undefined) updateData.placesTotal = updates.placesTotal;
      if (updates.teamsLink !== undefined) updateData.teamsLink = updates.teamsLink;
      if (updates.isActive !== undefined) updateData.isActive = updates.isActive ? 1 : 0;

      await ctx.db
        .update(masterclassSessions)
        .set(updateData)
        .where(eq(masterclassSessions.id, id));

      return { success: true };
    }),

  deleteSession: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Supprimer les inscriptions associées
      await ctx.db
        .delete(masterclassRegistrations)
        .where(eq(masterclassRegistrations.sessionId, input.id));

      // Supprimer la session
      await ctx.db
        .delete(masterclassSessions)
        .where(eq(masterclassSessions.id, input.id));

      return { success: true };
    }),

  // ===== ANALYTICS =====

  getSessionDetails: adminProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const session = await ctx.db.query.masterclassSessions.findFirst({
        where: eq(masterclassSessions.id, input.sessionId),
        with: {
          masterclass: true,
          registrations: {
            orderBy: desc(masterclassRegistrations.createdAt),
          },
        },
      });

      if (!session) throw new TRPCError({ code: 'NOT_FOUND' });

      return {
        ...session,
        registrationCount: session.registrations?.length || 0,
      };
    }),

  listUpcomingSessions: adminProcedure.query(async ({ ctx }) => {
    const now = new Date();

    return ctx.db.query.masterclassSessions.findMany({
      where: and(gte(masterclassSessions.startAtUtc, now), eq(masterclassSessions.isActive, 1)),
      with: {
        masterclass: true,
        registrations: true,
      },
      orderBy: asc(masterclassSessions.startAtUtc),
    });
  }),

  listPastSessions: adminProcedure.query(async ({ ctx }) => {
    const now = new Date();

    return ctx.db.query.masterclassSessions.findMany({
      where: lte(masterclassSessions.startAtUtc, now),
      with: {
        masterclass: true,
        registrations: true,
      },
      orderBy: desc(masterclassSessions.startAtUtc),
    });
  }),
});
