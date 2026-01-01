import { publicProcedure, router } from "./_core/trpc";
import { createEbook, getAllEbooks, getEbookById, updateEbook, deleteEbook, trackEbookDownload, getEbookDownloads, getAllEbookDownloads } from "./db";
import { storagePut } from "./storage";
import { z } from "zod";

export const ebookRouter = router({
  list: publicProcedure.query(async () => {
    return await getAllEbooks();
  }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getEbookById(input.id);
    }),

  create: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      filePath: z.string().url(),
      fileName: z.string().min(1),
      fileSize: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      return await createEbook(input);
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      filePath: z.string().url().optional(),
      fileName: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateEbook(id, data);
      return { success: true };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await deleteEbook(input.id);
      return { success: true };
    }),

  uploadToS3: publicProcedure
    .input(z.object({
      fileName: z.string().min(1),
      fileSize: z.number(),
      fileBuffer: z.array(z.number()),
    }))
    .mutation(async ({ input }) => {
      try {
        const buffer = Buffer.from(input.fileBuffer);
        const fileKey = `ebooks/${Date.now()}-${input.fileName}`;
        
        const result = await storagePut(fileKey, buffer, "application/pdf");
        
        return {
          url: result.url,
          key: result.key,
        };
      } catch (error) {
        console.error("S3 upload error:", error);
        throw new Error("Failed to upload file to S3");
      }
    }),

  trackDownload: publicProcedure
    .input(z.object({
      ebookId: z.number(),
      email: z.string().email(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      userAgent: z.string().optional(),
      ipAddress: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      await trackEbookDownload(input);
      return { success: true };
    }),

  getDownloads: publicProcedure
    .input(z.object({ ebookId: z.number() }))
    .query(async ({ input }) => {
      return await getEbookDownloads(input.ebookId);
    }),

  getAllDownloads: publicProcedure.query(async () => {
    return await getAllEbookDownloads();
  }),
});
