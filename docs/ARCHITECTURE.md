# Nyay Dwaar — Technical Architecture

## Stack Selection Rationale
- **Next.js 15 (App Router, TypeScript, `output: "standalone"`):** Server-rendered public HTML for SEO, crawlability, and Core Web Vitals, unified API route handlers, dynamic `sitemap.xml` / `robots.txt`, and zero proprietary host lock-in.
- **Vanilla CSS Design Tokens & CSS Modules:** Complete studio-grade control over editorial proportions, hairline folio rules, dark/light theming, multilingual font stacks (Latin, Devanagari, Gurmukhi), and reduced-motion accessibility without generic utility-template monotony.
- **Three.js Procedural 3D Hero (`DwaarPortal3D`):** Dynamically imported, GPU-light architectural sandstone threshold with suspended bronze equilibrium ring, pointer parallax, scroll depth, and instant photographic fallback when `prefers-reduced-motion` or no WebGL is detected.
- **Prisma ORM (SQLite local dev / PostgreSQL production mirror):** Full relational schema (`prisma/schema.prisma` + `prisma/schema.postgres.prisma`), versioned migrations, unique constraints, transactions, and atomic double-booking prevention via nullable unique `activeSlotKey`.

## Security Architecture
- **Authentication:** `crypto.scryptSync` per-user salted hashes, `crypto.timingSafeEqual`, opaque 256-bit revocable session cookies (`HttpOnly`, `SameSite=Lax`, `Secure` behind HTTPS) stored as SHA-256 digests in the `Session` table.
- **MFA:** RFC 6238 TOTP authenticator app enrollment with AES-256-GCM encrypted secrets (`APP_ENCRYPTION_KEY`) and SHA-256 hashed single-use recovery codes.
- **RBAC:** 6 system roles (`SUPER_ADMIN`, `ADMIN`, `CONTENT_EDITOR`, `ENQUIRY_MANAGER`, `ADVOCATE`, `RECRUITMENT_MANAGER`) mapped across 21 granular permissions enforced server-side inside `requirePermission(...)`.
- **Storage Separation:** Uploaded public images reside in `storage/public-media/`; candidate résumés and supporting docs reside in `storage/private-docs/` and are served strictly via `/api/admin/documents/[id]` (`documents.private` permission + `Content-Disposition: attachment` + `X-Content-Type-Options: nosniff` + audit event).
- **Content & Input Safety:** Zod validation everywhere, CSV formula-injection neutralization, XSS-safe Markdown AST renderer (zero `dangerouslySetInnerHTML`), DB-backed sliding window rate limiting, honeypot anti-spam, same-origin CSRF checks, and redacted audit logging.
- **HTTP Headers:** Configured in `next.config.ts` (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, plus `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` on `/admin`).

## Internationalisation
- Middleware rewrites canonical unprefixed English routes (`/services/...`) internally to `/en/...`, while regional routes live at `/hi/...` and `/pa/...` with full `hreflang` alternates in metadata and `sitemap.xml`.
- Substantive translations in the `Translation` table carry explicit review statuses (`DRAFT_PENDING_REVIEW`, `INCOMPLETE`, `NEEDS_UPDATE`, `APPROVED`) so unverified regional text is visibly flagged.
