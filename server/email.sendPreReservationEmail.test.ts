import { describe, it, expect, vi, beforeEach } from 'vitest';
import sgMail from '@sendgrid/mail';
import { appRouter } from './routers';

// Mock SendGrid
vi.mock('@sendgrid/mail', () => ({
  default: {
    setApiKey: vi.fn(),
    send: vi.fn(),
  },
}));

// Mock notification
vi.mock('./_core/notification', () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe('email.sendPreReservationEmail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SENDGRID_API_KEY = 'test-key';
  });

  it('should send pre-reservation email with all fields', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const mockSend = vi.fn().mockResolvedValue([{ id: 'test-id' }]);
    (sgMail.send as any) = mockSend;

    const result = await caller.email.sendPreReservationEmail({
      prenom: 'Jean',
      nom: 'Dupont',
      email: 'jean@example.com',
      phone: '+33 7 12 34 56 78',
      sujet: 'Optimiser ma structure juridique',
    });

    expect(result).toEqual({ success: true });
    expect(mockSend).toHaveBeenCalledOnce();
    
    const callArgs = mockSend.mock.calls[0][0];
    expect(callArgs.to).toContain('jean@example.com');
    expect(callArgs.subject).toContain('Pré-réservation');
    expect(callArgs.html).toContain('Jean');
    expect(callArgs.html).toContain('Dupont');
    expect(callArgs.html).toContain('+33 7 12 34 56 78');
    expect(callArgs.html).toContain('Optimiser ma structure juridique');
  });

  it('should send pre-reservation email without subject', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const mockSend = vi.fn().mockResolvedValue([{ id: 'test-id' }]);
    (sgMail.send as any) = mockSend;

    const result = await caller.email.sendPreReservationEmail({
      prenom: 'Marie',
      nom: 'Martin',
      email: 'marie@example.com',
      phone: '+33 6 98 76 54 32',
    });

    expect(result).toEqual({ success: true });
    expect(mockSend).toHaveBeenCalledOnce();
  });

  it('should validate email format', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    await expect(
      caller.email.sendPreReservationEmail({
        prenom: 'Test',
        nom: 'User',
        email: 'invalid-email',
        phone: '+33 7 12 34 56 78',
      })
    ).rejects.toThrow();
  });

  it('should require SENDGRID_API_KEY', async () => {
    delete process.env.SENDGRID_API_KEY;

    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    await expect(
      caller.email.sendPreReservationEmail({
        prenom: 'Test',
        nom: 'User',
        email: 'test@example.com',
        phone: '+33 7 12 34 56 78',
      })
    ).rejects.toThrow('SENDGRID_API_KEY not configured');
  });

  it('should require non-empty prenom and nom', async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    await expect(
      caller.email.sendPreReservationEmail({
        prenom: '',
        nom: 'User',
        email: 'test@example.com',
        phone: '+33 7 12 34 56 78',
      })
    ).rejects.toThrow();
  });
});
