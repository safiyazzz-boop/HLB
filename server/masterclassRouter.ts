import { publicProcedure, router } from "./_core/trpc";
import { getAllMasterclasses, getMasterclassById } from "./db";
import { z } from "zod";

export const masterclassRouter = router({
  list: publicProcedure.query(async () => {
    return await getAllMasterclasses();
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getMasterclassById(input.id);
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      date: z.string().min(1),
      timeHour: z.string().min(1),
      timeMinute: z.string().min(1),
      timezone: z.string().optional(),
      price: z.number().optional(),
      maxParticipants: z.number().optional(),
      teamsLink: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      // This would be implemented with actual database operations
      return { success: true, id: Math.random() };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      date: z.string().optional(),
      timeHour: z.string().optional(),
      timeMinute: z.string().optional(),
      timezone: z.string().optional(),
      price: z.number().optional(),
      maxParticipants: z.number().optional(),
      teamsLink: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});
