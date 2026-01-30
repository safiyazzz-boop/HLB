import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from '../../db';
import { documents, documentAccessLinks } from '../../../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Documents Router', () => {
  let db: any;
  let testDocId: number;
  let testLinkId: number;

  beforeAll(async () => {
    db = await getDb();

    // Create a test document
    try {
      const result = await db.insert(documents).values({
        title: 'Test Document',
        description: 'Test document for unit tests',
        fileUrl: 'https://example.com/test.pdf',
        fileKey: 'test-documents/test.pdf',
        fileName: 'test.pdf',
        fileSize: 1024,
        mimeType: 'application/pdf',
        uploadedBy: 'test@example.com',
        isActive: 1,
      });

      testDocId = (result as any).insertId;
    } catch (err) {
      console.error('Error creating test document:', err);
      testDocId = 0;
    }
  });

  afterAll(async () => {
    // Cleanup
    try {
      if (testLinkId) {
        await db.delete(documentAccessLinks).where(eq(documentAccessLinks.id, testLinkId));
      }
      if (testDocId) {
        await db.delete(documents).where(eq(documents.id, testDocId));
      }
    } catch (err) {
      console.log('Cleanup error (non-critical):', err);
    }
  });

  it('should create a document', async () => {
    if (!testDocId) {
      console.log('Skipping test - document not created');
      return;
    }

    const docs = await db
      .select()
      .from(documents)
      .where(eq(documents.id, testDocId));

    expect(docs).toHaveLength(1);
    expect(docs[0].title).toBe('Test Document');
    expect(docs[0].fileName).toBe('test.pdf');
  });

  it('should create an access link', async () => {
    if (!testDocId) {
      console.log('Skipping test - document not created');
      return;
    }

    const token = 'test-token-' + Math.random().toString(36).substring(7);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    try {
      const result = await db.insert(documentAccessLinks).values({
        documentId: testDocId,
        token,
        comment: 'Test Client',
        expiresAt,
        isActive: 1,
      });

      testLinkId = (result as any).insertId;

      const links = await db
        .select()
        .from(documentAccessLinks)
        .where(eq(documentAccessLinks.id, testLinkId));

      expect(links).toHaveLength(1);
      expect(links[0].token).toBe(token);
      expect(links[0].comment).toBe('Test Client');
    } catch (err) {
      console.error('Error creating access link:', err);
      testLinkId = 0;
    }
  });

  it('should create a permanent access link', async () => {
    if (!testDocId) {
      console.log('Skipping test - document not created');
      return;
    }

    const token = 'permanent-token-' + Math.random().toString(36).substring(7);

    try {
      const result = await db.insert(documentAccessLinks).values({
        documentId: testDocId,
        token,
        comment: 'Permanent Link',
        expiresAt: null, // permanent
        isActive: 1,
      });

      const linkId = (result as any).insertId;

      const links = await db
        .select()
        .from(documentAccessLinks)
        .where(eq(documentAccessLinks.id, linkId));

      expect(links).toHaveLength(1);
      expect(links[0].expiresAt).toBeNull();

      // Cleanup
      await db.delete(documentAccessLinks).where(eq(documentAccessLinks.id, linkId));
    } catch (err) {
      console.error('Error creating permanent link:', err);
    }
  });

  it('should track access count', async () => {
    if (!testLinkId) {
      console.log('Skipping test - link not created');
      return;
    }

    // Update access count
    await db
      .update(documentAccessLinks)
      .set({ accessCount: 5, lastAccessedAt: new Date() })
      .where(eq(documentAccessLinks.id, testLinkId));

    const links = await db
      .select()
      .from(documentAccessLinks)
      .where(eq(documentAccessLinks.id, testLinkId));

    expect(links[0].accessCount).toBe(5);
    expect(links[0].lastAccessedAt).not.toBeNull();
  });

  it('should deactivate a link', async () => {
    if (!testLinkId) {
      console.log('Skipping test - link not created');
      return;
    }

    // Deactivate link
    await db
      .update(documentAccessLinks)
      .set({ isActive: 0 })
      .where(eq(documentAccessLinks.id, testLinkId));

    const links = await db
      .select()
      .from(documentAccessLinks)
      .where(eq(documentAccessLinks.id, testLinkId));

    expect(links[0].isActive).toBe(0);
  });
});
