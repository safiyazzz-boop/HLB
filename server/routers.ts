import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createMasterclassRegistration, createPrivateAppointment } from "./db";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  masterclass: router({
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
  }),

  appointment: router({
    book: publicProcedure
      .input(z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        companyName: z.string().optional(),
        companyType: z.string().optional(),
        preferredDate: z.string().optional(),
        preferredTime: z.string().optional(),
        subject: z.string().min(1),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createPrivateAppointment(input);
        await notifyOwner({
          title: "Nouvelle demande de rendez-vous prive",
          content: `${input.firstName} ${input.lastName} (${input.email}) a demande un rendez-vous prive. Sujet: ${input.subject}`,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
