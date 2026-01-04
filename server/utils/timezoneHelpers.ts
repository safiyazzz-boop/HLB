/**
 * Helpers timezone centralisés
 * 
 * Principes :
 * - Base de données : toujours UTC
 * - Client : affiche son timezone local
 * - Admin : affiche le timezone de son navigateur
 * - Email : utilise le timezone stocké du client
 */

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
 * Formate une Date UTC dans un timezone spécifique
 * @param mysqlUtcString - String au format "YYYY-MM-DD HH:mm:ss" en UTC
 * @param timeZone - Timezone IANA (ex: "America/Martinique", "Europe/Paris")
 * @returns String formatée (ex: "lundi 5 janvier 2026 à 10:00")
 */
export function formatInTimeZone(mysqlUtcString: string, timeZone: string): string {
  const date = parseMysqlUtcToDate(mysqlUtcString);
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone,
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
 * Récupère le timezone du navigateur client
 * À utiliser côté frontend avec Intl.DateTimeFormat
 */
export function getClientTimezone(): string {
  if (typeof window === "undefined") {
    return "UTC"; // Fallback côté serveur
  }
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Timezone métier par défaut (pour les emails, etc.)
 */
export const BUSINESS_TZ = "America/Martinique";

/**
 * Formate une Date UTC en heure Martinique (timezone métier)
 * Utilisé pour les emails et affichages métier
 * @param mysqlUtcString - String au format "YYYY-MM-DD HH:mm:ss" en UTC
 * @returns String formatée en Martinique
 */
export function formatInMartinique(mysqlUtcString: string): string {
  return formatInTimeZone(mysqlUtcString, BUSINESS_TZ);
}
