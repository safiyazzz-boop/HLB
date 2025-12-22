/**
 * Calendly API Helper
 * Provides methods to interact with Calendly API
 */

export async function getCalendlyUserUri(): Promise<string> {
  const apiKey = process.env.CALENDLY_API_KEY;
  if (!apiKey) {
    throw new Error("CALENDLY_API_KEY not configured");
  }

  const response = await fetch("https://api.calendly.com/users/me", {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get Calendly user: ${response.statusText}`);
  }

  const data = await response.json();
  return data.resource.uri;
}

export async function getCalendlyEventTypes(userUri: string): Promise<any[]> {
  const apiKey = process.env.CALENDLY_API_KEY;
  if (!apiKey) {
    throw new Error("CALENDLY_API_KEY not configured");
  }

  const response = await fetch(`https://api.calendly.com/event_types?user=${encodeURIComponent(userUri)}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get event types: ${response.statusText}`);
  }

  const data = await response.json();
  return data.collection;
}

export async function updateCalendlyEvent(
  eventUri: string,
  teamsLink: string
): Promise<void> {
  const apiKey = process.env.CALENDLY_API_KEY;
  if (!apiKey) {
    throw new Error("CALENDLY_API_KEY not configured");
  }

  // Get the event details first to preserve existing data
  const getResponse = await fetch(eventUri, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  if (!getResponse.ok) {
    throw new Error(`Failed to get event details: ${getResponse.statusText}`);
  }

  const eventData = await getResponse.json();
  const event = eventData.resource;

  // Update the event with Teams link in the description
  const updatedDescription = `${event.description || ""}\n\n📞 Lien Teams: ${teamsLink}`.trim();

  const updateResponse = await fetch(eventUri, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      description: updatedDescription,
    }),
  });

  if (!updateResponse.ok) {
    throw new Error(`Failed to update event: ${updateResponse.statusText}`);
  }
}

export async function cancelCalendlyEvent(
  eventUri: string
): Promise<void> {
  const apiKey = process.env.CALENDLY_API_KEY;
  if (!apiKey) {
    throw new Error("CALENDLY_API_KEY not configured");
  }

  const cancelResponse = await fetch(`${eventUri}/cancellation`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      reason: "Payment failed or cancelled by user",
    }),
  });

  if (!cancelResponse.ok) {
    throw new Error(`Failed to cancel event: ${cancelResponse.statusText}`);
  }
}

export async function findCalendlyEventByEmail(
  userUri: string,
  email: string,
  appointmentDate: string
): Promise<string | null> {
  const apiKey = process.env.CALENDLY_API_KEY;
  if (!apiKey) {
    throw new Error("CALENDLY_API_KEY not configured");
  }

  // Get scheduled events for the user
  const response = await fetch(
    `https://api.calendly.com/scheduled_events?user=${encodeURIComponent(userUri)}&status=active`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get scheduled events: ${response.statusText}`);
  }

  const data = await response.json();
  const events = data.collection;

  // Find event matching email and date
  for (const event of events) {
    const eventDate = new Date(event.start_time).toISOString().split("T")[0];
    if (eventDate === appointmentDate) {
      // Check invitees for matching email
      const inviteesResponse = await fetch(`${event.uri}/invitees`, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (inviteesResponse.ok) {
        const inviteesData = await inviteesResponse.json();
        const hasEmail = inviteesData.collection.some(
          (invitee: any) => invitee.email === email
        );
        if (hasEmail) {
          return event.uri;
        }
      }
    }
  }

  return null;
}
