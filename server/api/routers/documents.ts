import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { publicProcedure, protectedProcedure, router } from '../../_core/trpc';
import { documents, documentAccessLinks } from '../../../drizzle/schema';
import { eq, and, desc, isNull, lte, gt } from 'drizzle-orm';
import { storagePut, storageGet } from '../../storage';
import { randomBytes } from 'crypto';

function generateToken(): string {
  return randomBytes(32).toString('hex');
}

export const documentsRouter = router({
  // Upload a new document (admin only)
  uploadDocument: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        file: z.instanceof(Buffer),
        fileName: z.string(),
        mimeType: z.string().default('application/pdf'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can upload documents',
        });
      }

      try {
        // Upload to S3
        const fileKey = `documents/${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, input.file, input.mimeType);

        // Save to database
        const result = await ctx.db.insert(documents).values({
          title: input.title,
          description: input.description,
          fileUrl: url,
          fileKey,
          fileName: input.fileName,
          fileSize: input.file.length,
          mimeType: input.mimeType,
          uploadedBy: ctx.user.email,
          isActive: 1,
        });

        return {
          id: (result as any).insertId,
          title: input.title,
          fileUrl: url,
          message: 'Document uploaded successfully',
        };
      } catch (err: any) {
        console.error('Error uploading document:', err);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to upload document',
          cause: err,
        });
      }
    }),

  // List all documents (admin only)
  listDocuments: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== 'admin') {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Only admins can list documents',
      });
    }

    return await ctx.db.query.documents.findMany({
      with: { accessLinks: true },
      orderBy: (docs, { desc }) => [desc(docs.createdAt)],
    });
  }),

  // Get a single document (admin only)
  getDocument: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can view documents',
        });
      }

      const doc = await ctx.db.query.documents.findFirst({
        where: eq(documents.id, input.id),
        with: { accessLinks: true },
      });

      if (!doc) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document not found',
        });
      }

      return doc;
    }),

  // Delete a document (admin only)
  deleteDocument: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can delete documents',
        });
      }

      const doc = await ctx.db.query.documents.findFirst({
        where: eq(documents.id, input.id),
      });

      if (!doc) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document not found',
        });
      }

      // Delete from database (will cascade delete access links)
      await ctx.db.delete(documents).where(eq(documents.id, input.id));

      return { success: true, message: 'Document deleted' };
    }),

  // Create an access link (admin only)
  createAccessLink: protectedProcedure
    .input(
      z.object({
        documentId: z.number(),
        comment: z.string().optional(),
        expiresInDays: z.number().optional(), // null = permanent
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can create access links',
        });
      }

      // Verify document exists
      const doc = await ctx.db.query.documents.findFirst({
        where: eq(documents.id, input.documentId),
      });

      if (!doc) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document not found',
        });
      }

      // Generate token
      const token = generateToken();

      // Calculate expiration date
      let expiresAt = null;
      if (input.expiresInDays && input.expiresInDays > 0) {
        const date = new Date();
        date.setDate(date.getDate() + input.expiresInDays);
        expiresAt = date;
      }

      // Create access link
      const result = await ctx.db.insert(documentAccessLinks).values({
        documentId: input.documentId,
        token,
        comment: input.comment,
        expiresAt,
        isActive: 1,
      });

      return {
        id: (result as any).insertId,
        token,
        link: `/document/${token}`,
        expiresAt,
        message: 'Access link created',
      };
    }),

  // List access links for a document (admin only)
  listAccessLinks: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can list access links',
        });
      }

      return await ctx.db.query.documentAccessLinks.findMany({
        where: eq(documentAccessLinks.documentId, input.documentId),
        orderBy: (links, { desc }) => [desc(links.createdAt)],
      });
    }),

  // Delete an access link (admin only)
  deleteAccessLink: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Only admins can delete access links',
        });
      }

      await ctx.db.delete(documentAccessLinks).where(eq(documentAccessLinks.id, input.id));

      return { success: true, message: 'Access link deleted' };
    }),

  // Get document by token (public)
  getDocumentByToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ ctx, input }) => {
      // Find the access link
      const link = await ctx.db.query.documentAccessLinks.findFirst({
        where: and(
          eq(documentAccessLinks.token, input.token),
          eq(documentAccessLinks.isActive, 1)
        ),
        with: { document: true },
      });

      if (!link) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document link not found or expired',
        });
      }

      // Check if link is expired
      if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Document link has expired',
        });
      }

      // Check if document is active
      if (!link.document || !link.document.isActive) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document is no longer available',
        });
      }

      // Increment access count and update last accessed
      await ctx.db
        .update(documentAccessLinks)
        .set({
          accessCount: (link.accessCount || 0) + 1,
          lastAccessedAt: new Date(),
        })
        .where(eq(documentAccessLinks.id, link.id));

      // Get presigned URL for download
      const { url: downloadUrl } = await storageGet(link.document.fileKey, 3600); // 1 hour expiry

      return {
        document: link.document,
        downloadUrl,
        comment: link.comment,
      };
    }),

  // Download document by token (public)
  downloadDocumentByToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ ctx, input }) => {
      // Find the access link
      const link = await ctx.db.query.documentAccessLinks.findFirst({
        where: and(
          eq(documentAccessLinks.token, input.token),
          eq(documentAccessLinks.isActive, 1)
        ),
        with: { document: true },
      });

      if (!link) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document link not found or expired',
        });
      }

      // Check if link is expired
      if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Document link has expired',
        });
      }

      // Check if document is active
      if (!link.document || !link.document.isActive) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Document is no longer available',
        });
      }

      // Get presigned URL for download
      const { url: downloadUrl } = await storageGet(link.document.fileKey, 3600); // 1 hour expiry

      return { downloadUrl };
    }),
});
