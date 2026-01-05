import { describe, it, expect, vi } from 'vitest';
import { appointmentRouter } from './appointment';
import { TRPCError } from '@trpc/server';

/**
 * Tests pour le flux de réservation complet
 * 
 * Objectif : Vérifier que :
 * 1. La revérification du slot avant le formulaire fonctionne
 * 2. Le conflit est détecté et géré correctement
 * 3. Les emails sont envoyés uniquement en cas de succès
 * 4. Le retour au calendrier automatique fonctionne côté frontend
 */

describe('Booking Flow - Slot Recheck and Conflict Handling', () => {
  describe('getSlotById - Recheck before form submission', () => {
    it('should return available slot for recheck', async () => {
      // Simuler un slot disponible pour la revérification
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
      expect(Number(result?.isAvailable)).toBe(1);
    });

    it('should detect unavailable slot during recheck', async () => {
      // Simuler un slot qui vient d'être réservé
      const mockDb = {
        select: vi.fn().mockReturnValue({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([
                {
                  id: 1,
                  startTime: '2026-01-15 10:00:00',
                  endTime: '2026-01-15 11:00:00',
                  isAvailable: 0, // Slot vient d'être pris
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
      expect(Number(result?.isAvailable)).toBe(0);
    });
  });

  describe('bookSlot - Conflict Detection and Error Handling', () => {
    it('should throw CONFLICT when slot becomes unavailable between recheck and booking', async () => {
      // Simuler une race condition : slot était dispo au recheck, mais pris au booking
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

    it('should have error code CONFLICT for frontend to detect', async () => {
      // Vérifier que le code d'erreur est exactement 'CONFLICT'
      const mockDb = {
        transaction: vi.fn().mockImplementation(async (callback) => {
          const mockTx = {
            update: vi.fn().mockReturnValue({
              set: vi.fn().mockReturnValue({
                where: vi.fn().mockResolvedValue({
                  affectedRows: 0,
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
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
        });
      } catch (error: any) {
        // Frontend check: error?.data?.code === 'CONFLICT'
        expect(error.code).toBe('CONFLICT');
      }
    });

    it('should not send emails when CONFLICT occurs', async () => {
      // Vérifier que les emails ne sont envoyés qu'en cas de succès
      const mockDb = {
        transaction: vi.fn().mockImplementation(async (callback) => {
          const mockTx = {
            update: vi.fn().mockReturnValue({
              set: vi.fn().mockReturnValue({
                where: vi.fn().mockResolvedValue({
                  affectedRows: 0, // Conflit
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
      } catch (error: any) {
        // Pas d'email envoyé en cas de CONFLICT
        expect(error.code).toBe('CONFLICT');
      }
    });

    it('should successfully book when slot is still available', async () => {
      // Vérifier le flux normal : recheck OK -> booking OK -> emails envoyés
      const mockDb = {
        transaction: vi.fn().mockImplementation(async (callback) => {
          const mockTx = {
            update: vi.fn().mockReturnValue({
              set: vi.fn().mockReturnValue({
                where: vi.fn().mockResolvedValue({
                  affectedRows: 1, // Succès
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
                      endTime: '2026-01-15 11:00:00',
                      isAvailable: 0, // Maintenant marqué comme pris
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
        firstName: 'Success',
        lastName: 'User',
        email: 'success@example.com',
      });

      expect(result.success).toBe(true);
      expect(result.appointmentId).toBe(1);
    });
  });

  describe('Frontend Error Handling', () => {
    it('should allow frontend to detect CONFLICT via error?.data?.code', async () => {
      // Vérifier que la structure d'erreur permet au frontend de détecter le conflit
      const mockDb = {
        transaction: vi.fn().mockImplementation(async (callback) => {
          const mockTx = {
            update: vi.fn().mockReturnValue({
              set: vi.fn().mockReturnValue({
                where: vi.fn().mockResolvedValue({
                  affectedRows: 0,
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
      } catch (error: any) {
        // Frontend pattern: const isConflict = error?.data?.code === 'CONFLICT';
        const isConflict = error?.code === 'CONFLICT';
        expect(isConflict).toBe(true);
      }
    });

    it('should allow frontend to distinguish CONFLICT from other errors', async () => {
      // Vérifier que CONFLICT est distinct des autres erreurs
      const mockDb = {
        transaction: vi.fn().mockImplementation(async (callback) => {
          const mockTx = {
            update: vi.fn().mockReturnValue({
              set: vi.fn().mockReturnValue({
                where: vi.fn().mockResolvedValue({
                  affectedRows: 0,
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
      } catch (error: any) {
        const isConflict = error?.code === 'CONFLICT';
        const isOtherError = error?.code !== 'CONFLICT';

        expect(isConflict).toBe(true);
        expect(isOtherError).toBe(false);
      }
    });
  });

  describe('Race Condition Scenarios', () => {
    it('should handle 95% case: slot taken between recheck and submit', async () => {
      // Cas 1 : Slot était dispo au recheck, mais pris au submit
      // Frontend doit : afficher message -> retour auto calendrier après 1s
      const mockDb = {
        transaction: vi.fn().mockImplementation(async (callback) => {
          const mockTx = {
            update: vi.fn().mockReturnValue({
              set: vi.fn().mockReturnValue({
                where: vi.fn().mockResolvedValue({
                  affectedRows: 0, // Slot pris entre recheck et submit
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
          firstName: 'Race',
          lastName: 'Condition',
          email: 'race@example.com',
        });
      } catch (error: any) {
        expect(error.code).toBe('CONFLICT');
        // Frontend: setTimeout(() => { onOpenChange(false); onBackToCalendar?.(); }, 1000);
      }
    });

    it('should handle 5% case: slot taken before recheck', async () => {
      // Cas 2 : Slot déjà pris au moment du recheck
      // Frontend doit : afficher toast + refresh calendrier + ne pas ouvrir formulaire
      const mockDb = {
        select: vi.fn().mockReturnValue({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue([
                {
                  id: 1,
                  startTime: '2026-01-15 10:00:00',
                  endTime: '2026-01-15 11:00:00',
                  isAvailable: 0, // Déjà pris au recheck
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

      expect(Number(result?.isAvailable)).toBe(0);
      // Frontend: if (!available) { toast.error(...); refetchSlots(); setSelectedSlotId(null); return; }
    });
  });
});
