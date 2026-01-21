import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "@shared/const";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { appointmentRouter } from "./api/routers/appointment";
import { ebookRouter } from "./api/routers/ebook";
import { masterclassRouter } from "./api/routers/masterclass";
import { contactRouter } from "./api/routers/contact";
import { adminRouter } from "./api/routers/admin";
import { adminAuthRouter } from "./api/routers/adminAuth";
import { adminMasterclassRouter } from "./api/routers/adminMasterclass";
import { paymentsRouter } from "./api/routers/payments";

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
  contact: contactRouter,
  admin: adminRouter,
  adminAuth: adminAuthRouter,
  adminMasterclass: adminMasterclassRouter,
  payments: paymentsRouter,
});

export type AppRouter = typeof appRouter;
