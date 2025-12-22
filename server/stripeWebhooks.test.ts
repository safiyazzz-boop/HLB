import { describe, it, expect, beforeAll, vi } from 'vitest';
import Stripe from 'stripe';
import { handleStripeWebhook, verifyStripeWebhookSignature } from './stripeWebhooks';
import * as db from './db';

// Mock the database functions
vi.mock('./db', () => ({
  getAppointmentByStripeSessionId: vi.fn(),
  getMasterclassPaymentByStripeSessionId: vi.fn(),
  updateAppointmentStatus: vi.fn(),
  updateMasterclassPaymentStatus: vi.fn(),
  getMasterclassById: vi.fn(),
  updateAppointmentTeamsLink: vi.fn(),
}));

// Mock SendGrid
vi.mock('@sendgrid/mail', () => ({
  default: {
    setApiKey: vi.fn(),
    send: vi.fn().mockResolvedValue([{ statusCode: 202 }]),
  },
}));

// Mock Calendly
vi.mock('./_core/calendly', () => ({
  updateCalendlyEvent: vi.fn().mockResolvedValue(true),
  cancelCalendlyEvent: vi.fn().mockResolvedValue(true),
}));

describe('Stripe Webhooks', () => {
  let stripe: Stripe;
  let webhookSecret: string;

  beforeAll(() => {
    const secretKey = process.env.STRIPE_CLE_SECRETE;
    if (!secretKey) {
      throw new Error('STRIPE_CLE_SECRETE is not set');
    }
    stripe = new Stripe(secretKey, {
      apiVersion: '2025-11-17.clover' as any,
    });
    webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test_secret';
  });

  describe('verifyStripeWebhookSignature', () => {
    it('should verify a valid webhook signature', () => {
      // Create a test event
      const testEvent: Stripe.Event = {
        id: 'evt_test_123',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_123',
            object: 'checkout.session',
            customer_email: 'test@example.com',
            payment_intent: 'pi_test_123',
            metadata: {
              masterclassId: '1',
              masterclassTitle: 'Test Masterclass',
              customerName: 'John Doe',
              customerPhone: '+33612345678',
              customerCompany: 'Test Company',
              customerType: 'individual',
            },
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

      // Serialize the event
      const body = JSON.stringify(testEvent);
      
      // Create a valid signature
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = stripe.webhooks.generateTestHeaderString({
        payload: body,
        secret: webhookSecret,
      });

      // Verify the signature
      const event = verifyStripeWebhookSignature(body, signature, webhookSecret);
      
      expect(event).toBeDefined();
      expect(event?.type).toBe('checkout.session.completed');
      expect(event?.id).toBe('evt_test_123');
    });

    it('should reject an invalid webhook signature', () => {
      const testEvent = {
        id: 'evt_test_invalid',
        type: 'checkout.session.completed',
      };

      const body = JSON.stringify(testEvent);
      const invalidSignature = 't=invalid_signature';

      const event = verifyStripeWebhookSignature(body, invalidSignature, webhookSecret);
      
      expect(event).toBeNull();
    });

    it('should reject a tampered webhook body', () => {
      const testEvent: Stripe.Event = {
        id: 'evt_test_tampered',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_tampered',
            object: 'checkout.session',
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
      const signature = stripe.webhooks.generateTestHeaderString({
        payload: body,
        secret: webhookSecret,
      });

      // Tamper with the body
      const tamperedBody = body.replace('evt_test_tampered', 'evt_test_modified');

      const event = verifyStripeWebhookSignature(tamperedBody, signature, webhookSecret);
      
      expect(event).toBeNull();
    });
  });

  describe('handleStripeWebhook', () => {
    it('should handle checkout.session.completed for appointments', async () => {
      const mockAppointment = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '+33612345678',
        subject: 'Rendez-vous exploratoire',
        stripeSessionId: 'cs_test_appointment',
        stripePaymentId: 'pi_test_appointment',
        amount: 4900,
        status: 'pending',
        teamsLink: 'https://teams.live.com/meet/test',
        teamsLinkSent: 0,
        paidAt: null,
        calendlySlot: JSON.stringify({
          uri: 'https://calendly.com/event/test',
          name: 'Test Event',
        }),
      };

      vi.mocked(db.getAppointmentByStripeSessionId).mockResolvedValue(mockAppointment as any);
      vi.mocked(db.updateAppointmentStatus).mockResolvedValue(undefined);
      vi.mocked(db.updateAppointmentTeamsLink).mockResolvedValue(undefined);

      const testEvent: Stripe.Event = {
        id: 'evt_test_appointment',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_appointment',
            object: 'checkout.session',
            customer_email: 'john@example.com',
            payment_intent: 'pi_test_appointment',
            amount_total: 4900,
            metadata: {
              appointmentDate: '2025-12-25',
              appointmentTime: '14:00',
              firstName: 'John',
              lastName: 'Doe',
              email: 'john@example.com',
              phone: '+33612345678',
              teamsLink: 'https://teams.live.com/meet/test',
            },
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

      await handleStripeWebhook(testEvent);

      expect(db.getAppointmentByStripeSessionId).toHaveBeenCalledWith('cs_test_appointment');
      expect(db.updateAppointmentStatus).toHaveBeenCalledWith(1, 'paid', expect.any(Date));
    });

    it('should handle checkout.session.completed for masterclasses', async () => {
      const mockPayment = {
        id: 1,
        masterclassId: 1,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
        phone: '+33612345679',
        company: 'Test Corp',
        stripeSessionId: 'cs_test_masterclass',
        amount: 9900,
        status: 'pending',
        paidAt: null,
      };

      const mockMasterclass = {
        id: 1,
        title: 'Advanced Marketing Strategies',
        date: '2025-12-20',
        timeHour: 10,
        timeMinute: 0,
        teamsLink: 'https://teams.live.com/meet/masterclass1',
        description: 'Test masterclass',
        maxParticipants: 50,
        registeredCount: 1,
      };

      vi.mocked(db.getAppointmentByStripeSessionId).mockResolvedValue(null);
      vi.mocked(db.getMasterclassPaymentByStripeSessionId).mockResolvedValue(mockPayment as any);
      vi.mocked(db.updateMasterclassPaymentStatus).mockResolvedValue(undefined);
      vi.mocked(db.getMasterclassById).mockResolvedValue(mockMasterclass as any);

      const testEvent: Stripe.Event = {
        id: 'evt_test_masterclass',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_masterclass',
            object: 'checkout.session',
            customer_email: 'jane@example.com',
            payment_intent: 'pi_test_masterclass',
            amount_total: 9900,
            metadata: {
              masterclassId: '1',
              masterclassTitle: 'Advanced Marketing Strategies',
              customerName: 'Jane Smith',
              customerPhone: '+33612345679',
              customerCompany: 'Test Corp',
              customerType: 'business',
            },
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

      await handleStripeWebhook(testEvent);

      expect(db.getAppointmentByStripeSessionId).toHaveBeenCalledWith('cs_test_masterclass');
      expect(db.getMasterclassPaymentByStripeSessionId).toHaveBeenCalledWith('cs_test_masterclass');
      expect(db.updateMasterclassPaymentStatus).toHaveBeenCalledWith(1, 'paid', expect.any(Date));
      expect(db.getMasterclassById).toHaveBeenCalledWith(1);
    });

    it('should handle unhandled event types gracefully', async () => {
      const testEvent: Stripe.Event = {
        id: 'evt_test_unhandled',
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
        type: 'charge.succeeded',
      };

      // Should not throw
      await expect(handleStripeWebhook(testEvent)).resolves.toBeUndefined();
    });

    it('should handle missing payment records', async () => {
      vi.mocked(db.getAppointmentByStripeSessionId).mockResolvedValue(null);
      vi.mocked(db.getMasterclassPaymentByStripeSessionId).mockResolvedValue(null);

      const testEvent: Stripe.Event = {
        id: 'evt_test_missing',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_missing',
            object: 'checkout.session',
            customer_email: 'missing@example.com',
            payment_intent: 'pi_test_missing',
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

      // Should handle gracefully without throwing
      await expect(handleStripeWebhook(testEvent)).resolves.toBeUndefined();
    });
  });

  describe('Webhook Security', () => {
    it('should require valid webhook secret in production', () => {
      const testEvent = { id: 'evt_test' };
      const body = JSON.stringify(testEvent);
      const invalidSignature = 't=invalid';

      const event = verifyStripeWebhookSignature(body, invalidSignature, 'whsec_invalid_secret');
      
      expect(event).toBeNull();
    });

    it('should validate signature timestamp to prevent replay attacks', () => {
      // This test ensures that old signatures are rejected
      // Stripe webhooks include a timestamp in the signature
      const testEvent = { id: 'evt_test_old' };
      const body = JSON.stringify(testEvent);
      
      // Generate a signature with an old timestamp
      const oldTimestamp = Math.floor(Date.now() / 1000) - 600; // 10 minutes ago
      const signature = stripe.webhooks.generateTestHeaderString({
        payload: body,
        secret: webhookSecret,
        timestamp: oldTimestamp,
      });

      // Stripe's constructEvent will reject this if tolerance is set
      // This is handled by Stripe's library internally
      const event = verifyStripeWebhookSignature(body, signature, webhookSecret);
      
      // The event should be null due to timestamp validation
      expect(event).toBeNull();
    });
  });

  describe('Webhook Metadata Validation', () => {
    it('should validate required metadata for appointments', async () => {
      const testEvent: Stripe.Event = {
        id: 'evt_test_invalid_metadata',
        object: 'event',
        api_version: '2025-11-17.clover',
        created: Math.floor(Date.now() / 1000),
        data: {
          object: {
            id: 'cs_test_invalid',
            object: 'checkout.session',
            customer_email: 'test@example.com',
            payment_intent: 'pi_test_invalid',
            metadata: {
              // Missing required fields
              firstName: 'John',
            },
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

      vi.mocked(db.getAppointmentByStripeSessionId).mockResolvedValue(null);
      vi.mocked(db.getMasterclassPaymentByStripeSessionId).mockResolvedValue(null);

      // Should handle gracefully
      await expect(handleStripeWebhook(testEvent)).resolves.toBeUndefined();
    });
  });
});
