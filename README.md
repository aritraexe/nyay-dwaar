# Nyay Dwaar

A production-ready legal services, consultation, knowledge, and administrative platform built with **Next.js 15 (App Router, TypeScript)**, **multi-direction Vanilla CSS Design Tokens (Dark Mode Default)**, **Three.js 3D architectural portal**, **Prisma ORM**, and **hardened RBAC/MFA security**.

## Creative Directions (Switchable in Footer)
All four client-review directions persist via `localStorage` and remain accessible inside the **Client Concept Preview** switcher in the footer:
1. **01 · Modern Chambers (Default):** `Newsreader` + `Inter` + `JetBrains Mono` · Obsidian charcoal & burnished brass · Asymmetric photographic hero & 1px matrix index.
2. **02 · Civic Broadsheet:** `Libre Baskerville` + `IBM Plex Sans` + `IBM Plex Mono` · Midnight navy & steel blue · Swiss masthead + 3-column triptych.
3. **03 · Architectural Minimal:** `Lora` + `Manrope` · Smoked espresso-basalt & terracotta clay · Centered panoramic hero & card grid.
4. **04 · Sovereign Folio (v1 Preserved):** `Cormorant Garamond` + `Plus Jakarta Sans` · Mineral forest-slate & oxblood · Preserves original v1 layout & interactive 3D gateway portal.

Dark mode is the default across all four directions; visitors can toggle Light/Dark anytime from the header or footer switcher.

## Quick Start (Local Development)
```bash
npm install
cp .env.example .env # populate APP_ENCRYPTION_KEY (openssl rand -hex 32)
npx prisma generate
npx prisma migrate deploy
npm run db:seed

# Provision an administrator (no hardcoded default passwords):
INITIAL_ADMIN_EMAIL="admin@local.dev" \
INITIAL_ADMIN_NAME="Dev Super Admin" \
INITIAL_ADMIN_PASSWORD="YourStrongPassword123!" \
npm run db:bootstrap-admin

npm run dev
```

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Production standalone build
- `npm run start` — Serve production build
- `npm run typecheck` — TypeScript verification (`tsc --noEmit`)
- `npm test` — Run Vitest unit & database integrity suite
- `npm run db:seed` — Idempotent seed (35 legal services, 6 roles, 21 permissions, 6 articles, FAQs, HI/PA drafts)
- `npm run db:bootstrap-admin` — Safe env-driven Super Administrator creation

## Documentation
- [Architecture](docs/ARCHITECTURE.md)
- [Deployment & Operations](docs/DEPLOYMENT.md)
- [Admin User Guide](docs/ADMIN_GUIDE.md)
- [Asset & Licensing Manifest](docs/ASSET_MANIFEST.md)
