import { z } from "zod";

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please provide your full name.").max(120),
  email: z.string().trim().email("Please provide a valid email address.").max(160),
  phone: z.string().trim().max(30).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  serviceId: z.string().trim().optional().nullable(),
  sourceType: z.enum(["CONTACT", "SERVICE", "CONSULTATION", "QUICK_CALLBACK"]).optional().default("CONTACT"),
  preferredContact: z.enum(["EMAIL", "PHONE", "ONLINE"]).optional().default("EMAIL"),
  preferredLocale: z.enum(["en", "hi", "pa"]).optional().default("en"),
  subject: z.string().trim().min(3, "Please enter a brief subject.").max(180),
  message: z.string().trim().min(10, "Please share a brief summary (minimum 10 characters).").max(4000),
  consentGiven: z.boolean().refine((v) => v === true, "Acknowledgement of the privacy notice is required."),
  websiteHoneypot: z.string().max(0, "Spam check failed.").optional().default(""),
});

export const appointmentSchema = z.object({
  mode: z.enum(["ONLINE", "IN_PERSON"]),
  serviceId: z.string().trim().optional().nullable(),
  advocateId: z.string().trim().optional().nullable(),
  slotStartIso: z.string().datetime({ message: "Select a valid appointment slot." }),
  timezone: z.string().trim().min(3).max(60).optional().default("Asia/Kolkata"),
  clientName: z.string().trim().min(2, "Please provide your full name.").max(120),
  clientEmail: z.string().trim().email("Please provide a valid email address.").max(160),
  clientPhone: z.string().trim().min(7, "Please provide a contact telephone number.").max(30),
  clientCity: z.string().trim().max(80).optional().default(""),
  matterSummary: z.string().trim().min(5, "Provide a brief non-sensitive context.").max(1500),
  consentGiven: z.boolean().refine((v) => v === true, "Please confirm acknowledgement of consultation terms."),
  websiteHoneypot: z.string().max(0).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(200),
  totpCode: z.string().trim().max(16).optional().default(""),
});

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection in spreadsheet apps
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replaceAll('"', '""')}"`;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Safe minimal Markdown -> structured React-friendly blocks (NO dangerouslySetInnerHTML!)
export type MdBlock =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] };

export function parseSafeMarkdown(md: string): MdBlock[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.slice(4) });
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3) });
      i++;
      continue;
    }
    if (line.startsWith("> ")) {
      const quotes: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quotes.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "quote", text: quotes.join(" ") });
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: string[] = [];
      while (i < lines.length && /^[-*] /.test(lines[i].trim())) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\. /, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }
    const paras: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(## |### |> |[-*] |\d+\. )/.test(lines[i].trim())
    ) {
      paras.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: paras.join(" ") });
  }
  return blocks;
}

export function sanitizeInternalHref(href: string): string {
  if (!href) return "/";
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const parsed = new URL(href);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.toString();
  } catch {
    return "/";
  }
  return "/";
}
