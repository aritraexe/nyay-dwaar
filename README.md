# Nyay Dwaar

A production-ready legal services, consultation, knowledge, and administrative platform built with **Next.js 15 (App Router, TypeScript)**, **Vanilla CSS Design Tokens**, **Three.js 3D architectural portal**, **Prisma ORM**, and **hardened RBAC/MFA security**.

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
