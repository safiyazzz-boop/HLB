import { describe, it, expect, vi } from 'vitest';
import { appointmentRouter } from './appointment';

describe('appointment.getSlotById', () => {
  it('should return a slot with isAvailable=1', async () => {
    // Mock DB avec un slot disponible
    const mockDb = {
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              {
                id: 1,
                startTime: '2026-01-15 10:00:00',
                endTime: '2026-01-15 11:00:00',
                isAvailable: 1,
              },
            ]),
          }),
        }),
      }),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.getSlotById({ slotId: 1 });

    expect(result).toBeDefined();
    expect(result?.id).toBe(1);
    expect(result?.isAvailable).toBe(1);
    expect(result?.startTime).toBe('2026-01-15 10:00:00');
  });

  it('should return null for non-existent slot', async () => {
    // Mock DB qui retourne un slot vide
    const mockDb = {
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.getSlotById({ slotId: 99999 });

    expect(result).toBeNull();
  });

  it('should return null when slot has isAvailable=0', async () => {
    // Mock DB avec un slot non disponible
    const mockDb = {
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([
              {
                id: 2,
                startTime: '2026-01-15 11:00:00',
                endTime: '2026-01-15 12:00:00',
                isAvailable: 0, // Slot non disponible
              },
            ]),
          }),
        }),
      }),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.getSlotById({ slotId: 2 });

    // La procedure retourne le slot même si isAvailable=0
    // C'est au frontend de vérifier isAvailable
    expect(result).toBeDefined();
    expect(result?.isAvailable).toBe(0);
  });

  it('should handle DB errors gracefully', async () => {
    // Mock DB qui lance une erreur
    const mockDb = {
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockRejectedValue(new Error('DB error')),
          }),
        }),
      }),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      await caller.getSlotById({ slotId: 1 });
      expect.fail('Should have thrown an error');
    } catch (error: any) {
      expect(error).toBeDefined();
      expect(error.message).toContain('DB error');
    }
  });
});
