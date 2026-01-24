// Timezone helpers used on both client (browser) and server (node).
//
// Requirements:
// - `datetime-local` provides a *naive* local date/time string (no timezone).
// - We store the event moment as a UTC `Date` in DB, plus the creator timezone for reference.
// - To store correctly, we must interpret the naive string in the creator's IANA timezone.

export type DateParts = {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  second: number; // 0-59
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Get wall-clock parts for a given UTC instant rendered in a target IANA timezone.
 */
export function getZonedParts(date: Date, timeZone: string): DateParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes, fallback: string) =>
    parts.find((p) => p.type === type)?.value ?? fallback;

  return {
    year: Number.parseInt(get('year', '1970'), 10),
    month: Number.parseInt(get('month', '01'), 10),
    day: Number.parseInt(get('day', '01'), 10),
    hour: Number.parseInt(get('hour', '00'), 10),
    minute: Number.parseInt(get('minute', '00'), 10),
    second: Number.parseInt(get('second', '00'), 10),
  };
}

/**
 * Parse a `datetime-local` string (YYYY-MM-DDTHH:mm or YYYY-MM-DDTHH:mm:ss) into parts.
 */
export function parseDatetimeLocal(value: string): DateParts {
  // Expected examples: "2026-01-25T14:00" or "2026-01-25T14:00:00"
  const [datePart, timePartRaw] = value.split('T');
  const [y, m, d] = datePart.split('-').map((x) => Number.parseInt(x, 10));
  const timePart = (timePartRaw ?? '00:00').trim();
  const [hh, mm, ss] = timePart.split(':');
  return {
    year: y,
    month: m,
    day: d,
    hour: Number.parseInt(hh ?? '0', 10),
    minute: Number.parseInt(mm ?? '0', 10),
    second: Number.parseInt(ss ?? '0', 10),
  };
}

/**
 * Convert a naive local datetime string to a UTC `Date`, interpreting the local time in `timeZone`.
 *
 * This uses a small fixed-point iteration to handle DST/offsets correctly.
 */
export function zonedTimeToUtc(datetimeLocal: string, timeZone: string): Date {
  const desired = parseDatetimeLocal(datetimeLocal);
  const desiredAsUTC = Date.UTC(
    desired.year,
    desired.month - 1,
    desired.day,
    desired.hour,
    desired.minute,
    desired.second,
    0
  );

  // Initial guess: treat the desired wall-time as if it were UTC.
  let guess = new Date(desiredAsUTC);

  // Iterate to find a UTC instant that formats to the desired wall-time in the target timezone.
  for (let i = 0; i < 3; i++) {
    const zoned = getZonedParts(guess, timeZone);
    const guessWallAsUTC = Date.UTC(
      zoned.year,
      zoned.month - 1,
      zoned.day,
      zoned.hour,
      zoned.minute,
      zoned.second,
      0
    );

    const diffMs = desiredAsUTC - guessWallAsUTC;
    if (diffMs === 0) break;
    guess = new Date(guess.getTime() + diffMs);
  }

  return guess;
}

/**
 * Format a UTC `Date` into a value suitable for a `datetime-local` input in the given timezone.
 */
export function formatForDatetimeLocal(date: Date, timeZone: string): string {
  const p = getZonedParts(date, timeZone);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}T${pad2(p.hour)}:${pad2(p.minute)}`;
}

/**
 * Convert a Martinique local datetime string to UTC ISO string.
 * Martinique is UTC-4 year-round (no DST).
 * 
 * @param startLocal - datetime-local string (YYYY-MM-DDTHH:mm)
 * @returns ISO 8601 UTC string (YYYY-MM-DDTHH:mm:ss.sssZ)
 */
export function martiniqueLocalToUtcIso(startLocal: string): string {
  const ENTRY_TZ = 'America/Martinique';
  const utcDate = zonedTimeToUtc(startLocal, ENTRY_TZ);
  return utcDate.toISOString();
}
