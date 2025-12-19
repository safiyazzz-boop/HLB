import { describe, it, expect, beforeAll } from 'vitest';
import Stripe from 'stripe';

describe('Stripe Integration', () => {
  let stripe: Stripe;

  beforeAll(() => {
    const secretKey = process.env.STRIPE_CLE_SECRETE;
    if (!secretKey) {
      throw new Error('STRIPE_CLE_SECRETE is not set');
    }
    stripe = new Stripe(secretKey, {
      apiVersion: '2025-11-17.clover' as any,
    });
  });

  it('should initialize Stripe with valid API key', () => {
    expect(stripe).toBeDefined();
    expect(stripe).toHaveProperty('checkout');
  });

  it('should validate Stripe API connectivity', async () => {
    try {
      // Try to retrieve account info - this validates the API key
      const account = await stripe.account.retrieve();
      expect(account).toBeDefined();
      expect(account.id).toBeDefined();
      console.log('✓ Stripe API key is valid');
    } catch (error) {
      throw new Error(`Stripe API validation failed: ${error}`);
    }
  });

  it('should have required environment variables', () => {
    expect(process.env.STRIPE_CLE_SECRETE).toBeDefined();
    expect(process.env.STRIPE_PUBLISHABLE_KEY).toBeDefined();
    expect(process.env.TEAMS_LINK_MASTERCLASS_1).toBeDefined();
    expect(process.env.TEAMS_LINK_MASTERCLASS_2).toBeDefined();
    expect(process.env.TEAMS_LINK_MASTERCLASS_3).toBeDefined();
  });

  it('should have valid Teams links', () => {
    const teams1 = process.env.TEAMS_LINK_MASTERCLASS_1;
    const teams2 = process.env.TEAMS_LINK_MASTERCLASS_2;
    const teams3 = process.env.TEAMS_LINK_MASTERCLASS_3;

    expect(teams1).toMatch(/^https:\/\/teams\.live\.com\/meet/);
    expect(teams2).toMatch(/^https:\/\/teams\.live\.com\/meet/);
    expect(teams3).toMatch(/^https:\/\/teams\.live\.com\/meet/);
  });
});
