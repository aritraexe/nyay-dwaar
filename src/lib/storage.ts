import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const STORAGE_ROOT = path.resolve(process.cwd(), process.env.STORAGE_ROOT || "storage");
const PUBLIC_MEDIA_DIR = path.join(STORAGE_ROOT, "public-media");
const PRIVATE_DOCS_DIR = path.join(STORAGE_ROOT, "private-docs");

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_MEDIA_BYTES = 8 * 1024 * 1024; // 8 MB

function assertSafeKey(storageKey: string): string {
  if (!/^[a-zA-Z0-9._-]+$/.test(storageKey) || storageKey.includes("..")) {
    throw new Error("Invalid storage key");
  }
  return storageKey;
}

function detectMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 4) return null;
  // PDF: %PDF
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return "application/pdf";
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // DOCX (ZIP PK..): 50 4B 03 04
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  // Legacy DOC (OLE CFBF): D0 CF 11 E0
  if (buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) {
    return "application/msword";
  }
  return null;
}

const MIME_TO_EXT: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/msword": ".doc",
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
};

export async function savePrivateDocument(file: File): Promise<{
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
  originalName: string;
}> {
  if (file.size === 0 || file.size > MAX_DOCUMENT_BYTES) {
    throw new Error("Document must be between 1 byte and 5 MB.");
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const detected = detectMimeFromMagicBytes(buf);
  const allowed = new Set([
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
  ]);
  if (!detected || !allowed.has(detected)) {
    throw new Error("Unsupported document format. Upload a valid PDF, DOC, or DOCX file.");
  }

  await fs.mkdir(PRIVATE_DOCS_DIR, { recursive: true });
  const ext = MIME_TO_EXT[detected];
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(PRIVATE_DOCS_DIR, assertSafeKey(storageKey));
  await fs.writeFile(fullPath, buf, { mode: 0o600 });

  const sha256Hash = crypto.createHash("sha256").update(buf).digest("hex");
  const safeOriginalName = path.basename(file.name).replace(/[^\w.\- ]/g, "_").slice(0, 120) || `document${ext}`;

  return { storageKey, mimeType: detected, sizeBytes: buf.length, sha256Hash, originalName: safeOriginalName };
}

export async function readPrivateDocument(storageKey: string): Promise<Buffer> {
  const safeKey = assertSafeKey(storageKey);
  const fullPath = path.join(PRIVATE_DOCS_DIR, safeKey);
  const resolved = path.resolve(fullPath);
  if (!resolved.startsWith(path.resolve(PRIVATE_DOCS_DIR))) {
    throw new Error("Access denied");
  }
  return fs.readFile(resolved);
}

export async function savePublicMedia(file: File): Promise<{
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  filename: string;
}> {
  if (file.size === 0 || file.size > MAX_MEDIA_BYTES) {
    throw new Error("Image must be between 1 byte and 8 MB.");
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const detected = detectMimeFromMagicBytes(buf);
  const allowed = new Set(["image/png", "image/jpeg", "image/webp"]);
  if (!detected || !allowed.has(detected)) {
    throw new Error("Only verified PNG, JPEG, or WebP images are permitted for uploads.");
  }

  await fs.mkdir(PUBLIC_MEDIA_DIR, { recursive: true });
  const ext = MIME_TO_EXT[detected];
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(PUBLIC_MEDIA_DIR, assertSafeKey(storageKey));
  await fs.writeFile(fullPath, buf);

  const safeName = path.basename(file.name).replace(/[^\w.\- ]/g, "_").slice(0, 120) || `media${ext}`;
  return { storageKey, mimeType: detected, sizeBytes: buf.length, filename: safeName };
}

export async function readPublicMedia(storageKey: string): Promise<Buffer> {
  const safeKey = assertSafeKey(storageKey);
  const fullPath = path.join(PUBLIC_MEDIA_DIR, safeKey);
  const resolved = path.resolve(fullPath);
  if (!resolved.startsWith(path.resolve(PUBLIC_MEDIA_DIR))) {
    throw new Error("Access denied");
  }
  return fs.readFile(resolved);
}

export async function deleteStoredFile(storageKey: string, isPrivate: boolean): Promise<void> {
  if (storageKey.startsWith("builtin-")) return; // Protect bundled static assets
  const base = isPrivate ? PRIVATE_DOCS_DIR : PUBLIC_MEDIA_DIR;
  try {
    const safeKey = assertSafeKey(storageKey);
    const resolved = path.resolve(path.join(base, safeKey));
    if (resolved.startsWith(path.resolve(base))) {
      await fs.unlink(resolved);
    }
  } catch {
    // Ignore missing files on cleanup
  }
}
