import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("masterclass.register", () => {
  it("registers a user for a masterclass with valid input", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      firstName: "Jean",
      lastName: "Dupont",
      email: "jean@example.com",
      phone: "+33612345678",
      masterclassTitle: "Optimisation Fiscale pour Entrepreneurs",
      masterclassDate: "2025-01-15",
      companyName: "Tech Solutions",
      companyType: "SARL",
      message: "Très intéressé par cette masterclass",
    };

    const result = await caller.masterclass.register(input);

    expect(result).toEqual({ success: true });
  });

  it("rejects registration with missing required fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      firstName: "Jean",
      lastName: "Dupont",
      email: "jean@example.com",
      phone: "",
      masterclassTitle: "Optimisation Fiscale pour Entrepreneurs",
      masterclassDate: "2025-01-15",
    };

    try {
      await caller.masterclass.register(input as any);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });

  it("rejects registration with invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      firstName: "Jean",
      lastName: "Dupont",
      email: "invalid-email",
      phone: "+33612345678",
      masterclassTitle: "Optimisation Fiscale pour Entrepreneurs",
      masterclassDate: "2025-01-15",
    };

    try {
      await caller.masterclass.register(input as any);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });
});

describe("appointment.book", () => {
  it("books an appointment with valid input", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      firstName: "Marie",
      lastName: "Martin",
      email: "marie@example.com",
      phone: "+33612345678",
      companyName: "Startup Innovante",
      companyType: "EURL",
      preferredDate: "2025-01-20",
      preferredTime: "14:00",
      subject: "Optimisation fiscale",
      message: "Je souhaite discuter de mon optimisation fiscale",
    };

    const result = await caller.appointment.book(input);

    expect(result).toEqual({ success: true });
  });

  it("rejects appointment with missing required fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      firstName: "Marie",
      lastName: "Martin",
      email: "marie@example.com",
      phone: "",
      subject: "Optimisation fiscale",
    };

    try {
      await caller.appointment.book(input as any);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });

  it("rejects appointment with invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      firstName: "Marie",
      lastName: "Martin",
      email: "invalid-email",
      phone: "+33612345678",
      subject: "Optimisation fiscale",
    };

    try {
      await caller.appointment.book(input as any);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });
});
