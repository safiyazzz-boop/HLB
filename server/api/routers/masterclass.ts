import { router, publicProcedure } from "../../_core/trpc";
import { masterclasses, masterclassSessions } from "../../../drizzle/schema";
import { and, asc, eq, gte } from "drizzle-orm";

export const masterclassRouter = router({
  // Ce que consomment Home.tsx + MasterclassModal.tsx
  listVisible: publicProcedure.query(async ({ ctx }) => {
    const now = new Date();

    // On récupère les masterclass visibles + leurs sessions à venir
    const data = await ctx.db.query.masterclasses.findMany({
      where: eq(masterclasses.isVisible, 1),
      with: {
        sessions: {
          where: and(
            eq(masterclassSessions.isActive, 1),
            gte(masterclassSessions.startAtUtc, now)
          ),
          orderBy: [asc(masterclassSessions.startAtUtc)],
        },
      },
      orderBy: [asc(masterclasses.id)],
    });

    // Optionnel mais utile : ne renvoyer que celles qui ont au moins une session à venir
    return data.filter((mc) => (mc.sessions?.length ?? 0) > 0);
  }),
});
