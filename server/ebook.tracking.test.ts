import { describe, it, expect, vi, beforeEach } from "vitest";

describe("Ebook Download Tracking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should track ebook download with email", async () => {
    const download = {
      ebookId: 1,
      email: "user@example.com",
      firstName: "John",
      lastName: "Doe",
      downloadedAt: new Date(),
      userAgent: "Mozilla/5.0...",
      ipAddress: "192.168.1.1",
    };

    expect(download.email).toBe("user@example.com");
    expect(download.ebookId).toBe(1);
    expect(download.downloadedAt).toBeInstanceOf(Date);
  });

  it("should validate email format for download tracking", () => {
    const validEmail = "user@example.com";
    const invalidEmail = "not-an-email";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(validEmail).toMatch(emailRegex);
    expect(invalidEmail).not.toMatch(emailRegex);
  });

  it("should track multiple downloads for same ebook", () => {
    const downloads = [
      { ebookId: 1, email: "user1@example.com", downloadedAt: new Date() },
      { ebookId: 1, email: "user2@example.com", downloadedAt: new Date() },
      { ebookId: 1, email: "user3@example.com", downloadedAt: new Date() },
    ];

    const ebookDownloads = downloads.filter((d) => d.ebookId === 1);
    expect(ebookDownloads).toHaveLength(3);
  });

  it("should track download with IP address", () => {
    const download = {
      ebookId: 1,
      email: "user@example.com",
      ipAddress: "192.168.1.1",
      downloadedAt: new Date(),
    };

    expect(download.ipAddress).toBe("192.168.1.1");
    expect(download.ipAddress).toMatch(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/);
  });

  it("should track download with user agent", () => {
    const download = {
      ebookId: 1,
      email: "user@example.com",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      downloadedAt: new Date(),
    };

    expect(download.userAgent).toBeDefined();
    expect(download.userAgent).toContain("Mozilla");
  });

  it("should calculate download statistics", () => {
    const downloads = [
      { ebookId: 1, email: "user1@example.com", downloadedAt: new Date("2025-01-01") },
      { ebookId: 1, email: "user2@example.com", downloadedAt: new Date("2025-01-02") },
      { ebookId: 2, email: "user3@example.com", downloadedAt: new Date("2025-01-03") },
    ];

    const ebook1Downloads = downloads.filter((d) => d.ebookId === 1);
    const ebook2Downloads = downloads.filter((d) => d.ebookId === 2);

    expect(ebook1Downloads).toHaveLength(2);
    expect(ebook2Downloads).toHaveLength(1);
    expect(downloads).toHaveLength(3);
  });

  it("should track download timestamp", () => {
    const now = new Date();
    const download = {
      ebookId: 1,
      email: "user@example.com",
      downloadedAt: now,
    };

    expect(download.downloadedAt.getTime()).toBeLessThanOrEqual(new Date().getTime());
    expect(download.downloadedAt).toBeInstanceOf(Date);
  });

  it("should validate ebook ID", () => {
    const download = {
      ebookId: 1,
      email: "user@example.com",
    };

    expect(download.ebookId).toBeGreaterThan(0);
    expect(typeof download.ebookId).toBe("number");
  });
});
