/**
 * Utilitaires de gestion des dates et fuseaux horaires
 * Source de vérité : tous les timestamps sont stockés en UTC dans la DB
 * Fuseau horaire métier : America/Martinique (UTC-4)
 */

export const BUSINESS_TZ = "America/Martinique";

/**
 * Convertit une string MySQL UTC (format "YYYY-MM-DD HH:mm:ss") en objet Date
 * @param mysqlUtcString - String au format "YYYY-MM-DD HH:mm:ss" en UTC
 * @returns Date object
 */
export function parseMysqlUtcToDate(mysqlUtcString: string): Date {
  // Remplace l'espace par T et ajoute Z pour indiquer UTC
  const isoString = mysqlUtcString.replace(" ", "T") + "Z";
  return new Date(isoString);
}

/**
 * Formate une Date en heure Martinique avec format français
 * @param date - Date object (peut être en UTC ou local)
 * @returns String formatée en Martinique (ex: "lundi 5 janvier 2026 à 10:00")
 */
export function formatInMartinique(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: BUSINESS_TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/**
 * Fonction complète : prend une string MySQL UTC et retourne le formatage Martinique
 * C'est la fonction à utiliser dans les emails et affichages
 * @param mysqlUtcString - String au format "YYYY-MM-DD HH:mm:ss" en UTC
 * @returns String formatée en Martinique
 */
export function formatMysqlUtcStringInMartinique(mysqlUtcString: string): string {
  const date = parseMysqlUtcToDate(mysqlUtcString);
  return formatInMartinique(date);
}
