import { describe, it, expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
  hashPassword,
  verifyPassword,
  encryptSecret,
  decryptSecret,
  generateTotpSecret,
  computeTotpCode,
  verifyTotpCode,
  generateReference,
} from "@/lib/crypto";
import {
  signSandboxCheckout,
  verifyCheckoutSignature,
  signSandboxWebhook,
  verifyWebhookSignature,
} from "@/lib/payments";
import { escapeCsvCell, parseSafeMarkdown, sanitizeInternalHref } from "@/lib/validation";
import { makeActiveSlotKey } from "@/lib/slots";

const REQUIRED_35_SLUGS = [
  "affidavit-services",
  "agreement-drafting",
  "arbitration-and-mediation",
  "banking-and-finance-disputes",
  "case-follow-up-services",
  "cheque-bounce-cases",
  "civil-law-services",
  "consumer-court-cases",
  "corporate-and-business-law",
  "court-case-filing",
  "court-marriage-services",
  "criminal-law-services",
  "cyber-crime-cases",
  "cyber-fraud-recovery",
  "document-verification",
  "family-and-matrimonial-law",
  "gst-disputes",
  "immigration-and-visa-services",
  "income-tax-matters",
  "insurance-claim-disputes",
  "intellectual-property-rights",
  "labour-and-employment-law",
  "land-acquisition-cases",
  "legal-consultation",
  "legal-documentation",
  "legal-notice-drafting",
  "legal-research",
  "loan-recovery-matters",
  "motor-accident-claims",
  "online-legal-consultation",
  "power-of-attorney",
  "property-and-real-estate-law",
  "rera-cases",
  "revenue-court-matters",
  "will-drafting",
];

describe("Security & Cryptography Primitives", () => {
  it("hashes and verifies passwords with unique random salts", () => {
    const h1 = hashPassword("StrongChambers!2026");
    const h2 = hashPassword("StrongChambers!2026");
    expect(h1).not.toBe(h2);
    expect(verifyPassword("StrongChambers!2026", h1)).toBe(true);
    expect(verifyPassword("WrongPassword", h1)).toBe(false);
  });

  it("encrypts and decrypts MFA secrets with AES-256-GCM", () => {
    const secret = generateTotpSecret();
    const enc = encryptSecret(secret);
    expect(enc).not.toContain(secret);
    expect(decryptSecret(enc)).toBe(secret);
  });

  it("generates and validates RFC 6238 TOTP codes", () => {
    const secret = generateTotpSecret();
    const now = Date.now();
    const code = computeTotpCode(secret, 0, now);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpCode(secret, code, now)).toBe(true);
    expect(verifyTotpCode(secret, "000000", now)).toBe(code === "000000");
  });

  it("generates unique prefixed reference numbers", () => {
    const r1 = generateReference("ENQ");
    const r2 = generateReference("ENQ");
    expect(r1).toMatch(/^ND-ENQ-\d{4}-[A-F0-9]{8}$/);
    expect(r1).not.toBe(r2);
  });
});

describe("Payment Signatures & Webhooks", () => {
  it("verifies valid HMAC sandbox checkout signatures and rejects tampering", () => {
    const sig = signSandboxCheckout("order_sbx_123", "pay_sbx_456");
    expect(
      verifyCheckoutSignature({
        provider: "SANDBOX",
        providerOrderId: "order_sbx_123",
        providerPaymentId: "pay_sbx_456",
        signature: sig,
      })
    ).toBe(true);
    expect(
      verifyCheckoutSignature({
        provider: "SANDBOX",
        providerOrderId: "order_sbx_123",
        providerPaymentId: "pay_sbx_999",
        signature: sig,
      })
    ).toBe(false);
  });

  it("verifies webhook signatures and rejects forged bodies", () => {
    const body = JSON.stringify({ eventId: "evt_1", event: "payment.captured" });
    const sig = signSandboxWebhook(body);
    expect(verifyWebhookSignature("SANDBOX", body, sig)).toBe(true);
    expect(verifyWebhookSignature("SANDBOX", body + " ", sig)).toBe(false);
  });
});

describe("Validation, Sanitisation & Slots", () => {
  it("neutralises CSV formula injection cells", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe(`"'=CMD|' /C calc'!A0"`);
    expect(escapeCsvCell("+1+1")).toBe(`"'+1+1"`);
    expect(escapeCsvCell("Normal Name")).toBe(`"Normal Name"`);
  });

  it("blocks javascript: URLs in sanitizeInternalHref", () => {
    expect(sanitizeInternalHref("javascript:alert(1)")).toBe("/");
    expect(sanitizeInternalHref("//evil.com")).toBe("/");
    expect(sanitizeInternalHref("/services/will-drafting")).toBe("/services/will-drafting");
  });

  it("parses Markdown into safe structural blocks", () => {
    const blocks = parseSafeMarkdown("## Heading\n\n- Item A\n- Item B\n\nParagraph text");
    expect(blocks[0]).toEqual({ type: "h2", text: "Heading" });
    expect(blocks[1]).toEqual({ type: "ul", items: ["Item A", "Item B"] });
    expect(blocks[2]).toEqual({ type: "p", text: "Paragraph text" });
  });

  it("normalises activeSlotKey deterministically to prevent double bookings", () => {
    const k1 = makeActiveSlotKey("adv_1", "2026-12-30T05:00:12.345Z");
    const k2 = makeActiveSlotKey("adv_1", "2026-12-30T05:00:59.000Z");
    expect(k1).toBe(k2);
  });
});

describe("Database Integrity — All 35 Legal Services & RBAC", () => {
  const prisma = new PrismaClient();

  it("contains all 35 required legal services with full content and FAQs", async () => {
    const services = await prisma.legalService.findMany({
      where: { status: "PUBLISHED" },
      include: { faqs: true },
    });
    const slugs = new Set(services.map((s) => s.slug));
    for (const req of REQUIRED_35_SLUGS) {
      expect(slugs.has(req), `Missing required service slug: ${req}`).toBe(true);
    }
    for (const s of services) {
      expect(s.overview.length).toBeGreaterThan(100);
      expect(JSON.parse(s.scopeItemsJson).length).toBeGreaterThanOrEqual(3);
      expect(JSON.parse(s.processStepsJson).length).toBeGreaterThanOrEqual(3);
      expect(JSON.parse(s.documentsJson).length).toBeGreaterThanOrEqual(2);
      expect(s.faqs.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("has all 6 RBAC roles and no default published fake career vacancies", async () => {
    const roles = await prisma.role.findMany();
    expect(roles.map((r) => r.key).sort()).toEqual([
      "ADMIN",
      "ADVOCATE",
      "CONTENT_EDITOR",
      "ENQUIRY_MANAGER",
      "RECRUITMENT_MANAGER",
      "SUPER_ADMIN",
    ]);
    const livePlaceholderCareers = await prisma.careerOpportunity.count({
      where: { status: "PUBLISHED", isPlaceholder: true },
    });
    expect(livePlaceholderCareers).toBe(0);
    await prisma.$disconnect();
  });
});
