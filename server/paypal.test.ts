import { describe, it, expect } from "vitest";
import { ENV } from "./_core/env";

describe("PayPal Configuration", () => {
  it("should have PayPal Client ID configured", () => {
    expect(ENV.paypalClientId).toBeDefined();
    expect(ENV.paypalClientId).not.toBe("");
    expect(ENV.paypalClientId.length).toBeGreaterThan(0);
  });

  it("should have PayPal Secret Key configured", () => {
    expect(ENV.paypalSecretKey).toBeDefined();
    expect(ENV.paypalSecretKey).not.toBe("");
    expect(ENV.paypalSecretKey.length).toBeGreaterThan(0);
  });

  it("should have correct PayPal API base URL", () => {
    expect(ENV.paypalApiBase).toBeDefined();
    expect(ENV.paypalApiBase).toMatch(/https:\/\/api/);
    expect(ENV.paypalApiBase).toMatch(/paypal\.com/);
  });

  it("should have correct PayPal mode", () => {
    expect(ENV.paypalMode).toBeDefined();
    expect(["sandbox", "live"]).toContain(ENV.paypalMode);
  });

  it("should validate PayPal Client ID format", () => {
    // PayPal Client IDs start with A or E and are alphanumeric
    expect(ENV.paypalClientId).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("should validate PayPal Secret Key format", () => {
    // PayPal Secret Keys start with E and are alphanumeric
    expect(ENV.paypalSecretKey).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("should use sandbox mode in development", () => {
    if (process.env.NODE_ENV !== "production") {
      expect(ENV.paypalMode).toBe("sandbox");
      expect(ENV.paypalApiBase).toContain("sandbox");
    }
  });
});
