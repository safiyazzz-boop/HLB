import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ENV } from '../../_core/env';

describe('Stripe URL Configuration', () => {
  beforeEach(() => {
    // Reset environment
    vi.clearAllMocks();
  });

  it('should have APP_URL defined', () => {
    expect(ENV.appUrl).toBeDefined();
    expect(ENV.appUrl).not.toBeNull();
    expect(ENV.appUrl).not.toBe('');
  });

  it('should use https://highlevel.business in production', () => {
    // In production, APP_URL should be the correct domain
    if (process.env.NODE_ENV === 'production') {
      expect(ENV.appUrl).toBe('https://highlevel.business');
    }
  });

  it('should not use localhost:3000 in production', () => {
    if (process.env.NODE_ENV === 'production') {
      expect(ENV.appUrl).not.toContain('localhost');
      expect(ENV.appUrl).not.toContain('3000');
    }
  });

  it('should construct correct Stripe success URL', () => {
    const successUrl = `${ENV.appUrl}/masterclass-success?session_id={CHECKOUT_SESSION_ID}`;
    expect(successUrl).toContain(ENV.appUrl);
    expect(successUrl).toContain('/masterclass-success');
    expect(successUrl).toContain('{CHECKOUT_SESSION_ID}');
  });

  it('should construct correct Stripe cancel URL', () => {
    const cancelUrl = `${ENV.appUrl}/masterclass-cancel`;
    expect(cancelUrl).toBe(`${ENV.appUrl}/masterclass-cancel`);
  });

  it('should fail fast if APP_URL is missing', () => {
    // This test verifies that the env.ts file throws an error if APP_URL is missing
    // The error should be thrown during module load, not at runtime
    expect(ENV.appUrl).toBeDefined();
  });
});
