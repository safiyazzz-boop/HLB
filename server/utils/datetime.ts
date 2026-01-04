/**
 * DEPRECATED: Utiliser timezoneHelpers.ts à la place
 * Ce fichier est conservé pour compatibilité rétroactive
 */

export {
  BUSINESS_TZ,
  parseMysqlUtcToDate,
  formatInTimeZone,
  getClientTimezone,
  formatInMartinique,
} from './timezoneHelpers';

/**
 * DEPRECATED: Utiliser formatInMartinique à la place
 */
export function formatMysqlUtcStringInMartinique(mysqlUtcString: string): string {
  const { parseMysqlUtcToDate, formatInMartinique } = require('./timezoneHelpers');
  const date = parseMysqlUtcToDate(mysqlUtcString);
  return formatInMartinique(date);
}
