import { publicProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";
import { z } from "zod";

// Note: Ebook management functions disabled - table not in schema
export const ebookRouter = router({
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
});
