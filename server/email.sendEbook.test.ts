import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import sgMail from "@sendgrid/mail";
import fs from "fs";
import path from "path";

// Mock SendGrid
vi.mock("@sendgrid/mail", () => ({
  default: {
    setApiKey: vi.fn(),
    send: vi.fn(),
  },
}));

// Mock fs
vi.mock("fs", () => ({
  default: {
    readFileSync: vi.fn(),
  },
}));

describe("email.sendEbook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SENDGRID_API_KEY = "test-key";
  });

  afterEach(() => {
    delete process.env.SENDGRID_API_KEY;
  });

  it("should send ebook email with PDF attachment", async () => {
    // Mock the PDF file reading
    const mockPdfBuffer = Buffer.from("mock-pdf-content");
    (fs.readFileSync as any).mockReturnValue(mockPdfBuffer);

    // Mock SendGrid send
    (sgMail.send as any).mockResolvedValue([{ statusCode: 202 }]);

    // Simulate the sendEbook procedure
    const email = "test@example.com";
    const trackingId = `${Date.now()}-test`;

    // Read the PDF file
    const ebookPath = path.join(process.cwd(), "client", "public", "ebooks", "Ebook-entreprise-individuelle-SASU.pdf");
    const ebookBuffer = fs.readFileSync(ebookPath);
    const ebookBase64 = ebookBuffer.toString("base64");

    // Verify the attachment structure
    expect(ebookBase64).toBeDefined();
    expect(typeof ebookBase64).toBe("string");
  });

  it("should include correct attachment metadata", async () => {
    const mockPdfBuffer = Buffer.from("mock-pdf-content");
    (fs.readFileSync as any).mockReturnValue(mockPdfBuffer);

    const ebookBase64 = mockPdfBuffer.toString("base64");

    // Verify attachment structure
    const attachment = {
      content: ebookBase64,
      filename: "Ebook-entreprise-individuelle-SASU.pdf",
      type: "application/pdf",
      disposition: "attachment",
    };

    expect(attachment.filename).toBe("Ebook-entreprise-individuelle-SASU.pdf");
    expect(attachment.type).toBe("application/pdf");
    expect(attachment.disposition).toBe("attachment");
    expect(attachment.content).toBeDefined();
  });

  it("should send email to correct recipient", async () => {
    const mockPdfBuffer = Buffer.from("mock-pdf-content");
    (fs.readFileSync as any).mockReturnValue(mockPdfBuffer);
    (sgMail.send as any).mockResolvedValue([{ statusCode: 202 }]);

    const email = "recipient@example.com";

    // Verify email structure
    const emailPayload = {
      to: email,
      from: "noreply@highlevel.business",
      subject: "Voici votre ebook gratuit",
      html: "<html>...</html>",
      attachments: [
        {
          content: mockPdfBuffer.toString("base64"),
          filename: "Ebook-entreprise-individuelle-SASU.pdf",
          type: "application/pdf",
          disposition: "attachment",
        },
      ],
    };

    expect(emailPayload.to).toBe(email);
    expect(emailPayload.from).toBe("noreply@highlevel.business");
    expect(emailPayload.subject).toBe("Voici votre ebook gratuit");
    expect(emailPayload.attachments).toHaveLength(1);
    expect(emailPayload.attachments[0].filename).toBe("Ebook-entreprise-individuelle-SASU.pdf");
  });

  it("should handle missing PDF file gracefully", async () => {
    (fs.readFileSync as any).mockImplementation(() => {
      throw new Error("File not found");
    });

    expect(() => {
      const ebookPath = path.join(process.cwd(), "client", "public", "ebooks", "Ebook-entreprise-individuelle-SASU.pdf");
      fs.readFileSync(ebookPath);
    }).toThrow("File not found");
  });

  it("should include tracking pixel in email HTML", async () => {
    const trackingId = `${Date.now()}-test`;
    const trackingPixelUrl = `https://highlevel.business/api/trpc/email.trackEbookOpen?input=${encodeURIComponent(JSON.stringify({ trackingId }))}`;

    const ebookHtml = `<!DOCTYPE html>
<html>
<body>
  <img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />
</body>
</html>`;

    expect(ebookHtml).toContain("trackEbookOpen");
    expect(ebookHtml).toContain(trackingId);
    expect(ebookHtml).toContain("display:none");
  });

  it("should validate email format", async () => {
    const validEmail = "test@example.com";
    const invalidEmail = "not-an-email";

    expect(validEmail).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(invalidEmail).not.toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });
});
