import { describe, it, expect } from 'vitest';
import {
  parseMysqlUtcToDate,
  formatInTimeZone,
  formatInMartinique,
  BUSINESS_TZ,
} from './timezoneHelpers';

describe('Timezone Helpers', () => {
  describe('parseMysqlUtcToDate', () => {
    it('should parse MySQL UTC string correctly', () => {
      const mysqlUtc = '2026-01-05 13:00:00'; // 13:00 UTC = 09:00 Martinique
      const date = parseMysqlUtcToDate(mysqlUtc);
      
      expect(date).toBeInstanceOf(Date);
      expect(date.getUTCHours()).toBe(13);
      expect(date.getUTCMinutes()).toBe(0);
    });

    it('should handle different times correctly', () => {
      const mysqlUtc = '2026-01-05 04:00:00'; // 04:00 UTC = 00:00 Martinique
      const date = parseMysqlUtcToDate(mysqlUtc);
      
      expect(date.getUTCHours()).toBe(4);
    });
  });

  describe('formatInTimeZone', () => {
    it('should format UTC time in Martinique timezone', () => {
      const mysqlUtc = '2026-01-05 13:00:00'; // 13:00 UTC = 09:00 Martinique
      const formatted = formatInTimeZone(mysqlUtc, 'America/Martinique');
      
      // Should contain the date and time in Martinique
      expect(formatted).toContain('2026');
      expect(formatted).toContain('09:00');
      expect(formatted).toContain('janvier');
    });

    it('should format UTC time in Paris timezone', () => {
      const mysqlUtc = '2026-01-05 13:00:00'; // 13:00 UTC = 14:00 Paris (hiver)
      const formatted = formatInTimeZone(mysqlUtc, 'Europe/Paris');
      
      // Should contain the date and time in Paris
      expect(formatted).toContain('2026');
      expect(formatted).toContain('14:00');
      expect(formatted).toContain('janvier');
    });

    it('should format UTC time in Canada timezone', () => {
      const mysqlUtc = '2026-01-05 13:00:00'; // 13:00 UTC = 08:00 Canada/Eastern
      const formatted = formatInTimeZone(mysqlUtc, 'America/Toronto');
      
      // Should contain the date and time in Toronto
      expect(formatted).toContain('2026');
      expect(formatted).toContain('08:00');
      expect(formatted).toContain('janvier');
    });

    it('should return French formatted date', () => {
      const mysqlUtc = '2026-01-05 13:00:00';
      const formatted = formatInTimeZone(mysqlUtc, 'America/Martinique');
      
      // Should be in French
      expect(formatted).toMatch(/lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/);
      expect(formatted).toMatch(/janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre/);
    });
  });

  describe('formatInMartinique', () => {
    it('should format UTC time in business timezone (Martinique)', () => {
      const mysqlUtc = '2026-01-05 13:00:00'; // 13:00 UTC = 09:00 Martinique
      const formatted = formatInMartinique(mysqlUtc);
      
      expect(formatted).toContain('09:00');
      expect(formatted).toContain('janvier');
    });

    it('should use BUSINESS_TZ constant', () => {
      expect(BUSINESS_TZ).toBe('America/Martinique');
    });
  });

  describe('Scenario: Client in France books appointment', () => {
    it('should show same time to client and in email', () => {
      // Slot at 13:00 UTC = 09:00 Martinique = 14:00 Paris
      const slotUtc = '2026-01-05 13:00:00';
      const clientTz = 'Europe/Paris';
      
      // What client sees
      const clientDisplay = formatInTimeZone(slotUtc, clientTz);
      expect(clientDisplay).toContain('14:00');
      
      // What email shows (same timezone as client)
      const emailDisplay = formatInTimeZone(slotUtc, clientTz);
      expect(emailDisplay).toBe(clientDisplay);
    });
  });

  describe('Scenario: Admin in Martinique views appointment', () => {
    it('should show Martinique time to admin', () => {
      // Slot at 13:00 UTC = 09:00 Martinique
      const slotUtc = '2026-01-05 13:00:00';
      const adminTz = 'America/Martinique';
      
      // What admin sees
      const adminDisplay = formatInTimeZone(slotUtc, adminTz);
      expect(adminDisplay).toContain('09:00');
    });
  });

  describe('Scenario: Different timezones for same appointment', () => {
    it('should show different times for same UTC slot', () => {
      const slotUtc = '2026-01-05 13:00:00';
      
      const martinique = formatInTimeZone(slotUtc, 'America/Martinique');
      const paris = formatInTimeZone(slotUtc, 'Europe/Paris');
      const toronto = formatInTimeZone(slotUtc, 'America/Toronto');
      
      // All should be different
      expect(martinique).toContain('09:00');
      expect(paris).toContain('14:00');
      expect(toronto).toContain('08:00');
      
      // But all should reference the same date
      expect(martinique).toContain('2026');
      expect(paris).toContain('2026');
      expect(toronto).toContain('2026');
    });
  });
});
