# Nyay Dwaar — Deployment & Operations Guide

The application is built with `output: "standalone"` and runs on **any Node.js 22+ host, Docker container, VPS, or managed PaaS** with zero vendor lock-in.

## 1. Prerequisites
- Node.js 22+ (or Docker & Docker Compose)
- PostgreSQL 15+ recommended for production (`prisma/schema.postgres.prisma`)
- HTTPS-terminating reverse proxy (Nginx, Caddy, Cloudflare, or managed TLS)
- SMTP relay credentials (optional; notifications queue in-app if unset)
- Approved payment provider credentials (keep `DISABLED` or `SANDBOX` until ready)

## 2. Environment Variables
Copy `.env.example` to `.env` and populate securely:
- `DATABASE_URL` — PostgreSQL connection URI
- `APP_ENCRYPTION_KEY` — Generate with `openssl rand -hex 32`
- `NEXT_PUBLIC_SITE_URL` — Verified HTTPS domain (e.g., `https://nyaydwaar.in`)
- `COOKIE_SECURE="true"` — Always `true` behind HTTPS
- `STORAGE_ROOT` — Persistent mounted path for `public-media/` and `private-docs/` (or swap `src/lib/storage.ts` for S3/R2/GCS)
- `PAYMENT_PROVIDER_DEFAULT="DISABLED"` — Only change after commercial & compliance approval

## 3. PostgreSQL Setup & Migration
Set `DATABASE_URL` to the PostgreSQL connection URI before building. `npm run build`
automatically generates Prisma Client from the PostgreSQL schema when it sees a
`postgres://` or `postgresql://` URL. For manual generation:
```bash
npx prisma generate --schema=prisma/schema.postgres.prisma
```

The checked-in migration history currently targets SQLite. For a **new, empty**
PostgreSQL database, initialize the tables and seed the initial content once:
```bash
npm run db:setup:postgres
```

Run this with the production `DATABASE_URL` set. Do not use `db push` against an
existing database; create and review PostgreSQL migrations for ongoing schema
changes.

## 4. Safe Initial Super Administrator Bootstrap
Never use default passwords. Provision the first Super Admin via CLI:
```bash
INITIAL_ADMIN_EMAIL="admin@yourdomain.in" \
INITIAL_ADMIN_NAME="Principal Administrator" \
INITIAL_ADMIN_PASSWORD="GENERATE_A_UNIQUE_16+_CHAR_PASSWORD" \
npm run db:bootstrap-admin
```
Immediately sign in at `/admin/login`, open **Security, MFA & Audit**, enable **TOTP MFA**, and store recovery codes offline.

## 5. Docker Compose Deployment
```bash
export POSTGRES_PASSWORD="strong_random_db_password"
export APP_ENCRYPTION_KEY="$(openssl rand -hex 32)"
export NEXT_PUBLIC_SITE_URL="https://yourdomain.in"
docker compose up -d --build
```

## 6. Backups, Rollback & Search Console
- **Daily Backups:** Run `pg_dump` to encrypted offsite storage + snapshot `/app/storage` volume (`private-docs/` especially). Test restores quarterly.
- **Rollback:** Pin Docker image tags/releases; apply additive Prisma migrations so previous image releases remain backward-compatible.
- **Domain & DNS:** Point `A`/`AAAA` (or `CNAME`) records to your ingress IP, provision TLS cert, redirect `www` → canonical apex (or vice versa), and verify `https://yourdomain.in/robots.txt` and `https://yourdomain.in/sitemap.xml` inside Google Search Console.
- **Monitoring:** Forward structured container stderr/stdout to your log aggregator and configure uptime probes on `/` and `/api/appointments/slots`.
