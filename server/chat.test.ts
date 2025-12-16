import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("Chat Router", () => {
  const mockContext = {
    user: null,
    req: {} as any,
    res: {} as any,
  };

  const caller = appRouter.createCaller(mockContext);

  it("should send a chat message and receive a reply", async () => {
    const response = await caller.chat.sendMessage({
      message: "Quelle est la meilleure structure juridique pour un entrepreneur?",
      conversationHistory: [],
    });

    expect(response).toBeDefined();
    expect(response.reply).toBeDefined();
    expect(typeof response.reply).toBe("string");
    expect(response.reply.length).toBeGreaterThan(0);
  });

  it("should handle conversation history", async () => {
    const conversationHistory = [
      {
        role: "user" as const,
        content: "Qu'est-ce qu'une SASU?",
      },
      {
        role: "assistant" as const,
        content: "Une SASU est une Société par Actions Simplifiée Unipersonnelle.",
      },
    ];

    const response = await caller.chat.sendMessage({
      message: "Quels sont les avantages?",
      conversationHistory,
    });

    expect(response).toBeDefined();
    expect(response.reply).toBeDefined();
    expect(typeof response.reply).toBe("string");
  });

  it("should reject empty messages", async () => {
    try {
      await caller.chat.sendMessage({
        message: "",
        conversationHistory: [],
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Too small");
    }
  });
});
