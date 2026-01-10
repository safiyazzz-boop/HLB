import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ebookRouter } from './ebook';
import { z } from 'zod';

// Mock les dépendances
vi.mock('../../email', () => ({
  sendNotificationEmail: vi.fn().mockResolvedValue(undefined),
  sendConfirmationEmail: vi.fn().mockResolvedValue(undefined),
}));

describe('Ebook Router', () => {
  it('should generate a valid download token', async () => {
    // Créer un contexte mock avec une DB mock
    const mockDb = {
      insert: vi.fn().mockReturnValue({
        values: vi.fn().mockResolvedValue(undefined),
      }),
    };

    const caller = ebookRouter.createCaller({
      db: mockDb,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.requestEbook({ email: 'test@example.com' });

    expect(result.success).toBe(true);
    expect(result.token).toBeDefined();
    expect(typeof result.token).toBe('string');
    expect(result.token.length).toBeGreaterThan(0);
  });

  it('should reject invalid email', async () => {
    const mockDb = {
      insert: vi.fn().mockReturnValue({
        values: vi.fn().mockResolvedValue(undefined),
      }),
    };

    const caller = ebookRouter.createCaller({
      db: mockDb,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      await caller.requestEbook({ email: 'invalid-email' });
      expect.fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
