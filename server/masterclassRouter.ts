import { publicProcedure, router } from "./_core/trpc";
import { getAllMasterclasses, getMasterclassById, createMasterclassRegistration } from "./db";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";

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

  register: publicProcedure
    .input(z.object({
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().min(1),
      masterclassTitle: z.string().min(1),
      masterclassDate: z.string().min(1),
      companyName: z.string().optional(),
      companyType: z.string().optional(),
      message: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      await createMasterclassRegistration(input);
      await notifyOwner({
        title: "Nouvelle inscription masterclass",
        content: `${input.firstName} ${input.lastName} (${input.email}) s'est inscrit a la masterclass: ${input.masterclassTitle}`,
      });
      return { success: true };
    }),
});
