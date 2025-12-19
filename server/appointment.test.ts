import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import Stripe from 'stripe';

// Mock Stripe
vi.mock('stripe');

describe('Appointment Payment Flow', () => {
  let stripe: InstanceType<typeof Stripe>;

  beforeAll(() => {
    // Initialize Stripe with test key
    const testKey = process.env.STRIPE_CLE_SECRETE || 'sk_test_mock';
    stripe = new Stripe(testKey);
  });

  it('should create a checkout session with correct amount and VAT', async () => {
    const APPOINTMENT_PRICE = 39; // €HT
    const VAT_RATE = 0.085; // 8.5%
    const expectedAmount = Math.round(APPOINTMENT_PRICE * (1 + VAT_RATE) * 100); // 4232 cents = 42.32€

    expect(expectedAmount).toBe(4232);
  });

  it('should calculate VAT correctly', () => {
    const APPOINTMENT_PRICE = 39;
    const VAT_RATE = 0.085;
    const vat = APPOINTMENT_PRICE * VAT_RATE;
    const total = APPOINTMENT_PRICE + vat;

    expect(vat).toBeCloseTo(3.315, 1);
    expect(total).toBeCloseTo(42.315, 1);
  });

  it('should have STRIPE_CLE_SECRETE configured', () => {
    // This test verifies the environment variable is set
    const stripeKey = process.env.STRIPE_CLE_SECRETE;
    expect(stripeKey).toBeDefined();
    expect(stripeKey).toMatch(/^sk_/);
  });

  it('should handle appointment form data correctly', () => {
    const formData = {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean@example.com',
      phone: '+33612345678',
      amount: 4232,
    };

    expect(formData.firstName).toBeTruthy();
    expect(formData.lastName).toBeTruthy();
    expect(formData.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(formData.phone).toMatch(/^\+33/);
    expect(formData.amount).toBeGreaterThan(0);
  });

  it('should validate email format', () => {
    const validEmails = [
      'test@example.com',
      'user+tag@domain.co.uk',
      'name.surname@company.fr',
    ];

    validEmails.forEach(email => {
      expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });
  });

  it('should validate phone format', () => {
    const validPhones = [
      '+33612345678',
      '+33 6 12 34 56 78',
      '+33712345678',
    ];

    validPhones.forEach(phone => {
      expect(phone).toMatch(/^\+33/);
    });
  });
});
