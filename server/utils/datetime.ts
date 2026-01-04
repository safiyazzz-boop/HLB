/**
 * Helpers timezone centralisés
 * Base de données : toujours UTC
 * Client : affiche son timezone local
 * Admin : affiche le timezone de son navigateur
 */

export function parseMysqlUtcToDate(mysqlUtc: string) {
  return new Date(mysqlUtc.replace(" ", "T") + "Z");
}

export function formatInTimeZone(mysqlUtc: string, timeZone: string) {
  const d = parseMysqlUtcToDate(mysqlUtc);
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}


export function toMysqlDateTimeUTC(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getUTCFullYear()}-` +
    `${pad(d.getUTCMonth() + 1)}-` +
    `${pad(d.getUTCDate())} ` +
    `${pad(d.getUTCHours())}:` +
    `${pad(d.getUTCMinutes())}:` +
    `${pad(d.getUTCSeconds())}`
  );
}
