import { describe, it, expect } from "vitest";

describe("Calendly API", () => {
  it("should validate Calendly API key", async () => {
    const apiKey = process.env.CALENDLY_API_KEY;
    
    if (!apiKey) {
      throw new Error("CALENDLY_API_KEY not configured");
    }

    // Test the API key by making a simple request to Calendly
    const response = await fetch("https://api.calendly.com/users/me", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty("resource");
    expect(data.resource).toHaveProperty("uri");
  });
});
