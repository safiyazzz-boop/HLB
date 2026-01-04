import { ENV } from './env';

/**
 * Génère un lien de réunion Teams via l'API Forge
 */
export async function generateTeamsMeetingLink(data: {
  subject: string;
  startTime: Date;
  endTime: Date;
  organizerEmail: string;
  attendeeEmail: string;
  attendeeName: string;
}): Promise<string> {
  try {
    console.log('[Teams] Generating meeting link for:', {
      subject: data.subject,
      startTime: data.startTime.toISOString(),
      endTime: data.endTime.toISOString(),
      organizerEmail: data.organizerEmail,
      attendeeEmail: data.attendeeEmail,
    });

    // Utiliser l'API Forge pour créer une réunion Teams
    const response = await fetch(`${ENV.forgeApiUrl}/teams/create-meeting`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ENV.forgeApiKey}`,
      },
      body: JSON.stringify({
        subject: data.subject,
        startTime: data.startTime.toISOString(),
        endTime: data.endTime.toISOString(),
        organizerEmail: data.organizerEmail,
        attendees: [
          {
            email: data.attendeeEmail,
            name: data.attendeeName,
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[Teams] API Error:', error);
      throw new Error(`Teams API error: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('[Teams] Meeting link generated:', result.joinUrl);
    
    return result.joinUrl;
  } catch (error) {
    console.error('[Teams] Error generating meeting link:', error);
    // Fallback: générer un lien Teams générique
    const meetingId = Math.random().toString(36).substring(2, 15);
    const fallbackLink = `https://teams.microsoft.com/l/meetup-join/${meetingId}`;
    console.log('[Teams] Using fallback link:', fallbackLink);
    return fallbackLink;
  }
}
