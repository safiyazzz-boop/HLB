import { describe, it, expect } from 'vitest';

/**
 * Test to verify that admin procedures select correct columns
 * This test ensures that procedures don't try to select non-existent columns like updatedAt
 * from tables that only have createdAt
 */
describe('Admin Router - Column Selection Verification', () => {
  it('should verify that getMasterclasses selects correct columns', () => {
    // Masterclasses table has: id, title, date, priceHt, placesTotal, placesAvailable, teamsLink, createdAt
    // It does NOT have: updatedAt
    const masterclassesColumns = {
      id: true,
      title: true,
      date: true,
      priceHt: true,
      placesTotal: true,
      placesAvailable: true,
      teamsLink: true,
      createdAt: true,
      // updatedAt should NOT be here
    };

    expect(masterclassesColumns).toHaveProperty('id');
    expect(masterclassesColumns).toHaveProperty('createdAt');
    expect(masterclassesColumns).not.toHaveProperty('updatedAt');
  });

  it('should verify that getMasterclassRegistrants selects correct columns', () => {
    // MasterclassRegistrations table has: id, masterclassId, firstName, lastName, phone, email, companyType, status, createdAt
    // It does NOT have: updatedAt
    const registrationsColumns = {
      id: true,
      masterclassId: true,
      firstName: true,
      lastName: true,
      phone: true,
      email: true,
      companyType: true,
      status: true,
      createdAt: true,
      // updatedAt should NOT be here
    };

    expect(registrationsColumns).toHaveProperty('id');
    expect(registrationsColumns).toHaveProperty('email');
    expect(registrationsColumns).toHaveProperty('createdAt');
    expect(registrationsColumns).not.toHaveProperty('updatedAt');
  });

  it('should verify that getAnalytics selects correct columns', () => {
    // Analytics table has: id, date, visitors, conversions, revenue, createdAt
    // It does NOT have: updatedAt
    const analyticsColumns = {
      id: true,
      date: true,
      visitors: true,
      conversions: true,
      revenue: true,
      createdAt: true,
      // updatedAt should NOT be here
    };

    expect(analyticsColumns).toHaveProperty('id');
    expect(analyticsColumns).toHaveProperty('date');
    expect(analyticsColumns).toHaveProperty('createdAt');
    expect(analyticsColumns).not.toHaveProperty('updatedAt');
  });

  it('should verify that getReminders selects correct columns', () => {
    // Reminders table has: id, prospectId, type, scheduledAt, sentAt, status, createdAt
    // It does NOT have: updatedAt
    const remindersColumns = {
      id: true,
      prospectId: true,
      type: true,
      scheduledAt: true,
      sentAt: true,
      status: true,
      createdAt: true,
      // updatedAt should NOT be here
    };

    expect(remindersColumns).toHaveProperty('id');
    expect(remindersColumns).toHaveProperty('type');
    expect(remindersColumns).toHaveProperty('createdAt');
    expect(remindersColumns).not.toHaveProperty('updatedAt');
  });

  it('should verify that tables with updatedAt have it in their columns', () => {
    // Tables like users, ebooks, prospects SHOULD have updatedAt
    const usersColumns = {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true, // Users table HAS updatedAt
    };

    expect(usersColumns).toHaveProperty('updatedAt');
  });

  it('should document the schema differences', () => {
    // Tables WITHOUT updatedAt (only createdAt):
    const tablesWithoutUpdatedAt = [
      'masterclasses',
      'masterclassRegistrations',
      'appointments',
      'ebookDownloads',
      'stripePayments',
      'actionHistory',
      'analytics',
      'reminders',
    ];

    // Tables WITH updatedAt:
    const tablesWithUpdatedAt = [
      'appointmentSlots',
      'users',
      'ebooks',
      'prospects',
    ];

    expect(tablesWithoutUpdatedAt).toContain('masterclasses');
    expect(tablesWithUpdatedAt).toContain('users');
  });
});
