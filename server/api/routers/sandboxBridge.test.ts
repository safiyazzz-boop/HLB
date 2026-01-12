import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import express from "express";

// Mock ENV
vi.mock("../../_core/env", () => ({
  ENV: {
    sandboxApiKey: "test-sandbox-api-key-123",
  },
}));

// Import after mock
import sandboxBridgeRouter from "./sandboxBridge";

describe("sandboxBridge", () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    app.use("/api", sandboxBridgeRouter);
  });

  describe("GET /api/sandbox/bridge", () => {
    it("should return 401 without authorization header", async () => {
      const response = await request(app).get("/api/sandbox/bridge");
      
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "Unauthorized" });
    });

    it("should return 401 with invalid token", async () => {
      const response = await request(app)
        .get("/api/sandbox/bridge")
        .set("Authorization", "Bearer invalid-token");
      
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "Unauthorized" });
    });

    it("should return 401 with malformed authorization header", async () => {
      const response = await request(app)
        .get("/api/sandbox/bridge")
        .set("Authorization", "test-sandbox-api-key-123");
      
      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "Unauthorized" });
    });

    it("should return success with valid token", async () => {
      const response = await request(app)
        .get("/api/sandbox/bridge")
        .set("Authorization", "Bearer test-sandbox-api-key-123");
      
      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        scope: "sandbox-bridge",
        message: "Bridge OK",
      });
    });
  });
});
