import { describe, it, expect, beforeAll, vi } from 'vitest';
import Stripe from 'stripe';
import { handleStripeWebhookEndpoint } from './_core/stripeWebhookEndpoint';
import * as webhooks from './stripeWebhooks';

// Mock the webhook handler
vi.mock('./stripeWebhooks', () => ({
  handleStripeWebhook: vi.fn().mockResolvedValue(undefined),
  verifyStripeWebhookSignature: vi.fn(),
}));

describe('Stripe Webhook Endpoint', () => {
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

  describe('handleStripeWebhookEndpoint', () => {
    it('should reject requests without stripe-signature header', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const req = {
        headers: {},
        body: '{}',
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Missing stripe-signature header',
      });

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });

    it('should reject requests when webhook secret is not configured', async () => {
      // Temporarily unset the webhook secret
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      delete process.env.STRIPE_WEBHOOK_SECRET;

      const req = {
        headers: {
          'stripe-signature': 'invalid_signature',
        },
        body: '{}',
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Webhook secret not configured',
      });

      // Restore the webhook secret
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      }
    });

    it('should reject requests with invalid signature', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const testEvent = { id: 'evt_test' };
      const body = JSON.stringify(testEvent);

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(null);

      const req = {
        headers: {
          'stripe-signature': 'invalid_signature',
        },
        body: body,
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Invalid signature',
      });

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });

    it('should process valid webhook requests', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      vi.mocked(webhooks.handleStripeWebhook).mockResolvedValue(undefined);

      const testEvent: Stripe.Event = {
        id: 'evt_test_valid',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_valid',
            object: 'checkout.session',
            customer_email: 'test@example.com',
            payment_intent: 'pi_test_valid',
          } as any,
          previous_attributes: {},
        },
        livemode: false,
        pending_webhooks: 0,
        request: {
          id: null,
          idempotency_key: null,
        },
        type: 'checkout.session.completed',
      };

      const body = JSON.stringify(testEvent);

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(testEvent);

      const req = {
        headers: {
          'stripe-signature': 'valid_signature',
        },
        body: body,
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(webhooks.verifyStripeWebhookSignature).toHaveBeenCalledWith(
        body,
        'valid_signature',
        expect.any(String)
      );
      expect(webhooks.handleStripeWebhook).toHaveBeenCalledWith(testEvent);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ received: true });

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });

    it('should handle errors during webhook processing', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const testEvent: Stripe.Event = {
        id: 'evt_test_error',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {} as any,
          previous_attributes: {},
        },
        livemode: false,
        pending_webhooks: 0,
        request: {
          id: null,
          idempotency_key: null,
        },
        type: 'checkout.session.completed',
      };

      const body = JSON.stringify(testEvent);

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(testEvent);
      vi.mocked(webhooks.handleStripeWebhook).mockRejectedValue(
        new Error('Database error')
      );

      const req = {
        headers: {
          'stripe-signature': 'valid_signature',
        },
        body: body,
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Internal server error',
      });

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });
  });

  describe('Webhook Endpoint Security', () => {
    it('should validate signature before processing', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const testEvent = { id: 'evt_test' };
      const body = JSON.stringify(testEvent);

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(null);

      const req = {
        headers: {
          'stripe-signature': 'tampered_signature',
        },
        body: body,
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      // Should reject before calling handleStripeWebhook
      expect(webhooks.handleStripeWebhook).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });

    it('should not process webhook if signature verification fails', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const req = {
        headers: {
          'stripe-signature': 'invalid',
        },
        body: '{"id":"evt_test"}',
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(null);

      await handleStripeWebhookEndpoint(req, res);

      expect(webhooks.handleStripeWebhook).not.toHaveBeenCalled();

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });
  });

  describe('Webhook Endpoint Response Codes', () => {
    it('should return 200 for successful webhook processing', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const testEvent: Stripe.Event = {
        id: 'evt_test_200',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {} as any,
          previous_attributes: {},
        },
        livemode: false,
        pending_webhooks: 0,
        request: {
          id: null,
          idempotency_key: null,
        },
        type: 'checkout.session.completed',
      };

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(testEvent);
      vi.mocked(webhooks.handleStripeWebhook).mockResolvedValue(undefined);

      const req = {
        headers: {
          'stripe-signature': 'valid_signature',
        },
        body: JSON.stringify(testEvent),
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(res.status).toHaveBeenCalledWith(200);

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });

    it('should return 500 for server errors', async () => {
      // Set webhook secret for this test
      const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;
      process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';

      const testEvent: Stripe.Event = {
        id: 'evt_test_500',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {} as any,
          previous_attributes: {},
        },
        livemode: false,
        pending_webhooks: 0,
        request: {
          id: null,
          idempotency_key: null,
        },
        type: 'checkout.session.completed',
      };

      vi.mocked(webhooks.verifyStripeWebhookSignature).mockReturnValue(testEvent);
      vi.mocked(webhooks.handleStripeWebhook).mockRejectedValue(
        new Error('Internal error')
      );

      const req = {
        headers: {
          'stripe-signature': 'valid_signature',
        },
        body: JSON.stringify(testEvent),
      } as any;

      const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      } as any;

      await handleStripeWebhookEndpoint(req, res);

      expect(res.status).toHaveBeenCalledWith(500);

      // Restore
      if (originalSecret) {
        process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
      } else {
        delete process.env.STRIPE_WEBHOOK_SECRET;
      }
    });
  });
});
