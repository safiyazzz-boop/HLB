/**
 * Service Calendly - Gestion de l'intégration avec l'API Calendly
 * Récupère les créneaux disponibles et synchronise les événements
 */

import { ENV } from "./env";
import axios from "axios";

const CALENDLY_API_BASE = "https://api.calendly.com";

interface CalendlySlot {
  id: string;
  start_time: string; // ISO 8601
  end_time: string; // ISO 8601
  status: "available" | "booked" | "blocked";
}

/**
 * Récupère les créneaux disponibles pour une période donnée
 * @param startDate - Date de début (YYYY-MM-DD)
 * @param endDate - Date de fin (YYYY-MM-DD)
 * @returns Liste des créneaux disponibles
 */
export async function getAvailableSlots(
  startDate: string,
  endDate: string
): Promise<CalendlySlot[]> {
  if (!ENV.calendlyApiKey) {
    console.warn("[Calendly] API key not configured");
    return [];
  }

  try {
    // Récupérer l'URI utilisateur Calendly
    const userUri = await getCalendlyUserUri();
    if (!userUri) {
      console.error("[Calendly] Could not get user URI");
      return [];
    }

    // Récupérer les événements de type rendez-vous
    const eventTypesResponse = await axios.get(
      `${CALENDLY_API_BASE}/event_types`,
      {
        headers: {
          Authorization: `Bearer ${ENV.calendlyApiKey}`,
          "Content-Type": "application/json",
        },
        params: {
          user: userUri,
        },
      }
    );

    const eventTypes = eventTypesResponse.data.collection || [];

    // Filtrer pour trouver le type "Rendez-vous exploratoire"
    const appointmentEventType = eventTypes.find(
      (et: any) =>
        et.name.toLowerCase().includes("rendez") ||
        et.name.toLowerCase().includes("appointment") ||
        et.name.toLowerCase().includes("exploratoire")
    );

    if (!appointmentEventType) {
      console.warn("[Calendly] Appointment event type not found");
      return [];
    }

    // Récupérer les créneaux disponibles
    const availabilityResponse = await axios.get(
      `${CALENDLY_API_BASE}/event_type_available_times`,
      {
        headers: {
          Authorization: `Bearer ${ENV.calendlyApiKey}`,
          "Content-Type": "application/json",
        },
        params: {
          event_type: appointmentEventType.uri,
          ascending_order: true,
          range_start: startDate,
          range_end: endDate,
        },
      }
    );

    const slots = availabilityResponse.data.available_times || [];
    return slots.map((slot: any) => ({
      id: slot.start_time,
      start_time: slot.start_time,
      end_time: slot.end_time,
      status: "available",
    }));
  } catch (error) {
    console.error("[Calendly] Error fetching available slots:", error);
    return [];
  }
}

/**
 * Récupère l'URI utilisateur Calendly
 */
export async function getCalendlyUserUri(): Promise<string | null> {
  if (!ENV.calendlyApiKey) {
    return null;
  }

  try {
    const response = await axios.get(`${CALENDLY_API_BASE}/users/me`, {
      headers: {
        Authorization: `Bearer ${ENV.calendlyApiKey}`,
        "Content-Type": "application/json",
      },
    });

    return response.data.resource?.uri || null;
  } catch (error) {
    console.error("[Calendly] Error getting user URI:", error);
    return null;
  }
}

/**
 * Crée un événement Calendly avec les informations du rendez-vous
 */
export async function createCalendlyEvent(eventData: {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  inviteeEmail: string;
  inviteeName: string;
  teamsLink?: string;
}): Promise<string | null> {
  if (!ENV.calendlyApiKey) {
    console.warn("[Calendly] API key not configured");
    return null;
  }

  try {
    const userUri = await getCalendlyUserUri();
    if (!userUri) {
      console.error("[Calendly] Could not get user URI");
      return null;
    }

    let description = eventData.description;
    if (eventData.teamsLink) {
      description += `\n\nLien Teams: ${eventData.teamsLink}`;
    }

    const payload = {
      event: {
        type: "One-on-One",
        title: eventData.title,
        description,
        start_time: eventData.startTime,
        end_time: eventData.endTime,
        location: eventData.teamsLink
          ? {
              type: "microsoft_teams_conference",
              address: eventData.teamsLink,
            }
          : undefined,
      },
      invitees: [
        {
          email: eventData.inviteeEmail,
          name: eventData.inviteeName,
        },
      ],
    };

    const response = await axios.post(
      `${CALENDLY_API_BASE}/scheduled_events`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${ENV.calendlyApiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.resource?.uri || null;
  } catch (error) {
    console.error("[Calendly] Error creating event:", error);
    return null;
  }
}

/**
 * Met à jour un événement Calendly avec le lien Teams
 */
export async function updateCalendlyEventWithTeamsLink(
  eventUri: string,
  teamsLink: string
): Promise<boolean> {
  if (!ENV.calendlyApiKey) {
    console.warn("[Calendly] API key not configured");
    return false;
  }

  try {
    const payload = {
      event: {
        location: {
          type: "microsoft_teams_conference",
          address: teamsLink,
        },
      },
    };

    await axios.patch(
      `${CALENDLY_API_BASE}${eventUri}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${ENV.calendlyApiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return true;
  } catch (error) {
    console.error("[Calendly] Error updating event:", error);
    return false;
  }
}

/**
 * Annule un événement Calendly
 */
export async function cancelCalendlyEvent(eventUri: string): Promise<boolean> {
  if (!ENV.calendlyApiKey) {
    console.warn("[Calendly] API key not configured");
    return false;
  }

  try {
    await axios.delete(
      `${CALENDLY_API_BASE}${eventUri}`,
      {
        headers: {
          Authorization: `Bearer ${ENV.calendlyApiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return true;
  } catch (error) {
    console.error("[Calendly] Error cancelling event:", error);
    return false;
  }
}
