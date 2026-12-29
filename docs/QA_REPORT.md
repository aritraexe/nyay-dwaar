# Nyay Dwaar — Quality Assurance & Production Readiness Report

**Date:** 29 December 2026  
**Build Target:** Next.js 15.5.31 (`output: "standalone"`), TypeScript strict, Prisma 6.19.3, Three.js 0.174  
**Runtime Verified:** `node .next/standalone/server.js` (HTTP `127.0.0.1:3000`)

## 1. Automated Unit, Security & Database Integrity Tests (`npm test`)
- **Result:** 12 / 12 passed (`vitest run`, `tests/core.test.ts`).
- Verified: random-salted `scrypt` password hashing & `timingSafeEqual`, AES-256-GCM MFA secret encryption, RFC 6238 TOTP code verification, unique reference generation, HMAC-SHA256 sandbox checkout & webhook signature validation (and tamper rejection), CSV formula-injection neutralization, XSS-safe Markdown parsing, `javascript:` URL blocking, deterministic `activeSlotKey` normalization, **all 35 required legal services present with full content & FAQs**, 6 RBAC roles, and 0 published placeholder career vacancies.

## 2. TypeScript & Production Build
- `npx tsc --noEmit`: **0 errors**
- `npm run build`: **Succeeded cleanly** (0 ESLint errors; 62 static/dynamic routes compiled cleanly). Note: standard `@next/next/no-img-element` warnings remain intentionally because `images.unoptimized: true` is configured for portable self-hosted Docker deployment without third-party image CDNs.

## 3. Live End-to-End API & Route Verification (`scripts/qa-e2e.mjs`)
- **23 / 23 core & i18n routes** (`/`, `/about`, `/philosophy`, `/why-choose-us`, `/services`, `/team`, `/team/founding-counsel-slot`, `/careers`, `/careers/apply`, `/consultations`, `/online-consultation`, `/contact`, `/knowledge`, `/knowledge/understanding-bns-bnss-bsa-transition-india`, `/faq`, `/search?q=BNS`, `/privacy-policy`, `/terms`, `/disclaimer`, `/hi`, `/hi/services`, `/pa`, `/pa/services`): **HTTP 200**
- **35 / 35 legal service pages** (`/services/<slug>`): **HTTP 200**, zero Next error boundaries, content verified.
- **SEO:** `/robots.txt` disallows `/admin`, `/api/`, `/search`; `/sitemap.xml` includes multilingual alternates and all 35 service URLs; unknown route returns **HTTP 404**.
- **Auth & RBAC gates:** Unauthenticated `/api/admin/*` routes return **HTTP 401**; `/admin` redirects (`307`) to `/admin/login`.
- **Enquiries:** `POST /api/enquiries` persists record and issues unique `ND-ENQ-YYYY-XXXXXXXX`; visible in admin CRM search.
- **Appointments & Double-Booking Prevention:** `GET /api/appointments/slots` returns open slots; first `POST /api/appointments` returns `201`; immediate duplicate booking on identical slot returns **`409 Conflict`**; token-verified `POST /api/appointments/cancel` succeeds and releases `activeSlotKey`.
- **Session Revocation:** After `POST /api/auth/logout`, reused cookie returns **`401`**.
- **Webhook & Headers Security:** Tampered webhook signature → **`401`**; valid HMAC webhook → **`200`**; replayed identical `eventId` → **`200 idempotentDuplicate: true`**; `/api/careers/apply` rejects draft/nonexistent vacancies (`404`); `/admin/login` serves `X-Robots-Tag: noindex, nofollow, noarchive`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store, private`.

## 4. Visual & Responsive Browser QA (Desktop 1440×900 & Mobile 390×844)
Defects discovered in Pass 1 and fixed & verified in Pass 2:
1. **Middleware rewrite loop** on unprefixed English routes → Fixed in `src/middleware.ts`.
2. **35-Service Folio Index 3-column cell crowding** (Turbopack styled-jsx scoping on `<Link>`) → Moved rules into `src/styles/globals.css`; Pass 2 confirmed crisp hairline borders, generous padding, and zero text collision.
3. **Sticky header translucency & dark-mode SVG emblem contrast** → Raised opacity to `0.97` and added dark-mode `invert(1)` filter; Pass 2 confirmed crisp readability in light & dark themes.
4. **3D sandstone gateway top cornice framing** → Adjusted Three.js camera (`z: 11.4, y: 2.05`); Pass 2 confirmed clean headroom.
5. **Consultations Mode button overlap & partial-date 400 console warning** → Separated Consultation Mode row and guarded incomplete `YYYY-MM-DD` dates; Pass 2 confirmed zero overlap and zero HTTP 400 console errors.
6. **Service Detail right rail** → Made sticky (`position: sticky`) on desktop; verified at `y: 108px`.
7. **Hindi `<html lang>` attribute** → Synced dynamically to `"hi-IN"` on `/hi` (and `"pa-IN"` on `/pa`).
8. **Mobile 390×844** → Zero horizontal overflow; mobile slide-over navigation drawer, header icons, and locale switcher render cleanly.

## 5. Known Limitations & Honest Pre-Production Prerequisites
1. **Placeholder Business Records (Pending Client Confirmation):** Legal entity name, founder/advocate biographies, Bar Council enrolment numbers, office addresses, phone/email/WhatsApp numbers, consultation fees, business hours, and canonical domain URL remain clearly labelled `[PLACEHOLDER: ...]` inside `/admin`.
2. **Substantive Regional Translations:** All 35 services have Hindi & Punjabi title/summary drafts flagged `DRAFT_PENDING_REVIEW`; full article bodies, long-form service overviews, and static homepage mid-sections (courtyard quote, approach principles, stats labels) remain in English pending professional legal translation review.
3. **Legal Review Required:** All 35 service pages, 6 Knowledge Centre articles, Privacy Policy (DPDP Rules 2025 transition), Terms, and BCI Rule 36 notice carry `needsLegalReview: true` flags awaiting verification by an enrolled Indian advocate.
4. **External Credentials Not Activated:** Live PostgreSQL hosting, HTTPS domain/DNS, SMTP outbound email delivery, and live Razorpay payment keys (`PAYMENT_PROVIDER_DEFAULT="DISABLED"`) await client provisioning.
5. **No Automated Lighthouse/Cross-Browser Matrix Run:** Visual verification ran on the headless Chromium webview; run Lighthouse CI and Safari/Firefox checks against the live HTTPS staging URL once deployed.
6. **Clean Database State:** All temporary QA enquiries, bookings, webhook events, audit logs, and the temporary QA super-admin account were purged after verification. Provision the real initial Super Admin with `npm run db:bootstrap-admin`.
