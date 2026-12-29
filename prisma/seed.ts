import { PrismaClient } from "@prisma/client";
import { SERVICE_CATEGORIES_SEED, SERVICES_PART_1 } from "./services-data-part1";
import { SERVICES_PART_2 } from "./services-data-part2";

const prisma = new PrismaClient();
const ALL_SERVICES = [...SERVICES_PART_1, ...SERVICES_PART_2];

const PERMISSIONS = [
  { key: "dashboard.read", label: "View admin dashboard", group: "Core" },
  { key: "content.read", label: "View CMS pages, navigation, services & articles", group: "Content" },
  { key: "content.write", label: "Create and edit CMS content", group: "Content" },
  { key: "content.publish", label: "Publish, unpublish, and archive content", group: "Content" },
  { key: "content.review_legal", label: "Mark legal content reviewed/approved", group: "Content" },
  { key: "translations.manage", label: "Edit and review translations", group: "Content" },
  { key: "media.manage", label: "Upload, organise, and replace media assets", group: "Content" },
  { key: "team.manage", label: "Manage advocate and team profiles", group: "Team" },
  { key: "enquiries.read", label: "View client enquiries", group: "Enquiries" },
  { key: "enquiries.manage", label: "Assign, update, annotate, and export enquiries", group: "Enquiries" },
  { key: "appointments.read", label: "View appointments and availability", group: "Appointments" },
  { key: "appointments.manage", label: "Create, reschedule, cancel, and configure slots", group: "Appointments" },
  { key: "payments.read", label: "View payment transactions and webhook logs", group: "Payments" },
  { key: "payments.manage", label: "Configure payment gateway and issue refunds", group: "Payments" },
  { key: "careers.manage", label: "Manage job postings and recruitment statuses", group: "Careers" },
  { key: "documents.private", label: "Download private applicant resumes and documents", group: "Careers" },
  { key: "seo.manage", label: "Configure SEO metadata and URL redirects", group: "Settings" },
  { key: "settings.manage", label: "Manage site settings, placeholders, and appearance", group: "Settings" },
  { key: "analytics.read", label: "View privacy-conscious analytics and export reports", group: "Settings" },
  { key: "users.manage", label: "Manage administrator accounts and roles", group: "Security" },
  { key: "audit.read", label: "View audit trail and security logs", group: "Security" },
];

const ROLE_DEFS: { key: string; name: string; description: string; perms: string[] }[] = [
  {
    key: "SUPER_ADMIN",
    name: "Super Administrator",
    description: "Unrestricted platform ownership, user/role management, security logs, and production publish controls.",
    perms: PERMISSIONS.map((p) => p.key),
  },
  {
    key: "ADMIN",
    name: "Administrator",
    description: "Day-to-day management of content, enquiries, appointments, team, careers, SEO, and settings.",
    perms: PERMISSIONS.map((p) => p.key).filter((k) => k !== "users.manage"),
  },
  {
    key: "CONTENT_EDITOR",
    name: "Content Editor",
    description: "Draft and manage pages, services, articles, translations, media library, and SEO metadata.",
    perms: ["dashboard.read", "content.read", "content.write", "translations.manage", "media.manage", "seo.manage"],
  },
  {
    key: "ENQUIRY_MANAGER",
    name: "Enquiry Manager",
    description: "Manage incoming enquiries, consultation bookings, availability rules, and follow-up workflows.",
    perms: ["dashboard.read", "enquiries.read", "enquiries.manage", "appointments.read", "appointments.manage", "analytics.read"],
  },
  {
    key: "ADVOCATE",
    name: "Advocate",
    description: "Read assigned enquiries and appointments, review legal articles/services, and manage own availability.",
    perms: ["dashboard.read", "content.read", "content.review_legal", "enquiries.read", "appointments.read"],
  },
  {
    key: "RECRUITMENT_MANAGER",
    name: "Recruitment Manager",
    description: "Publish vacancies, review applications, add interview notes, and access private applicant resumes.",
    perms: ["dashboard.read", "careers.manage", "documents.private"],
  },
];

const CHECKLIST_ITEMS = [
  { key: "brand_logo", category: "BRAND", title: "Upload Official Nyay Dwaar Logo & Emblem", description: "Replace the provisional geometric threshold emblem with finalised vector/PNG brand assets.", adminRoute: "/admin/settings", sortOrder: 1 },
  { key: "legal_entity", category: "LEGAL", title: "Confirm Legal Entity & Registration Details", description: "Enter verified legal entity name, partnership/LLP/chamber registration details, and jurisdiction.", adminRoute: "/admin/settings", sortOrder: 2 },
  { key: "founder_bar", category: "LEGAL", title: "Verify Founder & Bar Council Enrolment Particulars", description: "Populate authentic Bar Council enrolment records in compliance with BCI Rule 36 Schedule disclosures.", adminRoute: "/admin/team", sortOrder: 3 },
  { key: "contact_info", category: "CONTACT", title: "Set Official Email, Telephone & Business Hours", description: "Replace all [PLACEHOLDER] contact channels before enabling live enquiries.", adminRoute: "/admin/settings", sortOrder: 4 },
  { key: "office_address", category: "CONTACT", title: "Add & Publish Verified Office Location(s)", description: "Replace the unpublished placeholder chamber address with confirmed office premises.", adminRoute: "/admin/settings", sortOrder: 5 },
  { key: "whatsapp_config", category: "CONTACT", title: "Confirm WhatsApp Business Number (Optional)", description: "Provide an approved business number before toggling public WhatsApp contact links.", adminRoute: "/admin/settings", sortOrder: 6 },
  { key: "team_profiles", category: "TEAM", title: "Onboard Verified Advocate & Team Profiles", description: "Replace provisional directory slots with real counsel biographies, photographs, and qualifications.", adminRoute: "/admin/team", sortOrder: 7 },
  { key: "legal_review_services", category: "COMPLIANCE", title: "Attorney Review of 35 Service Descriptions & Statutes", description: "Verify statutory citations, state-specific variations, and transitional BNS/BNSS/BSA notes before publishing live.", adminRoute: "/admin/services", sortOrder: 8 },
  { key: "policies_review", category: "COMPLIANCE", title: "Legal Review of Privacy Policy, Terms & Disclaimer", description: "Confirm DPDP Act 2023 / Rules 2025 disclosures, IT Act SPDI alignment, and BCI Rule 36 gate language.", adminRoute: "/admin/pages", sortOrder: 9 },
  { key: "consultation_fees", category: "CONSULTATION", title: "Confirm Consultation Hours, Modes & Fee Terms", description: "Review weekly availability schedule, timezone, cancellation/refund wording, and consultation fee.", adminRoute: "/admin/appointments", sortOrder: 10 },
  { key: "payment_credentials", category: "PAYMENTS", title: "Approve Payment Provider & Supply Production Keys", description: "Keep payment mode DISABLED or SANDBOX until merchant onboarding, webhook secrets, and compliance approval finish.", adminRoute: "/admin/payments", sortOrder: 11 },
  { key: "domain_mfa", category: "DEPLOYMENT", title: "Set Live Domain, HTTPS, SMTP & Enable Admin MFA", description: "Configure canonical domain URL, transactional email SMTP, PostgreSQL database, and TOTP MFA for privileged users.", adminRoute: "/admin/security", sortOrder: 12 },
];

const CORE_PAGES = [
  {
    slug: "home",
    title: "Nyay Dwaar — Gateway to Clear, Considered Legal Counsel",
    subtitle: "Structured legal information, procedural clarity, and dignified representation across Indian courts, tribunals, and advisory mandates.",
    seoTitle: "Nyay Dwaar | Legal Services, Consultation & Knowledge Platform",
    seoDescription: "An informative legal services platform covering 35 practice areas across civil, criminal (BNS/BNSS/BSA), property, family, corporate, tax, and advisory matters in India.",
    needsLegalReview: true,
    sortOrder: 1,
    bodyMarkdown: "Nyay Dwaar is built on a straightforward premise: sound legal decisions begin with calm reading, verified facts, and transparent procedure. Explore our 35 structured practice areas, read educational legal notes prepared for verification, or schedule a confidential consultation.",
  },
  {
    slug: "about",
    title: "About Nyay Dwaar",
    subtitle: "A contemporary legal practice platform structured around preparation, transparency, and respect for the rule of law.",
    seoTitle: "About Nyay Dwaar | Our Mission & Institutional Standards",
    seoDescription: "Learn about Nyay Dwaar, its provisional institutional structure, regulatory compliance ethos, and commitment to clear legal communication.",
    needsLegalReview: true,
    sortOrder: 2,
    bodyMarkdown: `## Origin & Purpose\n\n*Nyay Dwaar* — literally, "Gateway to Justice" — reflects a deliberate shift away from noisy, opaque legal websites toward a calm, structured, reader-first digital chamber.\n\nWhether a visitor is decoding a statutory notice, preparing a family succession plan, reviewing a commercial agreement, or tracking a pending court filing, this platform aims to clarify procedure, documentation, and applicable statutory frameworks before formal engagement begins.\n\n## Institutional Details (Pending Verification)\n\nOrganisation-specific particulars — including legal entity registration, founder profile, Bar Council enrolment jurisdiction, physical chamber address, and verified advocate biographies — remain centrally managed placeholders until formally confirmed and approved by the client inside the Administrative Platform.`,
  },
  {
    slug: "philosophy",
    title: "Our Philosophy & Approach",
    subtitle: "Preparation before posture. Clarity before litigation. Restraint in every written word.",
    seoTitle: "Philosophy & Approach | Nyay Dwaar",
    seoDescription: "How Nyay Dwaar approaches legal analysis, preventive documentation, dispute resolution, and client communication.",
    needsLegalReview: true,
    sortOrder: 3,
    bodyMarkdown: `## Four Working Principles\n\n### 1. Evidence Before Advocacy\nEvery sound legal strategy starts with verifiable primary records — deeds, bank statements, certified orders, electronic certificates, and written notices — rather than assumptions.\n\n### 2. Proportionality & Resolution Pathways\nCourt litigation is a vital constitutional safeguard, not always the first resort. Where appropriate, structured notices, mediation, and commercial negotiation are evaluated candidly alongside litigation timelines and costs.\n\n### 3. Statutory Currency\nIndian law evolves continually. Following the transition from IPC, CrPC, and the Indian Evidence Act to the BNS, BNSS, and BSA (effective 1 July 2024), our educational material explicitly accounts for dual-regime transitional rules and flags state-specific variations for counsel verification.\n\n### 4. Dignity & Professional Conduct\nDesigned with explicit awareness of Bar Council of India Rule 36 restrictions, this platform avoids exaggerated claims, fabricated reviews, outcome guarantees, and intrusive advertising language.`,
  },
  {
    slug: "why-choose-us",
    title: "Principles of Engagement",
    subtitle: "What visitors and prospective clients can reasonably expect — stated factually without marketing superlatives.",
    seoTitle: "Principles of Engagement | Why Work With Nyay Dwaar",
    seoDescription: "Factual overview of Nyay Dwaar's communication standards, transparent workflow, multilingual structure, and privacy safeguards.",
    needsLegalReview: true,
    sortOrder: 4,
    bodyMarkdown: `## Transparent Process, Not Promises\n\nIn accordance with Indian professional conduct standards, we do not publish superiority claims, guaranteed success rates, or unverified client testimonials. Instead, the platform commits to observable working standards:\n\n- **Structured Preparation:** Each of the 35 practice guides outlines typical scope, procedural steps, document considerations, and relevant statutes upfront.\n- **Documented Reference Tracking:** Every enquiry, appointment, and career submission produces a unique reference number persisted securely in our backend database.\n- **Privacy-Conscious Design:** Sensitive applicant files sit in private, non-public storage accessible strictly through role-verified administrative downloads.\n- **Multilingual Readiness:** Core navigation and foundational service summaries are structured across English, Hindi, and Punjabi, with editorial review tracking for substantive translations.\n- **Honest Configuration:** Unconfirmed fees, addresses, team profiles, and live payment gateways stay visibly provisional or disabled until formally verified.`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    subtitle: "Transparent handling of personal information collected through enquiries, consultations, and career applications.",
    seoTitle: "Privacy Policy | Nyay Dwaar",
    seoDescription: "Read how Nyay Dwaar collects, stores, secures, retains, and protects personal data in alignment with Indian privacy laws.",
    needsLegalReview: true,
    noIndex: false,
    sortOrder: 5,
    bodyMarkdown: `> **Draft Notice — Counsel Verification Required:** This policy template describes the technical safeguards built into the Nyay Dwaar platform. Before production launch, the client's appointed legal counsel must insert the confirmed Data Fiduciary identity, Grievance Officer email, and applicable jurisdiction.\n\n## 1. Regulatory Framework\nThis policy is structured with awareness of India's **Information Technology Act, 2000** (Section 43A and the SPDI Rules, 2011, which remain operative during phased transition) and the **Digital Personal Data Protection Act, 2023** alongside the **DPDP Rules, 2025** (notified in November 2025 with phased compliance timelines running through 2027).\n\n## 2. Information We Collect\n- **Enquiries & Contact Submissions:** Name, email address, optional telephone/city, selected service area, and enquiry message.\n- **Appointment Bookings:** Contact details, consultation mode, chosen slot, timezone, and brief matter summary.\n- **Career Applications:** Contact details, optional Bar enrolment note, cover letter, and uploaded résumé/supporting documents.\n- **Technical Security Logs:** Rate-limiting identifiers, redacted audit trail entries, and first-party aggregated page-view counters free of personal case descriptions.\n\n## 3. Purpose Limitation & Access Control\nPersonal data is processed strictly to respond to your enquiry, administer scheduled consultations, evaluate recruitment applications, maintain security logs, and fulfil legal obligations. We do not sell personal data or transmit sensitive enquiry text to external advertising networks.\n\n## 4. Storage, Security & Retention\nUploaded résumés and supporting documents are stored outside the public web directory and accessed only by authorised recruitment staff through authenticated downloads. Configurable retention schedules govern enquiries (default 730 days) and applicant records (default 365 days), subject to legal-hold requirements.\n\n## 5. Your Rights & Grievance Officer\nTo request correction, withdrawal of consent, or deletion of personal records submitted via this platform, contact **[PLACEHOLDER: Grievance Officer Email — Configure in Admin Settings]**.`,
  },
  {
    slug: "terms",
    title: "Terms of Use",
    subtitle: "Conditions governing access to this informational website, scheduling tools, and recruitment portal.",
    seoTitle: "Terms of Use | Nyay Dwaar",
    seoDescription: "Terms and conditions governing use of the Nyay Dwaar website and digital services.",
    needsLegalReview: true,
    sortOrder: 6,
    bodyMarkdown: `> **Draft Notice — Counsel Verification Required:** Confirm legal entity name, governing city for jurisdiction, and finalised commercial consultation/refund clauses prior to launch.\n\n## 1. Informational Nature\nContent published on Nyay Dwaar is general educational information about Indian legal frameworks and practice procedures. Reading pages on this site, submitting an enquiry form, or booking an initial slot does not by itself constitute legal advice or establish an advocate-client relationship until formally accepted in writing.\n\n## 2. Acceptable Use\nUsers agree not to submit unlawful, defamatory, misleading, or malicious files, attempt unauthorised access to administrative endpoints, circumvent rate limits, or scrape protected records.\n\n## 3. Intellectual Property\nOriginal editorial prose, bespoke visual assets, layout systems, and brand emblems remain the property of Nyay Dwaar or their respective creators/licensors, as documented in the platform Asset Manifest.\n\n## 4. Appointment & Fee Terms\nConsultation availability is subject to confirmation. Paid consultation checkouts remain **disabled or in sandbox mode** until the organisation activates approved commercial terms and refund rules. Refund/cancellation requests must reference the unique booking reference number.\n\n## 5. Governing Law\nThese Terms are governed by the laws of India. Jurisdiction city: **[PLACEHOLDER: Confirmed Jurisdiction City]**.`,
  },
  {
    slug: "disclaimer",
    title: "Legal Disclaimer & Bar Council Notice",
    subtitle: "Compliance statement pursuant to Rule 36 of the Bar Council of India Rules.",
    seoTitle: "Legal Disclaimer | Nyay Dwaar",
    seoDescription: "Bar Council of India Rule 36 informational notice and general legal disclaimer for Nyay Dwaar.",
    needsLegalReview: true,
    sortOrder: 7,
    bodyMarkdown: `## Bar Council of India Rule 36 Notice\n\nUnder the rules of the **Bar Council of India** (Chapter II, Part VI, Rule 36, including the website proviso and subsequent circulars), advocates are prohibited from soliciting work or advertising, directly or indirectly.\n\nBy accessing Nyay Dwaar, you acknowledge that:\n1. You are seeking factual information about Nyay Dwaar, its broad practice areas, and general Indian legal procedures of your own accord.\n2. There has been no solicitation, personal communication, invitation, or inducement of any kind from Nyay Dwaar or its members to create an advocate-client relationship.\n3. Any educational article or service summary is provided strictly for general awareness and does **not** constitute legal opinion or legal advice.\n4. Statutory references — including transitional provisions for the Bharatiya Nyaya Sanhita (BNS), Bharatiya Nagarik Suraksha Sanhita (BNSS), and Bharatiya Sakshya Adhiniyam (BSA) effective 1 July 2024 — may be amended by Parliament, delegated rules, or judicial interpretation. Verify current applicability with an enrolled advocate before acting.\n5. Unilateral submission of confidential information through an initial enquiry form does not create privilege or fiduciary engagement. Please share only brief, non-sensitive context until formal engagement is confirmed.\n6. **Placeholder Notice:** During pre-launch staging, unverified organisation details, sample directory slots, and draft templates are explicitly labelled as placeholders pending formal client verification.`,
  },
  {
    slug: "faq",
    title: "Frequently Asked Questions",
    subtitle: "Clear answers on how consultations, enquiries, documents, multilingual reviews, and compliance work on Nyay Dwaar.",
    seoTitle: "FAQs | Nyay Dwaar",
    seoDescription: "Answers to common questions about booking consultations, legal disclaimers, fees, privacy, and service scope at Nyay Dwaar.",
    needsLegalReview: true,
    sortOrder: 8,
    bodyMarkdown: "Explore practical questions about using Nyay Dwaar below. Service-specific FAQs also appear directly inside each of the 35 individual practice area pages.",
  },
  {
    slug: "contact",
    title: "Contact Nyay Dwaar",
    subtitle: "Submit a structured enquiry directly through our secure backend — every submission issues a tracked reference number.",
    seoTitle: "Contact Us | Nyay Dwaar",
    seoDescription: "Send a confidential enquiry to Nyay Dwaar through our validated backend contact system.",
    needsLegalReview: false,
    sortOrder: 9,
    bodyMarkdown: "Please avoid uploading or pasting highly sensitive original records, passwords, or bank credentials in an initial contact message. Share a brief factual summary and your preferred method of response.",
  },
];

const NAV_ITEMS = [
  { menu: "HEADER", label: "Services", href: "/services", sortOrder: 1 },
  { menu: "HEADER", label: "Approach", href: "/philosophy", sortOrder: 2 },
  { menu: "HEADER", label: "Advocates", href: "/team", sortOrder: 3 },
  { menu: "HEADER", label: "Knowledge", href: "/knowledge", sortOrder: 4 },
  { menu: "HEADER", label: "About", href: "/about", sortOrder: 5 },
  { menu: "HEADER", label: "Careers", href: "/careers", sortOrder: 6 },
  { menu: "HEADER", label: "Contact", href: "/contact", sortOrder: 7 },
  { menu: "FOOTER_PRACTICE", label: "All 35 Legal Services", href: "/services", sortOrder: 1 },
  { menu: "FOOTER_PRACTICE", label: "Civil Law Services", href: "/services/civil-law-services", sortOrder: 2 },
  { menu: "FOOTER_PRACTICE", label: "Criminal Law Services", href: "/services/criminal-law-services", sortOrder: 3 },
  { menu: "FOOTER_PRACTICE", label: "Property & Real Estate", href: "/services/property-and-real-estate-law", sortOrder: 4 },
  { menu: "FOOTER_PRACTICE", label: "Family & Matrimonial", href: "/services/family-and-matrimonial-law", sortOrder: 5 },
  { menu: "FOOTER_PRACTICE", label: "Corporate & Business", href: "/services/corporate-and-business-law", sortOrder: 6 },
  { menu: "FOOTER_CHAMBERS", label: "About Nyay Dwaar", href: "/about", sortOrder: 1 },
  { menu: "FOOTER_CHAMBERS", label: "Philosophy & Approach", href: "/philosophy", sortOrder: 2 },
  { menu: "FOOTER_CHAMBERS", label: "Principles of Engagement", href: "/why-choose-us", sortOrder: 3 },
  { menu: "FOOTER_CHAMBERS", label: "Advocates Directory", href: "/team", sortOrder: 4 },
  { menu: "FOOTER_CHAMBERS", label: "Knowledge Centre", href: "/knowledge", sortOrder: 5 },
  { menu: "FOOTER_CHAMBERS", label: "Careers & Internships", href: "/careers", sortOrder: 6 },
  { menu: "FOOTER_LEGAL", label: "Book Consultation", href: "/consultations", sortOrder: 1 },
  { menu: "FOOTER_LEGAL", label: "Online Consultation", href: "/online-consultation", sortOrder: 2 },
  { menu: "FOOTER_LEGAL", label: "Frequently Asked Questions", href: "/faq", sortOrder: 3 },
  { menu: "FOOTER_LEGAL", label: "Privacy Policy", href: "/privacy-policy", sortOrder: 4 },
  { menu: "FOOTER_LEGAL", label: "Terms of Use", href: "/terms", sortOrder: 5 },
  { menu: "FOOTER_LEGAL", label: "Legal Disclaimer (BCI)", href: "/disclaimer", sortOrder: 6 },
];

const MEDIA_ASSETS = [
  { filename: "nyay-dwaar-mark.svg", storageKey: "builtin-mark", mimeType: "image/svg+xml", sizeBytes: 1200, altText: "Nyay Dwaar architectural doorway emblem", category: "BRAND", publicUrl: "/images/nyay-dwaar-mark.svg", licenseNote: "Original bespoke vector emblem created for Nyay Dwaar — replaceable via Admin Settings." },
  { filename: "hero-dwaar-courtyard.jpg", storageKey: "builtin-hero", mimeType: "image/jpeg", sizeBytes: 682000, width: 1408, height: 768, altText: "Sunlit sandstone gateway portal opening onto a quiet courtyard", category: "HERO", publicUrl: "/images/hero-dwaar-courtyard.jpg", licenseNote: "Original AI-generated architectural artwork — no people, no third-party trademarks." },
  { filename: "pillars-litigation-hall.jpg", storageKey: "builtin-litigation", mimeType: "image/jpeg", sizeBytes: 680000, width: 1280, height: 960, altText: "Modern pale sandstone colonnade with geometric afternoon light", category: "SERVICE", publicUrl: "/images/pillars-litigation-hall.jpg", licenseNote: "Original AI-generated architectural artwork." },
  { filename: "pillars-archives-desk.jpg", storageKey: "builtin-archives", mimeType: "image/jpeg", sizeBytes: 643000, width: 1280, height: 960, altText: "Linen-bound archival volumes with oxblood bookmark ribbons and bronze pen on slate", category: "SERVICE", publicUrl: "/images/pillars-archives-desk.jpg", licenseNote: "Original AI-generated editorial still-life artwork." },
  { filename: "pillars-mediation-pavilion.jpg", storageKey: "builtin-mediation", mimeType: "image/jpeg", sizeBytes: 831000, width: 1280, height: 960, altText: "Serene travertine courtyard pavilion overlooking a quiet reflecting pool", category: "SERVICE", publicUrl: "/images/pillars-mediation-pavilion.jpg", licenseNote: "Original AI-generated architectural artwork." },
  { filename: "about-library-atrium.jpg", storageKey: "builtin-library", mimeType: "image/jpeg", sizeBytes: 803000, width: 1408, height: 768, altText: "Double-height sandstone and smoked teak private law library atrium", category: "EDITORIAL", publicUrl: "/images/about-library-atrium.jpg", licenseNote: "Original AI-generated architectural artwork." },
  { filename: "knowledge-editorial-stone.jpg", storageKey: "builtin-knowledge", mimeType: "image/jpeg", sizeBytes: 656000, width: 1408, height: 768, altText: "Stacked travertine limestone slabs bisected by a slender bronze datum line", category: "EDITORIAL", publicUrl: "/images/knowledge-editorial-stone.jpg", licenseNote: "Original AI-generated editorial artwork." },
  { filename: "corporate-travertine-stair.jpg", storageKey: "builtin-corporate", mimeType: "image/jpeg", sizeBytes: 629000, width: 1280, height: 960, altText: "Minimalist sandstone and dark basalt architectural staircase", category: "SERVICE", publicUrl: "/images/corporate-travertine-stair.jpg", licenseNote: "Original AI-generated architectural artwork." },
];

const ARTICLE_CATEGORIES = [
  { slug: "statutory-updates", name: "Statutory Updates", description: "Transitional analyses of newly enacted and notified Indian legislation." },
  { slug: "procedural-guides", name: "Procedural Guides", description: "Step-by-step plain-language explanations of common legal workflows." },
  { slug: "property-succession", name: "Property & Succession", description: "Educational notes on conveyancing, mutation, Wills, and nominations." },
  { slug: "digital-and-business", name: "Digital & Business Law", description: "Privacy, contracts, electronic evidence, and commercial dispute notes." },
];

const ARTICLES_SEED = [
  {
    slug: "understanding-bns-bnss-bsa-transition-india",
    title: "BNS, BNSS & BSA Effective 1 July 2024: Navigating India's Transitional Criminal Law Framework",
    categorySlug: "statutory-updates",
    kind: "LEGAL_UPDATE",
    isFeatured: true,
    readingMinutes: 6,
    tags: ["BNS", "BNSS", "BSA", "Criminal Law", "Transitional Rules"],
    relatedServiceSlugs: ["criminal-law-services", "cyber-crime-cases", "legal-research"],
    coverImageUrl: "/images/knowledge-editorial-stone.jpg",
    excerpt: "How the three criminal statutes effective 1 July 2024 interact with earlier IPC, CrPC, and Indian Evidence Act proceedings—and why verifying the date of registration comes first.",
    contentMarkdown: `## Overview\n\nOn **1 July 2024**, three foundational statutes took effect across India (subject to the notified abeyance of Section 106(2) of the BNS):\n\n- **Bharatiya Nyaya Sanhita, 2023 (BNS)** replacing the Indian Penal Code, 1860.\n- **Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)** replacing the Code of Criminal Procedure, 1973.\n- **Bharatiya Sakshya Adhiniyam, 2023 (BSA)** replacing the Indian Evidence Act, 1872.\n\n## Why Dual-Regime Awareness Remains Essential\n\nLegal disputes do not reset overnight. Cases, investigations, and trials instituted *before* 1 July 2024 generally continue under savings provisions referencing the legacy codes, while new offences and registrations from that date onward proceed under BNS, BNSS, and BSA.\n\n## Notable Procedural Highlights\n\n1. **Statutory Zero FIR & e-Registration:** Formalising registration regardless of territorial jurisdiction, subject to prompt transfer.\n2. **Electronic Summons & Audio-Video Recording:** BNSS codifies electronic communication for certain processes and videography requirements during specified searches.\n3. **Section 63 BSA Electronic Records:** Carries forward and tightens certificate requirements (previously Section 65B of the Evidence Act) for messages, CCTV footage, emails, and call records.\n\n> *Educational note pending advocate verification. Always confirm specific section mapping and transitional High Court rulings for your matter's exact date.*`,
  },
  {
    slug: "dpdp-act-2023-and-rules-2025-phased-readiness",
    title: "DPDP Act 2023 & DPDP Rules 2025: Understanding India's Phased Privacy Timeline",
    categorySlug: "digital-and-business",
    kind: "LEGAL_UPDATE",
    isFeatured: true,
    readingMinutes: 5,
    tags: ["DPDP Act", "Privacy", "Compliance", "Digital Law"],
    relatedServiceSlugs: ["corporate-and-business-law", "cyber-crime-cases", "agreement-drafting"],
    coverImageUrl: "/images/about-library-atrium.jpg",
    excerpt: "A plain-language overview of what India's November 2025 notification of the DPDP Rules set in motion, and how legacy SPDI rules operate alongside the phased rollout.",
    contentMarkdown: `## From Act to Operational Rules\n\nFollowing Presidential assent to the **Digital Personal Data Protection Act, 2023**, the Central Government notified the **DPDP Rules, 2025** in November 2025—triggering an eighteen-month phased compliance runway extending into 2027.\n\n## Key Practical Considerations for Organisations\n\n- **Coexisting Legacy Duties:** Until full repeal provisions take effect, organisations handling sensitive personal data remain mindful of Section 43A of the Information Technology Act, 2000 and the SPDI Rules.\n- **Data Minimisation:** Collect only the personal details strictly necessary for a stated lawful purpose.\n- **Clear Itemised Notices:** Inform individuals transparently about what is collected, why, retention duration, and how to withdraw consent or raise grievances.\n- **Security Safeguards:** Encryption, role-based access control, audit logging, and private document isolation are foundational—not optional add-ons.\n\n> *Note: Commencement dates and Significant Data Fiduciary notifications continue to evolve. Have appointed counsel verify current MeitY/Data Protection Board notifications before publishing final compliance representations.*`,
  },
  {
    slug: "cheque-dishonour-section-138-timeline-checklist",
    title: "Section 138 NI Act Timeline Checklist: Common Procedural Pitfalls to Avoid",
    categorySlug: "procedural-guides",
    kind: "GUIDE",
    isFeatured: false,
    readingMinutes: 5,
    tags: ["Cheque Bounce", "NI Act", "Limitation", "Litigation"],
    relatedServiceSlugs: ["cheque-bounce-cases", "legal-notice-drafting", "loan-recovery-matters"],
    coverImageUrl: "/images/pillars-litigation-hall.jpg",
    excerpt: "Missing a single statutory window—30 days, 15 days, or one month—can undermine a dishonour-of-cheque complaint. Review the sequence carefully.",
    contentMarkdown: `## Why Sequence Matters\n\nProceedings under **Section 138 of the Negotiable Instruments Act, 1881** hinge on strict statutory deadlines rather than informal assurances:\n\n1. **Presentation Validity:** Present the cheque within its validity period (generally three months from the date written on the instrument).\n2. **30-Day Notice Window:** Upon receiving the bank's return memo, issue a written statutory demand notice within **30 days**.\n3. **15-Day Cure Period:** The drawer receives **15 days** from receipt of the notice to make payment.\n4. **1-Month Filing Window:** If payment remains unpaid, the complaint must normally be instituted within **one month** following expiry of the 15-day period (subject to judicial condonation only upon sufficient cause).\n\n## Preserve Primary Proof\n\nKeep the original dishonoured cheque, stamped bank memo, signed notice copy, postal booking receipts, and tracking confirmation intact. Screenshots of WhatsApp messages alone rarely substitute for foundational statutory documentation.`,
  },
  {
    slug: "property-title-verification-vs-mutation-india",
    title: "Registered Sale Deed vs Revenue Mutation: What Actually Establishes Clear Property Title?",
    categorySlug: "property-succession",
    kind: "EDUCATIONAL",
    isFeatured: false,
    readingMinutes: 6,
    tags: ["Property", "Title Search", "Mutation", "Real Estate"],
    relatedServiceSlugs: ["property-and-real-estate-law", "document-verification", "revenue-court-matters"],
    coverImageUrl: "/images/hero-dwaar-courtyard.jpg",
    excerpt: "Understanding why mutation entries, encumbrance certificates, and 30-year title chains serve distinct legal functions when evaluating Indian real estate.",
    contentMarkdown: `## A Persistent Misconception\n\nHomebuyers and heirs frequently assume that a single document—whether a municipal tax receipt, revenue mutation (*Intqal / Dakhil Kharij*), or even the most recent registered Sale Deed—proves unencumbered ownership.\n\n## How Each Record Fits Together\n\n- **Chain of Registered Conveyances:** Demonstrates how ownership lawfully moved from prior sellers to the present holder over decades.\n- **Encumbrance Certificate (EC):** Flags registered mortgages, charges, or transfers recorded at the Sub-Registrar office—though it cannot detect unrecorded private disputes or oral claims.\n- **Revenue / Municipal Mutation:** Updates fiscal/tax records for revenue collection. Courts repeatedly affirm that mutation *reflects* records for tax purposes rather than conferring or extinguishing absolute title.\n- **Statutory & Land-Use Approvals:** Confirms sanctioned plans, occupancy certificates, RERA filings (for covered projects), and agricultural conversion orders where applicable.`,
  },
  {
    slug: "mediation-act-2023-and-commercial-adr",
    title: "Structured Dispute Resolution: How Arbitration & the Mediation Act 2023 Fit Together",
    categorySlug: "statutory-updates",
    kind: "GUIDE",
    isFeatured: false,
    readingMinutes: 5,
    tags: ["Mediation", "Arbitration", "ADR", "Commercial"],
    relatedServiceSlugs: ["arbitration-and-mediation", "corporate-and-business-law", "agreement-drafting"],
    coverImageUrl: "/images/pillars-mediation-pavilion.jpg",
    excerpt: "Distinguishing confidential interest-based mediation from binding adjudicative arbitration when drafting contracts or managing business disagreements.",
    contentMarkdown: `## Choosing the Right Pathway\n\nParties often conflate mediation and arbitration under the umbrella term ADR, yet the two operate differently:\n\n- **Mediation** is facilitated negotiation led by a neutral mediator who helps parties reach a mutually acceptable settlement without imposing an order. India's **Mediation Act, 2023** (with partial commencement notifications starting October 2023) provides statutory recognition to mediated settlement agreements alongside existing Commercial Courts Act Section 12A pre-institution mediation rules.\n- **Arbitration** under the **Arbitration and Conciliation Act, 1996** is a private adjudication resulting in a binding award enforceable much like a civil court decree, subject only to narrow Section 34 challenge grounds.\n\nMany commercial contracts therefore pair a time-bound mediation escalation step with a clear fallback arbitration seat and governing law.`,
  },
  {
    slug: "will-vs-bank-nomination-indian-succession",
    title: "Nomination Is Not Inheritance: Aligning Bank Nominations With a Valid Will",
    categorySlug: "property-succession",
    kind: "EDUCATIONAL",
    isFeatured: false,
    readingMinutes: 4,
    tags: ["Will Drafting", "Succession", "Nomination", "Family"],
    relatedServiceSlugs: ["will-drafting", "family-and-matrimonial-law", "legal-documentation"],
    coverImageUrl: "/images/pillars-archives-desk.jpg",
    excerpt: "Why adding a nominee to bank accounts, fixed deposits, or demat holdings does not replace thoughtful succession planning under Indian law.",
    contentMarkdown: `## Custodian vs Beneficial Owner\n\nA common misconception in estate planning is assuming that naming a spouse, child, or sibling as "nominee" on a bank account automatically makes that person the sole legal owner after death.\n\nUnder well-settled Indian jurisprudence, a nominee generally receives funds as a **trustee / custodian** to give the institution a valid discharge—remaining legally accountable to distribute assets according to applicable succession law or a valid **Will** (subject to specific statutory exceptions such as certain provisions governing shares/insurance beneficial nominees enacted under distinct amendments).\n\n## Practical Steps\n\n1. Distinguish self-acquired assets from ancestral/coparcenary property.\n2. Execute clear written testamentary wishes attested by **two independent witnesses** under Section 63 of the Indian Succession Act, 1925.\n3. Periodically review nominations and Wills together after marriage, births, property sales, or bereavement.`,
  },
];

const TEAM_SLOTS = [
  {
    slug: "founding-counsel-slot",
    fullName: "Founding Counsel [Placeholder Slot]",
    roleType: "FOUNDER",
    designation: "Founder & Principal Counsel — Verification Pending",
    qualifications: "[PLACEHOLDER: LL.B. / LL.M. & Bar Qualifications]",
    enrolmentNumber: "[PENDING: State Bar Council Enrolment No.]",
    barAssociation: "[PENDING: Bar Association Membership]",
    experienceSummary: "Profile details withheld pending client verification and Bar Council Rule 36 approval.",
    languagesJson: JSON.stringify(["English", "Hindi", "Punjabi"]),
    biography: "This dignified directory slot is reserved for Nyay Dwaar's confirmed Founder / Principal Counsel. No fictional biography, photograph, or credential has been published.",
    isProvisional: true,
    isVerified: false,
    isPublished: false,
    showAsSlotOnSite: true,
    consultationActive: true,
    sortOrder: 1,
    categorySlugs: ["litigation-dispute-resolution", "property-family-succession"],
  },
  {
    slug: "litigation-counsel-slot",
    fullName: "Litigation & Dispute Counsel [Placeholder Slot]",
    roleType: "PARTNER",
    designation: "Civil, Criminal & Tribunal Practice — Verification Pending",
    qualifications: "[PLACEHOLDER: Academic & Enrolment Details]",
    enrolmentNumber: "[PENDING: State Bar Council Enrolment No.]",
    barAssociation: "[PENDING: Court Practice Jurisdiction]",
    experienceSummary: "Profile details withheld pending verified advocate onboarding.",
    languagesJson: JSON.stringify(["English", "Hindi"]),
    biography: "Reserved slot for verified litigation counsel handling civil, criminal (BNS/BNSS/BSA), consumer, and arbitration matters.",
    isProvisional: true,
    isVerified: false,
    isPublished: false,
    showAsSlotOnSite: true,
    consultationActive: true,
    sortOrder: 2,
    categorySlugs: ["litigation-dispute-resolution"],
  },
  {
    slug: "advisory-corporate-slot",
    fullName: "Corporate & Tax Counsel [Placeholder Slot]",
    roleType: "ADVOCATE",
    designation: "Commercial, Tax & Digital Law — Verification Pending",
    qualifications: "[PLACEHOLDER: Academic & Enrolment Details]",
    enrolmentNumber: "[PENDING: State Bar Council Enrolment No.]",
    barAssociation: "[PENDING: Bar Association Membership]",
    experienceSummary: "Profile details withheld pending verified advocate onboarding.",
    languagesJson: JSON.stringify(["English", "Hindi"]),
    biography: "Reserved slot for verified counsel advising on agreements, corporate governance, GST, income tax, cyber law, and IP matters.",
    isProvisional: true,
    isVerified: false,
    isPublished: false,
    showAsSlotOnSite: true,
    consultationActive: true,
    sortOrder: 3,
    categorySlugs: ["corporate-tax-financial-cyber", "drafting-documentation-advisory"],
  },
  {
    slug: "property-family-slot",
    fullName: "Property & Family Counsel [Placeholder Slot]",
    roleType: "CONSULTANT",
    designation: "Conveyancing, Revenue & Succession — Verification Pending",
    qualifications: "[PLACEHOLDER: Academic & Enrolment Details]",
    enrolmentNumber: "[PENDING: State Bar Council Enrolment No.]",
    barAssociation: "[PENDING: Bar Association Membership]",
    experienceSummary: "Profile details withheld pending verified advocate onboarding.",
    languagesJson: JSON.stringify(["English", "Hindi", "Punjabi"]),
    biography: "Reserved slot for verified counsel focusing on property verification, RERA, revenue courts, matrimonial matters, and Will drafting.",
    isProvisional: true,
    isVerified: false,
    isPublished: false,
    showAsSlotOnSite: true,
    consultationActive: true,
    sortOrder: 4,
    categorySlugs: ["property-family-succession", "drafting-documentation-advisory"],
  },
];

const GENERAL_FAQS = [
  { scope: "CONSULTATION", question: "How do I book an online or in-person consultation?", answer: "Visit Book Consultation, select a practice area, choose Online or In-Person mode, pick an available date and time slot, and submit your request. Every confirmed booking generates a unique reference number and cancellation token.", sortOrder: 1 },
  { scope: "CONSULTATION", question: "Can I cancel or reschedule a scheduled appointment?", answer: "Yes. Use the reference number and cancellation link provided upon booking confirmation, or contact the chambers administrator directly to reschedule within the configured advance window.", sortOrder: 2 },
  { scope: "COMPLIANCE", question: "Does reading Nyay Dwaar or submitting an enquiry create an advocate-client relationship?", answer: "No. In keeping with Bar Council of India Rule 36 and professional conduct principles, website content is strictly informational. A formal engagement begins only upon mutual written acceptance.", sortOrder: 3 },
  { scope: "COMPLIANCE", question: "Why are certain addresses, phone numbers, and team bios marked as placeholders?", answer: "Nyay Dwaar never invents lawyer identities, credentials, testimonials, or contact details. Every unavailable client-specific fact remains visibly marked until the organisation verifies and publishes it from the Admin Panel.", sortOrder: 4 },
  { scope: "GENERAL", question: "Are consultation payments charged online right now?", answer: "Online payment collection stays disabled or in sandbox test mode until the organisation supplies approved payment-provider credentials, confirms commercial terms, and completes compliance review.", sortOrder: 5 },
  { scope: "GENERAL", question: "In which languages is the platform available?", answer: "The interface and foundational service summaries support English, Hindi (हिन्दी), and Punjabi (ਪੰਜਾਬੀ). Substantive legal translations carry explicit review statuses in the admin panel so unapproved drafts are never mistaken for counsel-approved text.", sortOrder: 6 },
];

async function main() {
  console.log("Seeding Nyay Dwaar database...");

  // 1. Permissions & Roles
  const permMap = new Map<string, string>();
  for (const p of PERMISSIONS) {
    const rec = await prisma.permission.upsert({
      where: { key: p.key },
      update: { label: p.label, group: p.group },
      create: p,
    });
    permMap.set(p.key, rec.id);
  }

  for (const r of ROLE_DEFS) {
    const role = await prisma.role.upsert({
      where: { key: r.key },
      update: { name: r.name, description: r.description },
      create: { key: r.key, name: r.name, description: r.description, isSystem: true },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const pk of r.perms) {
      const pid = permMap.get(pk);
      if (pid) {
        await prisma.rolePermission.create({ data: { roleId: role.id, permissionId: pid } });
      }
    }
  }

  // 2. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "Nyay Dwaar",
      paymentMode: process.env.PAYMENT_PROVIDER_DEFAULT === "SANDBOX" ? "SANDBOX" : "DISABLED",
    },
  });

  // 3. Setup Checklist
  for (const item of CHECKLIST_ITEMS) {
    await prisma.setupChecklistItem.upsert({
      where: { key: item.key },
      update: { title: item.title, description: item.description, category: item.category, adminRoute: item.adminRoute, sortOrder: item.sortOrder },
      create: item,
    });
  }

  // 4. Provisional Office Location (unpublished)
  const existingLoc = await prisma.officeLocation.count();
  if (existingLoc === 0) {
    await prisma.officeLocation.create({
      data: {
        label: "Primary Chambers [Placeholder]",
        city: "[City Pending]",
        state: "[State Pending]",
        addressLine: "[PLACEHOLDER: Confirmed Street Address, Floor & Landmark Pending Verification]",
        postalCode: "000000",
        phone: "[PLACEHOLDER: +91 XXXXX XXXXX]",
        email: "[PLACEHOLDER: chambers@domain-pending]",
        hours: "Mon–Sat · Hours Pending Confirmation",
        isPlaceholder: true,
        isPublished: false,
        isPrimary: true,
        sortOrder: 1,
      },
    });
  }

  // 5. Media Assets
  for (const m of MEDIA_ASSETS) {
    await prisma.mediaAsset.upsert({
      where: { storageKey: m.storageKey },
      update: { publicUrl: m.publicUrl, altText: m.altText, licenseNote: m.licenseNote },
      create: { ...m, originSource: "GENERATED_ORIGINAL", isProvisional: true },
    });
  }

  // 6. Core Pages
  for (const pg of CORE_PAGES) {
    await prisma.page.upsert({
      where: { slug: pg.slug },
      update: { title: pg.title, subtitle: pg.subtitle, seoTitle: pg.seoTitle, seoDescription: pg.seoDescription },
      create: { ...pg, status: "PUBLISHED" },
    });
  }

  // 7. Navigation Items
  const navCount = await prisma.navigationItem.count();
  if (navCount === 0) {
    await prisma.navigationItem.createMany({ data: NAV_ITEMS });
  }

  // 8. Service Categories + All 35 Legal Services + Service FAQs + HI/PA Draft Translations
  const catMap = new Map<string, string>();
  for (const cat of SERVICE_CATEGORIES_SEED) {
    const rec = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, editorialImage: cat.editorialImage, sortOrder: cat.sortOrder },
      create: cat,
    });
    catMap.set(cat.slug, rec.id);
  }

  const serviceIdByCat = new Map<string, string[]>();
  for (let idx = 0; idx < ALL_SERVICES.length; idx++) {
    const svc = ALL_SERVICES[idx];
    const categoryId = catMap.get(svc.categorySlug)!;
    const record = await prisma.legalService.upsert({
      where: { slug: svc.slug },
      update: {
        code: svc.code,
        title: svc.title,
        shortSummary: svc.shortSummary,
        overview: svc.overview,
        categoryId,
        layoutVariant: svc.layoutVariant,
        scopeItemsJson: JSON.stringify(svc.scopeItems),
        situationsJson: JSON.stringify(svc.situations),
        processStepsJson: JSON.stringify(svc.processSteps),
        documentsJson: JSON.stringify(svc.documents),
        statutesJson: JSON.stringify(svc.statutes),
        jurisdictionNote: svc.jurisdictionNote,
        relatedSlugsJson: JSON.stringify(svc.relatedSlugs),
        heroImageUrl: svc.heroImageUrl,
        isFeatured: svc.isFeatured,
        sortOrder: idx + 1,
      },
      create: {
        code: svc.code,
        slug: svc.slug,
        title: svc.title,
        shortSummary: svc.shortSummary,
        overview: svc.overview,
        categoryId,
        layoutVariant: svc.layoutVariant,
        scopeItemsJson: JSON.stringify(svc.scopeItems),
        situationsJson: JSON.stringify(svc.situations),
        processStepsJson: JSON.stringify(svc.processSteps),
        documentsJson: JSON.stringify(svc.documents),
        statutesJson: JSON.stringify(svc.statutes),
        jurisdictionNote: svc.jurisdictionNote,
        relatedSlugsJson: JSON.stringify(svc.relatedSlugs),
        heroImageUrl: svc.heroImageUrl,
        isFeatured: svc.isFeatured,
        status: "PUBLISHED",
        needsLegalReview: true,
        seoTitle: `${svc.title} | Nyay Dwaar`,
        seoDescription: svc.shortSummary,
        sortOrder: idx + 1,
      },
    });

    const list = serviceIdByCat.get(svc.categorySlug) ?? [];
    list.push(record.id);
    serviceIdByCat.set(svc.categorySlug, list);

    // Ensure service FAQs exist
    const faqExists = await prisma.faq.count({ where: { serviceId: record.id } });
    if (faqExists === 0) {
      for (let f = 0; f < svc.faqs.length; f++) {
        await prisma.faq.create({
          data: {
            serviceId: record.id,
            scope: "SERVICE",
            question: svc.faqs[f].question,
            answer: svc.faqs[f].answer,
            sortOrder: f + 1,
            isPublished: true,
            needsLegalReview: true,
          },
        });
      }
    }

    // Seed HI / PA draft translations marked DRAFT_PENDING_REVIEW
    if (svc.hi) {
      await prisma.translation.upsert({
        where: { entityType_entityId_locale_fieldKey: { entityType: "SERVICE", entityId: record.id, locale: "hi", fieldKey: "title" } },
        update: {},
        create: { entityType: "SERVICE", entityId: record.id, locale: "hi", fieldKey: "title", value: svc.hi.title, status: "DRAFT_PENDING_REVIEW" },
      });
      await prisma.translation.upsert({
        where: { entityType_entityId_locale_fieldKey: { entityType: "SERVICE", entityId: record.id, locale: "hi", fieldKey: "shortSummary" } },
        update: {},
        create: { entityType: "SERVICE", entityId: record.id, locale: "hi", fieldKey: "shortSummary", value: svc.hi.shortSummary, status: "DRAFT_PENDING_REVIEW" },
      });
    }
    if (svc.pa) {
      await prisma.translation.upsert({
        where: { entityType_entityId_locale_fieldKey: { entityType: "SERVICE", entityId: record.id, locale: "pa", fieldKey: "title" } },
        update: {},
        create: { entityType: "SERVICE", entityId: record.id, locale: "pa", fieldKey: "title", value: svc.pa.title, status: "DRAFT_PENDING_REVIEW" },
      });
      await prisma.translation.upsert({
        where: { entityType_entityId_locale_fieldKey: { entityType: "SERVICE", entityId: record.id, locale: "pa", fieldKey: "shortSummary" } },
        update: {},
        create: { entityType: "SERVICE", entityId: record.id, locale: "pa", fieldKey: "shortSummary", value: svc.pa.shortSummary, status: "DRAFT_PENDING_REVIEW" },
      });
    }
  }

  // 9. General FAQs
  const generalFaqCount = await prisma.faq.count({ where: { serviceId: null } });
  if (generalFaqCount === 0) {
    await prisma.faq.createMany({ data: GENERAL_FAQS.map((f) => ({ ...f, isPublished: true, needsLegalReview: true })) });
  }

  // 10. Provisional Team Slots
  for (const t of TEAM_SLOTS) {
    const { categorySlugs, ...data } = t;
    const adv = await prisma.advocate.upsert({
      where: { slug: t.slug },
      update: {},
      create: data,
    });
    const relCount = await prisma.advocateService.count({ where: { advocateId: adv.id } });
    if (relCount === 0) {
      for (const cs of categorySlugs) {
        const ids = serviceIdByCat.get(cs) ?? [];
        for (const sid of ids.slice(0, 6)) {
          await prisma.advocateService.upsert({
            where: { advocateId_serviceId: { advocateId: adv.id, serviceId: sid } },
            update: {},
            create: { advocateId: adv.id, serviceId: sid },
          });
        }
      }
    }
  }

  // 11. Article Categories & Articles
  const artCatMap = new Map<string, string>();
  for (const ac of ARTICLE_CATEGORIES) {
    const rec = await prisma.articleCategory.upsert({
      where: { slug: ac.slug },
      update: { name: ac.name, description: ac.description },
      create: ac,
    });
    artCatMap.set(ac.slug, rec.id);
  }

  for (let i = 0; i < ARTICLES_SEED.length; i++) {
    const a = ARTICLES_SEED[i];
    await prisma.article.upsert({
      where: { slug: a.slug },
      update: {},
      create: {
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        contentMarkdown: a.contentMarkdown,
        kind: a.kind,
        categoryId: artCatMap.get(a.categorySlug)!,
        tagsJson: JSON.stringify(a.tags),
        relatedServiceSlugsJson: JSON.stringify(a.relatedServiceSlugs),
        coverImageUrl: a.coverImageUrl,
        readingMinutes: a.readingMinutes,
        status: "PUBLISHED",
        isFeatured: a.isFeatured,
        needsLegalReview: true,
        publishedAt: new Date(Date.now() - (i + 1) * 86400000 * 7),
        seoTitle: `${a.title} | Nyay Dwaar Knowledge Centre`,
        seoDescription: a.excerpt,
      },
    });
  }

  // 12. Default Availability Rules (Mon–Sat 10:00–17:30 IST, 45-min slots)
  const availCount = await prisma.availabilityRule.count();
  if (availCount === 0) {
    for (const dayOfWeek of [1, 2, 3, 4, 5, 6]) {
      await prisma.availabilityRule.create({
        data: {
          dayOfWeek,
          startTime: "10:00",
          endTime: dayOfWeek === 6 ? "14:00" : "17:30",
          slotMinutes: 45,
          mode: "HYBRID",
          isActive: true,
        },
      });
    }
  }

  // 13. Draft Placeholder Career Templates (NEVER published as live fake vacancies!)
  const careerCount = await prisma.careerOpportunity.count();
  if (careerCount === 0) {
    await prisma.careerOpportunity.createMany({
      data: [
        {
          slug: "associate-advocate-template",
          title: "Associate Advocate — [Template: Unpublished Until Confirmed]",
          department: "Litigation & Dispute Resolution",
          employmentType: "FULL_TIME",
          location: "[PLACEHOLDER: City Pending Confirmation]",
          experienceReq: "Specify required years and Bar enrolment prior to publishing",
          summary: "Draft recruitment template awaiting organisation approval before public listing.",
          description: "Administrators may edit role responsibilities, compensation range, deadline, and publish status from /admin/careers once a genuine vacancy opens.",
          responsibilitiesJson: JSON.stringify(["Drafting pleadings, legal notices, and written submissions", "Conducting primary statutory and precedent research"]),
          requirementsJson: JSON.stringify(["Enrolled with a State Bar Council", "Strong written drafting in English; Hindi/Punjabi advantageous"]),
          isPlaceholder: true,
          status: "DRAFT",
          sortOrder: 1,
        },
        {
          slug: "legal-research-internship-template",
          title: "Legal Research Internship — [Template: Unpublished Until Confirmed]",
          department: "Knowledge & Research",
          employmentType: "INTERNSHIP",
          location: "[PLACEHOLDER: Hybrid / In-Office Pending Confirmation]",
          experienceReq: "Specify eligible law-school semesters prior to publishing",
          summary: "Draft internship template kept hidden from public listings until an official intake opens.",
          description: "Use this structured template to publish seasonal or rolling law-student internships with résumé upload and review status tracking.",
          responsibilitiesJson: JSON.stringify(["Assisting with statutory updates and case-law briefs", "Preparing structured research memoranda under supervision"]),
          requirementsJson: JSON.stringify(["Currently pursuing LL.B. / B.A. LL.B. / LL.M.", "Attention to citation accuracy"]),
          isPlaceholder: true,
          status: "DRAFT",
          sortOrder: 2,
        },
      ],
    });
  }

  console.log(`Seed complete: ${ALL_SERVICES.length} services, ${PERMISSIONS.length} permissions, ${ROLE_DEFS.length} roles, ${ARTICLES_SEED.length} articles.`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
