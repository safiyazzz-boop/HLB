import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "@shared/const";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { appointmentRouter } from "./api/routers/appointment";
import { ebookRouter } from "./api/routers/ebook";
import { masterclassRouter } from "./api/routers/masterclass";
import { contactRouter } from "./api/routers/contact";
import { adminRouter } from "./api/routers/admin";
import { eq } from "drizzle-orm";
import { users } from "../drizzle/schema";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(async (opts) => {
      if (!opts.ctx.user?.email) {
        return null;
      }

      // Always fetch user from database to get the latest role
      const dbUser = await opts.ctx.db.query.users.findFirst({
        where: eq(users.email, opts.ctx.user.email),
      });

      // Return user with role from database, defaulting to 'user' if not found
      const userRole = dbUser?.role || 'user';
      
      return {
        ...opts.ctx.user,
        role: userRole as 'admin' | 'user',
      };
    }),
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
});

export type AppRouter = typeof appRouter;
