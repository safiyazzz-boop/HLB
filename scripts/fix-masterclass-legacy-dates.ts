/**
 * One-off migration: fix legacy masterclass dates that were stored as-if the admin local time
 * was UTC (i.e. the timezone offset was ignored).
 *
 * Legacy storage bug (what happened):
 * - The admin entered a `datetime-local` string like "2026-01-25T14:00".
 * - The backend treated that wall time as UTC and stored it directly.
 * - Correct behaviour is: interpret the wall time in the admin's timezone, then store UTC.
 *
 * This script rewrites `masterclasses.date` for records affected by that legacy behaviour.
 * It uses the record's stored `timezone` (or, when it's a legacy label like "UTC-4, ...",
 * the parsed fixed offset) to recover the intended moment.
 *
 * Safety:
 * - Default mode is DRY RUN.
 * - To actually update the DB, set APPLY=1.
 *
 * Usage:
 *   APPLY=0 pnpm tsx scripts/fix-masterclass-legacy-dates.ts
 *   APPLY=1 pnpm tsx scripts/fix-masterclass-legacy-dates.ts
 */

import { getDb, schema } from '../server/db';
import { eq } from 'drizzle-orm';
import { zonedTimeToUtc } from '../shared/timezone';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toDatetimeLocalFromUtcParts(date: Date): string {
  // IMPORTANT: we use the *UTC* parts because the legacy bug stored wall time as UTC.
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const hh = date.getUTCHours();
  const mm = date.getUTCMinutes();
  const ss = date.getUTCSeconds();
  return `${y}-${pad2(m)}-${pad2(d)}T${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;
}

function parseUtcOffsetMinutes(label: string): number | null {
  // Accept: "UTC-4", "UTC -4", "UTC-04", "UTC+2", and longer labels like "UTC-4, heure de Martinique".
  const m = label.match(/UTC\s*([+-])\s*(\d{1,2})(?::(\d{2}))?/i);
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  const hours = Number.parseInt(m[2], 10);
  const minutes = Number.parseInt(m[3] ?? '0', 10);
  return sign * (hours * 60 + minutes);
}

function offsetTimeToUtc(datetimeLocal: string, offsetMinutes: number): Date {
  // datetimeLocal is naive local time in a fixed offset timezone.
  const [datePart, timePartRaw] = datetimeLocal.split('T');
  const [y, m, d] = datePart.split('-').map((x) => Number.parseInt(x, 10));
  const timePart = (timePartRaw ?? '00:00:00').trim();
  const [hh, mm, ss] = timePart.split(':');
  const H = Number.parseInt(hh ?? '0', 10);
  const M = Number.parseInt(mm ?? '0', 10);
  const S = Number.parseInt(ss ?? '0', 10);

  const utcMsAssumingUtc = Date.UTC(y, m - 1, d, H, M, S, 0);
  // If local = UTC + offset => UTC = local - offset
  return new Date(utcMsAssumingUtc - offsetMinutes * 60_000);
}

function computeCorrectUtcDate(storedDate: Date, tzLabel: string | null | undefined): {
  correctedUtc: Date;
  reason: string;
} {
  const naive = toDatetimeLocalFromUtcParts(storedDate);
  const tz = (tzLabel ?? 'UTC').trim();

  const offset = parseUtcOffsetMinutes(tz);
  if (offset !== null) {
    return {
      correctedUtc: offsetTimeToUtc(naive, offset),
      reason: `fixed-offset(${offset}min)`,
    };
  }

  // Try IANA timezone via Intl (requires full ICU/timezone data on the runtime).
  try {
    return {
      correctedUtc: zonedTimeToUtc(naive, tz),
      reason: `iana(${tz})`,
    };
  } catch (e: any) {
    // Fallback: if runtime doesn't know the timezone, fail loudly.
    throw new Error(
      `Impossible d'interpréter le fuseau horaire "${tz}" (Intl support manquant ?). ` +
        `Erreur: ${e?.message ?? String(e)}`
    );
  }
}

async function main() {
  const APPLY = process.env.APPLY === '1';
  const db = await getDb();

  const rows = await db.select().from(schema.masterclasses);
  if (rows.length === 0) {
    console.log('Aucune masterclass trouvée.');
    return;
  }

  console.log(`Masterclasses: ${rows.length}. Mode: ${APPLY ? 'APPLY' : 'DRY RUN'}`);

  let changed = 0;
  for (const mc of rows) {
    const stored = new Date(mc.date);
    const { correctedUtc, reason } = computeCorrectUtcDate(stored, mc.timezone);

    // If the correction doesn't change anything, skip.
    if (correctedUtc.getTime() === stored.getTime()) continue;

    changed++;
    console.log(
      `#${mc.id} | ${mc.title}\n  tz=${mc.timezone} (${reason})\n  stored=${stored.toISOString()}\n  fixed =${correctedUtc.toISOString()}\n`
    );

    if (APPLY) {
      await db
        .update(schema.masterclasses)
        .set({ date: correctedUtc })
        .where(eq(schema.masterclasses.id, mc.id));
    }
  }

  console.log(`${changed} masterclass(es) ${APPLY ? 'mise(s) à jour' : 'à corriger'} (diff != 0).`);
  if (!APPLY) {
    console.log('Relance avec APPLY=1 pour écrire en base.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
