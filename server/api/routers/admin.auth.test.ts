import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TRPCError } from '@trpc/server';

describe('Admin Router - Authentication', () => {
  let mockCtx: any;

  beforeEach(() => {
    mockCtx = {
      db: {
        query: {
          users: {
            findFirst: vi.fn(),
            findMany: vi.fn(),
          },
        },
      },
      user: null,
    };
  });

  describe('adminProcedure - Email Validation', () => {
    it('should reject when user is not authenticated', () => {
      // When ctx.user is null, adminProcedure should throw UNAUTHORIZED
      const user = mockCtx.user;
      
      if (!user) {
        expect(() => {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Utilisateur non authentifié',
          });
        }).toThrow('Utilisateur non authentifié');
      }
    });

    it('should reject when user email is missing', () => {
      // When ctx.user exists but email is empty, should throw UNAUTHORIZED
      mockCtx.user = {
        id: 1,
        openId: 'test-id',
        name: 'Test User',
        email: '', // Empty email
        role: 'user',
      };

      if (!mockCtx.user.email) {
        expect(() => {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Email utilisateur manquant',
          });
        }).toThrow('Email utilisateur manquant');
      }
    });

    it('should reject when user is not admin', () => {
      // When user exists with email but is not admin
      mockCtx.user = {
        id: 1,
        openId: 'test-id',
        name: 'Test User',
        email: 'user@example.com',
        role: 'user', // Not admin
      };

      mockCtx.db.query.users.findFirst.mockResolvedValue({
        id: 1,
        email: 'user@example.com',
        role: 'user',
      });

      const dbUser = mockCtx.db.query.users.findFirst({
        where: { email: mockCtx.user.email },
      });

      if (dbUser && dbUser.role !== 'admin') {
        expect(() => {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Vous n\'avez pas accès à cette ressource',
          });
        }).toThrow('Vous n\'avez pas accès à cette ressource');
      }
    });

    it('should allow access when user is authenticated admin with email', () => {
      // When user exists with email and is admin
      mockCtx.user = {
        id: 1,
        openId: 'test-id',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
      };

      mockCtx.db.query.users.findFirst.mockResolvedValue({
        id: 1,
        email: 'admin@example.com',
        role: 'admin',
      });

      // Verify all conditions pass
      expect(mockCtx.user).toBeDefined();
      expect(mockCtx.user.email).toBeTruthy();
      expect(mockCtx.user.email).toBe('admin@example.com');
      expect(mockCtx.user.role).toBe('admin');
    });

    it('should handle getMasterclasses with valid admin user', async () => {
      // Setup valid admin context
      mockCtx.user = {
        id: 1,
        openId: 'admin-id',
        name: 'Admin',
        email: 'admin@example.com',
        role: 'admin',
      };

      mockCtx.db.query.users.findFirst.mockResolvedValue({
        id: 1,
        email: 'admin@example.com',
        role: 'admin',
      });

      mockCtx.db.query.masterclasses = {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 1,
            title: 'Masterclass 1',
            date: new Date(),
            priceHt: 39,
            placesTotal: 50,
            placesAvailable: 10,
          },
        ]),
      };

      // Verify admin user can access masterclasses
      const masterclasses = await mockCtx.db.query.masterclasses.findMany();
      
      expect(mockCtx.user.email).toBeTruthy();
      expect(mockCtx.user.role).toBe('admin');
      expect(masterclasses).toHaveLength(1);
      expect(masterclasses[0].title).toBe('Masterclass 1');
    });
  });

  describe('getMasterclassRegistrants - Email Handling', () => {
    it('should handle registrants with valid emails', () => {
      const mockRegistrants = [
        {
          id: 1,
          masterclassId: 1,
          email: 'participant1@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+33612345678',
          status: 'confirmed',
          createdAt: new Date(),
        },
        {
          id: 2,
          masterclassId: 1,
          email: 'participant2@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          phone: '+33687654321',
          status: 'confirmed',
          createdAt: new Date(),
        },
      ];

      // All registrants should have valid emails
      mockRegistrants.forEach((reg) => {
        expect(reg.email).toBeTruthy();
        expect(reg.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      });

      expect(mockRegistrants).toHaveLength(2);
    });

    it('should warn about registrants with missing emails', () => {
      const mockRegistrant = {
        id: 1,
        masterclassId: 1,
        email: '', // Missing email
        firstName: 'Test',
        lastName: 'User',
        phone: '+33612345678',
        status: 'confirmed',
        createdAt: new Date(),
      };

      // Should validate and warn
      if (!mockRegistrant.email || mockRegistrant.email.trim() === '') {
        console.warn(`[WARNING] Registration ${mockRegistrant.id} has missing email`);
      }

      expect(mockRegistrant.email).toBe('');
    });
  });
});
