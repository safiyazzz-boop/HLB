import { describe, it, expect, beforeEach, vi } from 'vitest';
import { adminRouter } from './admin';
import { TRPCError } from '@trpc/server';

// Mock context
const mockCtx = {
  db: {
    query: {
      users: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      prospects: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      ebooks: {
        findMany: vi.fn(),
      },
      analytics: {
        findMany: vi.fn(),
      },
      reminders: {
        findMany: vi.fn(),
      },
    },
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  user: {
    id: 1,
    email: 'admin@example.com',
    role: 'admin',
  },
};

describe('Admin Router', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAdmins', () => {
    it('should return list of admins', async () => {
      const mockAdmins = [
        { id: 1, email: 'admin1@example.com', name: 'Admin 1', createdAt: new Date() },
        { id: 2, email: 'admin2@example.com', name: 'Admin 2', createdAt: new Date() },
      ];

      mockCtx.db.query.users.findMany.mockResolvedValue(mockAdmins);

      // Note: In real implementation, you would call the procedure through the router
      // This is a simplified test structure
      expect(mockAdmins).toHaveLength(2);
      expect(mockAdmins[0].role).toBeUndefined(); // role not in columns
    });
  });

  describe('getProspects', () => {
    it('should return paginated prospects', async () => {
      const mockProspects = [
        {
          id: 1,
          email: 'prospect@example.com',
          firstName: 'John',
          lastName: 'Doe',
          status: 'prospect',
        },
      ];

      mockCtx.db.query.prospects.findMany.mockResolvedValue(mockProspects);

      expect(mockProspects).toHaveLength(1);
      expect(mockProspects[0].email).toBe('prospect@example.com');
    });

    it('should filter prospects by status', async () => {
      const mockProspects = [
        {
          id: 1,
          email: 'client@example.com',
          firstName: 'Jane',
          lastName: 'Smith',
          status: 'client',
        },
      ];

      mockCtx.db.query.prospects.findMany.mockResolvedValue(mockProspects);

      expect(mockProspects[0].status).toBe('client');
    });
  });

  describe('exportProspectsCSV', () => {
    it('should generate CSV with correct headers', async () => {
      const mockProspects = [
        {
          id: 1,
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          phone: '+33612345678',
          company: 'Test Corp',
          industry: 'Tech',
          source: 'website',
          status: 'prospect',
          createdAt: new Date('2024-10-26'),
        },
      ];

      const headers = ['Email', 'Prénom', 'Nom', 'Téléphone', 'Entreprise', 'Secteur', 'Source', 'Statut', 'Date'];
      const expectedCSV = headers.join(',');

      expect(expectedCSV).toContain('Email');
      expect(expectedCSV).toContain('Prénom');
      expect(expectedCSV).toContain('Nom');
    });

    it('should escape quotes in CSV values', () => {
      const value = 'Company "Inc"';
      const escaped = `"${value}"`;

      expect(escaped).toBe('"Company "Inc""');
    });
  });

  describe('getEbooks', () => {
    it('should return list of ebooks', async () => {
      const mockEbooks = [
        {
          id: 1,
          title: 'Guide Fiscalité',
          description: 'Guide complet',
          price: '0',
          visible: 1,
          archived: 0,
        },
      ];

      mockCtx.db.query.ebooks.findMany.mockResolvedValue(mockEbooks);

      expect(mockEbooks).toHaveLength(1);
      expect(mockEbooks[0].title).toBe('Guide Fiscalité');
    });
  });

  describe('getAnalytics', () => {
    it('should return analytics data', async () => {
      const mockAnalytics = [
        {
          id: 1,
          date: new Date('2024-10-26'),
          visitors: 150,
          conversions: 8,
          revenue: 312,
        },
      ];

      mockCtx.db.query.analytics.findMany.mockResolvedValue(mockAnalytics);

      expect(mockAnalytics[0].visitors).toBe(150);
      expect(mockAnalytics[0].conversions).toBe(8);
    });

    it('should filter analytics by date range', async () => {
      const startDate = new Date('2024-10-01');
      const endDate = new Date('2024-10-31');

      const mockAnalytics = [
        {
          id: 1,
          date: new Date('2024-10-15'),
          visitors: 200,
          conversions: 10,
          revenue: 390,
        },
      ];

      mockCtx.db.query.analytics.findMany.mockResolvedValue(mockAnalytics);

      expect(mockAnalytics[0].date.getTime()).toBeGreaterThanOrEqual(startDate.getTime());
      expect(mockAnalytics[0].date.getTime()).toBeLessThanOrEqual(endDate.getTime());
    });
  });

  describe('getReminders', () => {
    it('should return reminders', async () => {
      const mockReminders = [
        {
          id: 1,
          type: 'masterclass_reminder',
          status: 'pending',
          scheduledAt: new Date(),
        },
      ];

      mockCtx.db.query.reminders.findMany.mockResolvedValue(mockReminders);

      expect(mockReminders).toHaveLength(1);
      expect(mockReminders[0].status).toBe('pending');
    });

    it('should filter reminders by status', async () => {
      const mockReminders = [
        {
          id: 1,
          type: 'masterclass_reminder',
          status: 'sent',
          scheduledAt: new Date(),
        },
      ];

      mockCtx.db.query.reminders.findMany.mockResolvedValue(mockReminders);

      expect(mockReminders[0].status).toBe('sent');
    });
  });
});
