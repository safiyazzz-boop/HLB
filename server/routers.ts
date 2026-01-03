import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "@shared/const";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { appointmentRouter } from "./api/routers/appointment";
import { ebookRouter } from "./api/routers/ebook";
import { masterclassRouter } from "./api/routers/masterclass";
// import { stripeRouter } from "./api/routers/stripe"; // Removed - not used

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
  appointment: appointmentRouter,
  ebook: ebookRouter,
  masterclass: masterclassRouter,
  // stripe: stripeRouter, // Removed - not used
});

export type AppRouter = typeof appRouter;
