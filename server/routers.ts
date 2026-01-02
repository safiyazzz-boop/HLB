import { COOKIE_NAME } from "@shared/const";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { notifyOwner } from "./_core/notification";
import { ENV } from "./_core/env";
import { appointmentRouter } from "./appointmentRouter";
import { ebookRouter } from "./ebookRouter";

export const appRouter = router({
  system: systemRouter,
  appointment: appointmentRouter,
  ebook: ebookRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;

function getSessionCookieOptions(req: any) {
  return {
    httpOnly: true,
    secure: ENV.isProduction,
    sameSite: "lax" as const,
    domain: ENV.isProduction ? undefined : "localhost",
  };
}
