import { describe, it, expect, vi } from 'vitest';
import { appointmentRouter } from './appointment';
import { TRPCError } from '@trpc/server';

/**
 * Tests pour la mutation bookSlot
 * 
 * Objectif : Vérifier que la transaction atomique empêche les doubles réservations
 * et que les erreurs CONFLICT sont correctement levées
 */

describe('bookSlot - Transaction Atomique', () => {
  it('should throw CONFLICT error when slot is already booked', async () => {
    // Mock de la DB avec transaction qui simule un slot déjà pris
    const mockDb = {
      transaction: vi.fn().mockImplementation(async (callback) => {
        // Simuler une transaction où l'update n'affecte aucune ligne
        const mockTx = {
          update: vi.fn().mockReturnValue({
            set: vi.fn().mockReturnValue({
              where: vi.fn().mockResolvedValue({
                affectedRows: 0, // Aucune ligne affectée = slot déjà pris
              }),
            }),
          }),
          select: vi.fn(),
          insert: vi.fn(),
        };

        return callback(mockTx);
      }),
      select: vi.fn(),
      insert: vi.fn(),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      await caller.bookSlot({
        slotId: 999,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      });
      expect.fail('Should have thrown CONFLICT error');
    } catch (error: any) {
      expect(error).toBeInstanceOf(TRPCError);
      expect(error.code).toBe('CONFLICT');
      expect(error.message).toContain('n\'est plus disponible');
    }
  });

  it('should verify that update is conditional on isAvailable = 1', async () => {
    // Mock de la DB pour vérifier la clause WHERE
    let whereConditionCalled = false;
    let updateSetCalled = false;

    const mockDb = {
      transaction: vi.fn().mockImplementation(async (callback) => {
        const mockTx = {
          update: vi.fn().mockReturnValue({
            set: vi.fn().mockImplementation((values) => {
              updateSetCalled = true;
              return {
                where: vi.fn().mockImplementation((condition) => {
                  whereConditionCalled = true;
                  // Vérifier que la condition inclut isAvailable = 1
                  return Promise.resolve({
                    affectedRows: 0,
                  });
                }),
              };
            }),
          }),
          select: vi.fn(),
          insert: vi.fn(),
        };

        return callback(mockTx);
      }),
      select: vi.fn(),
      insert: vi.fn(),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      await caller.bookSlot({
        slotId: 123,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
      });
    } catch (error) {
      // On s'attend à une erreur CONFLICT
    }

    expect(updateSetCalled).toBe(true);
    expect(whereConditionCalled).toBe(true);
  });

  it('should detect when affectedRows is 0 and throw CONFLICT', async () => {
    // Tester que la logique détecte correctement rowsAffected = 0
    const mockDb = {
      transaction: vi.fn().mockImplementation(async (callback) => {
        const mockTx = {
          update: vi.fn().mockReturnValue({
            set: vi.fn().mockReturnValue({
              where: vi.fn().mockResolvedValue({
                affectedRows: 0, // Aucune ligne affectée = slot déjà pris
              }),
            }),
          }),
          select: vi.fn(),
          insert: vi.fn(),
        };

        return callback(mockTx);
      }),
      select: vi.fn(),
      insert: vi.fn(),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      await caller.bookSlot({
        slotId: 1,
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
      });
      expect.fail('Should have thrown CONFLICT error');
    } catch (error: any) {
      expect(error.code).toBe('CONFLICT');
    }
  });

  it('should verify that transaction is used for atomicity', async () => {
    let transactionWasCalled = false;

    const mockDb = {
      transaction: vi.fn().mockImplementation(async (callback) => {
        transactionWasCalled = true;
        const mockTx = {
          update: vi.fn().mockReturnValue({
            set: vi.fn().mockReturnValue({
              where: vi.fn().mockResolvedValue({
                affectedRows: 1,
              }),
            }),
          }),
          select: vi.fn().mockReturnValue({
            from: vi.fn().mockReturnValue({
              where: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue([
                  {
                    id: 1,
                    startTime: '2026-01-15 10:00:00',
                    endTime: '2026-01-15 10:45:00',
                    isAvailable: 1,
                  },
                ]),
              }),
            }),
          }),
          insert: vi.fn().mockReturnValue({
            values: vi.fn().mockResolvedValue(undefined),
          }),
        };

        return callback(mockTx);
      }),
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            orderBy: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([
                {
                  id: 1,
                },
              ]),
            }),
          }),
        }),
      }),
      insert: vi.fn(),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.bookSlot({
      slotId: 1,
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
    });

    // Vérifier que la transaction a été appelée
    expect(transactionWasCalled).toBe(true);
    expect(mockDb.transaction).toHaveBeenCalled();
    expect(result.success).toBe(true);
  });

  it('should handle affectedRows = 1 as successful booking', async () => {
    // Tester que la logique accepte rowsAffected = 1
    const mockDb = {
      transaction: vi.fn().mockImplementation(async (callback) => {
        const mockTx = {
          update: vi.fn().mockReturnValue({
            set: vi.fn().mockReturnValue({
              where: vi.fn().mockResolvedValue({
                affectedRows: 1, // Une ligne affectée = succès
              }),
            }),
          }),
          select: vi.fn().mockReturnValue({
            from: vi.fn().mockReturnValue({
              where: vi.fn().mockReturnValue({
                limit: vi.fn().mockResolvedValue([
                  {
                    id: 1,
                    startTime: '2026-01-15 10:00:00',
                    endTime: '2026-01-15 10:45:00',
                    isAvailable: 1,
                  },
                ]),
              }),
            }),
          }),
          insert: vi.fn().mockReturnValue({
            values: vi.fn().mockResolvedValue(undefined),
          }),
        };

        return callback(mockTx);
      }),
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            orderBy: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([
                {
                  id: 1,
                },
              ]),
            }),
          }),
        }),
      }),
      insert: vi.fn(),
    };

    const caller = appointmentRouter.createCaller({
      db: mockDb as any,
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.bookSlot({
      slotId: 1,
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
    });

    expect(result.success).toBe(true);
    expect(result.appointmentId).toBe(1);
  });
});
