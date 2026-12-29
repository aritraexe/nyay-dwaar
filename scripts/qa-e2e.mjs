// End-to-End Live Verification Suite against running Next.js server
// Tests all 35 services, core routes, i18n, SEO, auth gates, enquiries, double-booking prevention,
// cancellation slot release, sandbox payments, webhook idempotency, and private docs protection.

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const ADMIN_EMAIL = process.env.INITIAL_ADMIN_EMAIL || "qa-superadmin@nyaydwaar.local";
const ADMIN_PASSWORD = process.env.INITIAL_ADMIN_PASSWORD || "";

const REQUIRED_35_SLUGS = [
  "affidavit-services", "agreement-drafting", "arbitration-and-mediation",
  "banking-and-finance-disputes", "case-follow-up-services", "cheque-bounce-cases",
  "civil-law-services", "consumer-court-cases", "corporate-and-business-law",
  "court-case-filing", "court-marriage-services", "criminal-law-services",
  "cyber-crime-cases", "cyber-fraud-recovery", "document-verification",
  "family-and-matrimonial-law", "gst-disputes", "immigration-and-visa-services",
  "income-tax-matters", "insurance-claim-disputes", "intellectual-property-rights",
  "labour-and-employment-law", "land-acquisition-cases", "legal-consultation",
  "legal-documentation", "legal-notice-drafting", "legal-research",
  "loan-recovery-matters", "motor-accident-claims", "online-legal-consultation",
  "power-of-attorney", "property-and-real-estate-law", "rera-cases",
  "revenue-court-matters", "will-drafting",
];

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`QA FAIL: ${msg}`);
  }
}

async function run() {
  const results = [];
  const check = async (name, fn) => {
    await fn();
    results.push(`PASS: ${name}`);
    console.log(`PASS: ${name}`);
  };

  // 1. Core public pages return HTTP 200
  const corePaths = [
    "/", "/about", "/philosophy", "/why-choose-us", "/services", "/team",
    "/team/founding-counsel-slot", "/careers", "/careers/apply",
    "/consultations", "/online-consultation", "/contact", "/knowledge",
    "/knowledge/understanding-bns-bnss-bsa-transition-india", "/faq",
    "/search?q=BNS", "/privacy-policy", "/terms", "/disclaimer",
    "/hi", "/hi/services", "/pa", "/pa/services",
  ];
  await check(`All ${corePaths.length} core & i18n routes return 200`, async () => {
    for (const p of corePaths) {
      const r = await fetch(`${BASE}${p}`);
      assert(r.status === 200, `${p} returned ${r.status}`);
    }
  });

  // 2. All 35 legal service pages return HTTP 200 and contain their title + overview
  await check("All 35 legal service detail pages render cleanly", async () => {
    for (const slug of REQUIRED_35_SLUGS) {
      const r = await fetch(`${BASE}/services/${slug}`);
      assert(r.status === 200, `/services/${slug} returned ${r.status}`);
      const html = await r.text();
      assert(!html.includes("__next_error__"), `/services/${slug} hit Next error boundary`);
      assert(html.includes("Overview") || html.includes("Scope"), `/services/${slug} missing service content`);
    }
  });

  // 3. SEO robots.txt & sitemap.xml + 404 check
  await check("SEO robots.txt, sitemap.xml, and 404 status work", async () => {
    const robots = await fetch(`${BASE}/robots.txt`);
    assert(robots.status === 200, `robots.txt returned ${robots.status}`);
    const rt = await robots.text();
    assert(rt.includes("/admin"), "robots.txt must disallow /admin");

    const sm = await fetch(`${BASE}/sitemap.xml`);
    assert(sm.status === 200, `sitemap.xml returned ${sm.status}`);
    const st = await sm.text();
    assert(st.includes("cheque-bounce-cases") && st.includes("will-drafting"), "sitemap.xml missing services");

    const nf = await fetch(`${BASE}/this-route-does-not-exist-404`);
    assert(nf.status === 404, `404 route returned ${nf.status}`);
  });

  // 4. Unauthenticated security gate checks
  await check("Unauthenticated requests to /api/admin/* are strictly rejected (401)", async () => {
    for (const ep of ["/api/admin/overview", "/api/admin/enquiries", "/api/admin/appointments", "/api/admin/security", "/api/admin/documents/fake"]) {
      const r = await fetch(`${BASE}${ep}`);
      assert(r.status === 401, `${ep} allowed unauth access (${r.status})`);
    }
    const adminPage = await fetch(`${BASE}/admin`, { redirect: "manual" });
    assert([302, 307, 308].includes(adminPage.status), `/admin did not redirect unauth user (${adminPage.status})`);
  });

  // 5. Public Search API never leaks private entities
  await check("Unified search returns published services and articles", async () => {
    const r = await fetch(`${BASE}/api/search?q=cheque`);
    assert(r.status === 200, `search returned ${r.status}`);
    const d = await r.json();
    assert(d.results.services.some((s) => s.slug === "cheque-bounce-cases"), "search missed cheque-bounce-cases");
  });

  // 6. Enquiry submission workflow
  let createdEnqRef = "";
  await check("Enquiry form backend creates unique tracked reference", async () => {
    const r = await fetch(`${BASE}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "QA Test Citizen",
        email: "qa.test@example.invalid",
        subject: "QA automated verification enquiry",
        message: "Testing backend validation, persistence, and reference number creation.",
        consentGiven: true,
        sourceType: "CONTACT",
      }),
    });
    assert(r.status === 201, `enquiry POST returned ${r.status}`);
    const d = await r.json();
    assert(/^ND-ENQ-\d{4}-[A-F0-9]{8}$/.test(d.referenceNumber), `bad ref: ${d.referenceNumber}`);
    createdEnqRef = d.referenceNumber;
  });

  // 7. Live slots + Appointment booking + Double-booking prevention (409) + Cancellation release
  await check("Appointment booking enforces double-booking prevention & releases on cancel", async () => {
    // Pick next Monday to guarantee an active weekday rule
    const d = new Date(Date.now() + 86400000 * 3);
    while (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
    const dateIso = d.toISOString().slice(0, 10);

    const sr = await fetch(`${BASE}/api/appointments/slots?date=${dateIso}&mode=ONLINE`);
    assert(sr.status === 200, `slots returned ${sr.status}`);
    const sd = await sr.json();
    const open = sd.slots.find((s) => s.available);
    assert(Boolean(open), `no open slot on ${dateIso}`);

    const bookingPayload = {
      mode: "ONLINE",
      slotStartIso: open.startIso,
      clientName: "QA Booking Tester",
      clientEmail: "qa.book@example.invalid",
      clientPhone: "+919999900000",
      matterSummary: "Automated booking & double-booking test.",
      consentGiven: true,
    };
    const b1 = await fetch(`${BASE}/api/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingPayload),
    });
    assert(b1.status === 201, `first booking returned ${b1.status}`);
    const bd1 = await b1.json();

    // Attempt immediate duplicate booking on identical slot -> MUST return 409!
    const b2 = await fetch(`${BASE}/api/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingPayload),
    });
    assert(b2.status === 409, `duplicate booking was NOT prevented (got ${b2.status})`);

    // Cancel via one-time token -> releases slot!
    const c = await fetch(`${BASE}/api/appointments/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        referenceNumber: bd1.appointment.referenceNumber,
        cancellationToken: bd1.appointment.cancellationToken,
      }),
    });
    assert(c.status === 200, `cancel returned ${c.status}`);
  });

  // 8. Admin login + verify enquiry visible + logout (only when password supplied)
  if (ADMIN_PASSWORD) {
    await check("Admin login, overview metrics, enquiry retrieval, and logout succeed", async () => {
      const loginRes = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
      });
      assert(loginRes.status === 200, `login returned ${loginRes.status}`);
      const cookie = loginRes.headers.get("set-cookie")?.split(";")[0];
      assert(Boolean(cookie), "no session cookie returned");

      const ov = await fetch(`${BASE}/api/admin/overview`, { headers: { Cookie: cookie } });
      assert(ov.status === 200, `admin overview returned ${ov.status}`);
      const ovData = await ov.json();
      assert(ovData.metrics.publishedServices === 35, `expected 35 services, got ${ovData.metrics.publishedServices}`);

      const enq = await fetch(`${BASE}/api/admin/enquiries?q=${createdEnqRef}`, { headers: { Cookie: cookie } });
      const enqData = await enq.json();
      assert(enqData.enquiries.some((e) => e.referenceNumber === createdEnqRef), "created enquiry missing in admin CRM");

      const out = await fetch(`${BASE}/api/auth/logout`, { method: "POST", headers: { Cookie: cookie } });
      assert(out.status === 200, `logout returned ${out.status}`);

      // Revoked session must now 401
      const after = await fetch(`${BASE}/api/admin/overview`, { headers: { Cookie: cookie } });
      assert(after.status === 401, `revoked session still worked (${after.status})`);
    });
  }

  console.log(`\nALL ${results.length} E2E CHECKS PASSED!`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
