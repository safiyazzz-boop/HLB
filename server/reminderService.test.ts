import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { scheduleReminder, cancelReminder, getScheduledReminders, clearAllReminders } from "./reminderService";
import sgMail from "@sendgrid/mail";

// Mock SendGrid
vi.mock("@sendgrid/mail", () => ({
  default: {
    setApiKey: vi.fn(),
    send: vi.fn().mockResolvedValue([{ id: "test-email-id" }]),
  },
}));

describe("Reminder Service", () => {
  beforeEach(() => {
    clearAllReminders();
    vi.clearAllMocks();
  });

  afterEach(() => {
    clearAllReminders();
  });

  it("should schedule a reminder for a future event", () => {
    const futureDate = new Date();
    futureDate.setHours(futureDate.getHours() + 25); // 25 hours from now

    const task = {
      type: "masterclass" as const,
      email: "test@example.com",
      firstName: "John",
      eventTitle: "Masterclass Test",
      eventDate: futureDate.toISOString().split("T")[0],
      eventTime: futureDate.toTimeString().slice(0, 5),
      eventLink: "https://zoom.us/test",
      scheduledFor: new Date(futureDate.getTime() - 24 * 60 * 60 * 1000),
    };

    scheduleReminder(task);
    const scheduled = getScheduledReminders();

    expect(scheduled.length).toBe(1);
    expect(scheduled[0]).toContain("masterclass");
  });

  it("should cancel a scheduled reminder", () => {
    const futureDate = new Date();
    futureDate.setHours(futureDate.getHours() + 25);

    const task = {
      type: "appointment" as const,
      email: "test@example.com",
      firstName: "Jane",
      eventTitle: "Appointment Test",
      eventDate: futureDate.toISOString().split("T")[0],
      eventTime: futureDate.toTimeString().slice(0, 5),
      eventLink: "https://teams.microsoft.com/test",
      scheduledFor: new Date(futureDate.getTime() - 24 * 60 * 60 * 1000),
    };

    scheduleReminder(task);
    expect(getScheduledReminders().length).toBe(1);

    const taskId = getScheduledReminders()[0];
    cancelReminder(taskId);

    expect(getScheduledReminders().length).toBe(0);
  });

  it("should clear all reminders", () => {
    const futureDate = new Date();
    futureDate.setHours(futureDate.getHours() + 25);

    for (let i = 0; i < 3; i++) {
      const task = {
        type: "masterclass" as const,
        email: `test${i}@example.com`,
        firstName: `User${i}`,
        eventTitle: `Masterclass ${i}`,
        eventDate: futureDate.toISOString().split("T")[0],
        eventTime: futureDate.toTimeString().slice(0, 5),
        eventLink: "https://zoom.us/test",
        scheduledFor: new Date(futureDate.getTime() - 24 * 60 * 60 * 1000),
      };

      scheduleReminder(task);
    }

    expect(getScheduledReminders().length).toBe(3);

    clearAllReminders();
    expect(getScheduledReminders().length).toBe(0);
  });

  it("should handle past reminder times gracefully", async () => {
    const pastDate = new Date();
    pastDate.setHours(pastDate.getHours() - 1); // 1 hour ago

    const task = {
      type: "masterclass" as const,
      email: "test@example.com",
      firstName: "John",
      eventTitle: "Masterclass Test",
      eventDate: pastDate.toISOString().split("T")[0],
      eventTime: pastDate.toTimeString().slice(0, 5),
      eventLink: "https://zoom.us/test",
      scheduledFor: pastDate,
    };

    // Should not throw error
    expect(() => scheduleReminder(task)).not.toThrow();
  });

  it("should send reminder email immediately for past times", async () => {
    const pastDate = new Date();
    pastDate.setHours(pastDate.getHours() - 1);

    const task = {
      type: "masterclass" as const,
      email: "test@example.com",
      firstName: "John",
      eventTitle: "Masterclass Test",
      eventDate: pastDate.toISOString().split("T")[0],
      eventTime: pastDate.toTimeString().slice(0, 5),
      eventLink: "https://zoom.us/test",
      scheduledFor: pastDate,
    };

    scheduleReminder(task);

    // Wait for async email to be sent
    await new Promise(resolve => setTimeout(resolve, 100));

    // Email should have been sent
    expect(sgMail.send).toHaveBeenCalled();
  });
});
