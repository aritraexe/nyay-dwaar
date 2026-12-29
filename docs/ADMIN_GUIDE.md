# Nyay Dwaar — Administrative Platform User Guide

Access the platform at `/admin` (automatically redirects unauthenticated visitors to `/admin/login`).

## Launch Readiness & Placeholder Protection
1. Open **Overview & Checklist** to track the 12 required pre-launch verifications (official logo, entity registration, Bar Council details, contacts, office address, verified team profiles, attorney review of 35 service guides, policy review, fees, payment gateway, domain/MFA).
2. The **Production Publish Lock** cannot be released until required checklist items are ticked complete.
3. Draft **Career Templates** and provisional **Office Addresses** cannot be accidentally marked live while `isPlaceholder` remains true.

## Key Modules
- **Enquiries CRM:** Search/filter client enquiries, transition statuses (`NEW → IN_REVIEW → CONTACTED → SCHEDULED → RESOLVED/CLOSED/ARCHIVED`), add internal notes, and export CSV (formula-injection protected).
- **Appointments:** Inspect scheduled online/in-person consultations, confirm/complete/cancel (cancelling clears `activeSlotKey` and frees the time slot immediately), inspect weekly availability rules, and block court holidays.
- **Payments:** Toggle between `DISABLED`, `SANDBOX`, and `RAZORPAY` (live mode requires server env secrets). Inspect verified webhook logs and record refunds.
- **35 Legal Services CMS:** Add unlimited new services, edit copy/overview/layout variant/SEO, toggle Draft/Published/Archived (requires `content.publish`), and sign off Legal Review (requires `content.review_legal`). Revisions are recorded automatically.
- **Knowledge Centre:** Draft/publish educational articles and statutory updates.
- **Translations Workbench:** Review Hindi (`hi`) and Punjabi (`pa`) drafts side-by-side against English source text; promote to `APPROVED` only after qualified legal translation review.
- **Careers & Résumés:** Publish genuine vacancies and download candidate résumés securely via RBAC-gated audit downloads (`/api/admin/documents/[id]`).
- **Media Library:** Upload verified PNG/JPEG/WebP imagery and update alt text.
- **Security, MFA & Audit:** Enroll TOTP authenticator apps via QR code, save backup recovery codes, monitor/manage staff RBAC accounts, and inspect redacted audit logs.
- **Analytics:** Privacy-conscious first-party event counters (zero PII sent to third parties) with date filters and CSV export.
