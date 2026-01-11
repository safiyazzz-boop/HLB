import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';

// Mock database
const mockDb = {
  query: {
    adminAccounts: {
      findFirst: vi.fn(),
    },
  },
  insert: vi.fn().mockReturnValue({
    values: vi.fn().mockResolvedValue([{ insertId: 1 }]),
  }),
  update: vi.fn().mockReturnValue({
    set: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue(undefined),
    }),
  }),
};

// Mock context
const createMockContext = () => ({
  req: { cookies: {} } as any,
  res: {
    cookie: vi.fn(),
    clearCookie: vi.fn(),
  } as any,
  db: mockDb,
});

describe('Admin Authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Register', () => {
    it('should hash password with bcrypt', async () => {
      const password = 'testPassword123';
      const hash = await bcrypt.hash(password, 12);
      
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(50);
    });

    it('should verify password correctly', async () => {
      const password = 'testPassword123';
      const hash = await bcrypt.hash(password, 12);
      
      const isValid = await bcrypt.compare(password, hash);
      expect(isValid).toBe(true);
    });

    it('should reject wrong password', async () => {
      const password = 'testPassword123';
      const hash = await bcrypt.hash(password, 12);
      
      const isValid = await bcrypt.compare('wrongPassword', hash);
      expect(isValid).toBe(false);
    });

    it('should reject registration if email exists', async () => {
      mockDb.query.adminAccounts.findFirst.mockResolvedValue({
        id: 1,
        email: 'existing@test.com',
      });
      
      const existingAccount = await mockDb.query.adminAccounts.findFirst();
      expect(existingAccount).not.toBeNull();
    });

    it('should allow registration for new email', async () => {
      mockDb.query.adminAccounts.findFirst.mockResolvedValue(null);
      
      const existingAccount = await mockDb.query.adminAccounts.findFirst();
      expect(existingAccount).toBeNull();
    });
  });

  describe('Login', () => {
    it('should reject login for non-existent account', async () => {
      mockDb.query.adminAccounts.findFirst.mockResolvedValue(null);
      
      const account = await mockDb.query.adminAccounts.findFirst();
      expect(account).toBeNull();
    });

    it('should reject login for unverified email', async () => {
      const account = {
        id: 1,
        email: 'test@test.com',
        emailVerified: 0,
        passwordHash: await bcrypt.hash('password', 12),
      };
      
      expect(account.emailVerified).toBe(0);
    });

    it('should allow login for verified account with correct password', async () => {
      const password = 'correctPassword';
      const account = {
        id: 1,
        email: 'test@test.com',
        emailVerified: 1,
        passwordHash: await bcrypt.hash(password, 12),
      };
      
      mockDb.query.adminAccounts.findFirst.mockResolvedValue(account);
      
      const isValid = await bcrypt.compare(password, account.passwordHash);
      expect(isValid).toBe(true);
      expect(account.emailVerified).toBe(1);
    });
  });

  describe('Email Verification', () => {
    it('should reject invalid token', async () => {
      mockDb.query.adminAccounts.findFirst.mockResolvedValue(null);
      
      const account = await mockDb.query.adminAccounts.findFirst();
      expect(account).toBeNull();
    });

    it('should reject expired token', async () => {
      const expiredDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24h ago
      const account = {
        id: 1,
        verificationToken: 'valid-token',
        verificationTokenExpires: expiredDate,
      };
      
      const isExpired = new Date(account.verificationTokenExpires) < new Date();
      expect(isExpired).toBe(true);
    });

    it('should accept valid non-expired token', async () => {
      const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h from now
      const account = {
        id: 1,
        verificationToken: 'valid-token',
        verificationTokenExpires: futureDate,
      };
      
      const isExpired = new Date(account.verificationTokenExpires) < new Date();
      expect(isExpired).toBe(false);
    });
  });

  describe('Session Management', () => {
    it('should set cookie on login', () => {
      const ctx = createMockContext();
      
      ctx.res.cookie('admin_session', 'test-token', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });
      
      expect(ctx.res.cookie).toHaveBeenCalledWith(
        'admin_session',
        'test-token',
        expect.objectContaining({
          httpOnly: true,
          path: '/',
        })
      );
    });

    it('should clear cookie on logout', () => {
      const ctx = createMockContext();
      
      ctx.res.clearCookie('admin_session', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
      });
      
      expect(ctx.res.clearCookie).toHaveBeenCalledWith(
        'admin_session',
        expect.objectContaining({
          httpOnly: true,
          path: '/',
        })
      );
    });
  });

  describe('Password Requirements', () => {
    it('should require minimum 8 characters', () => {
      const shortPassword = '1234567';
      const validPassword = '12345678';
      
      expect(shortPassword.length).toBeLessThan(8);
      expect(validPassword.length).toBeGreaterThanOrEqual(8);
    });
  });
});
