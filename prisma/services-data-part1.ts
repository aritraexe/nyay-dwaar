export interface ServiceSeedInput {
  code: string;
  slug: string;
  title: string;
  categorySlug: string;
  layoutVariant: "CHAMBER" | "BRIEF" | "PROCEDURAL" | "ADVISORY";
  heroImageUrl: string;
  isFeatured: boolean;
  shortSummary: string;
  overview: string;
  scopeItems: string[];
  situations: string[];
  processSteps: { step: string; title: string; detail: string }[];
  documents: string[];
  statutes: { act: string; note: string; transitionNote?: string }[];
  jurisdictionNote: string;
  relatedSlugs: string[];
  faqs: { question: string; answer: string }[];
  hi?: { title: string; shortSummary: string };
  pa?: { title: string; shortSummary: string };
}

export const SERVICE_CATEGORIES_SEED = [
  {
    slug: "litigation-dispute-resolution",
    name: "Litigation & Dispute Resolution",
    description:
      "Representation and procedural counsel across civil courts, criminal courts, consumer commissions, tribunals, and alternative dispute resolution forums.",
    editorialImage: "/images/pillars-litigation-hall.jpg",
    sortOrder: 1,
  },
  {
    slug: "drafting-documentation-advisory",
    name: "Drafting, Documentation & Counsel",
    description:
      "Structured legal drafting, verification, evidentiary preparation, legal research, and formal consultation services for individuals and institutions.",
    editorialImage: "/images/pillars-archives-desk.jpg",
    sortOrder: 2,
  },
  {
    slug: "property-family-succession",
    name: "Property, Family & Succession",
    description:
      "Thoughtful legal guidance for real estate transactions, revenue courts, RERA disputes, land acquisition, matrimonial matters, and testamentary planning.",
    editorialImage: "/images/pillars-mediation-pavilion.jpg",
    sortOrder: 3,
  },
  {
    slug: "corporate-tax-financial-cyber",
    name: "Corporate, Tax, Financial & Cyber",
    description:
      "Regulatory advisory and dispute assistance covering business contracts, GST, income tax, banking, loan recovery, insurance, IP, labour, and cyber law.",
    editorialImage: "/images/corporate-travertine-stair.jpg",
    sortOrder: 4,
  },
];

export const SERVICES_PART_1: ServiceSeedInput[] = [
  {
    code: "ND-01",
    slug: "affidavit-services",
    title: "Affidavit Services",
    categorySlug: "drafting-documentation-advisory",
    layoutVariant: "PROCEDURAL",
    heroImageUrl: "/images/pillars-archives-desk.jpg",
    isFeatured: false,
    shortSummary:
      "Drafting, review, formatting, and execution guidance for sworn statements required by courts, ministries, universities, and statutory authorities.",
    overview:
      "An affidavit is a written statement of facts affirmed under oath or solemn affirmation before a Notary Public, Oath Commissioner, or Executive Magistrate. Precision matters: an inaccurate recital, missing verification clause, or improper stamp duty can result in rejection by registries or adverse legal consequences. Nyay Dwaar assists clients in structuring clear, fact-specific affidavits aligned with the procedural requirements of the receiving forum.",
    scopeItems: [
      "Court affidavits, counter-affidavits, and supporting verifications",
      "Name-change, correction-of-records, and date-of-birth declarations",
      "Income, address, single-status, and relationship affidavits",
      "Loss-of-document, indemnity, and undertaking statements",
      "Affidavits for passport, visa, university, and embassy filings",
    ],
    situations: [
      "Responding to documentary discrepancies in academic, employment, or identity records",
      "Filing interlocutory applications or pleadings requiring formal verification",
      "Submitting notarised declarations for administrative or consular procedures",
    ],
    processSteps: [
      { step: "01", title: "Fact Verification", detail: "Review of underlying identity documents, notices, or court pleadings so every recital rests on verifiable facts." },
      { step: "02", title: "Structured Drafting", detail: "Preparation of numbered paragraphs distinguishing personal knowledge from information believed to be true." },
      { step: "03", title: "Stamp & Format Check", detail: "Guidance on applicable state non-judicial stamp paper denomination and margin formatting required by the authority." },
      { step: "04", title: "Attestation Guidance", detail: "Direction on execution before a Notary Public, Oath Commissioner, or Magistrate, as required by the specific rule." },
    ],
    documents: [
      "Government-issued photo identification of the deponent",
      "Supporting records substantiating each factual assertion",
      "Any prescribed specimen format issued by the receiving institution",
      "Relevant court case details for judicial affidavits",
    ],
    statutes: [
      { act: "Oaths Act, 1969", note: "Governs solemn affirmations and authority to administer oaths in India." },
      { act: "Code of Civil Procedure, 1908 (Order XIX)", note: "Sets out evidentiary rules for affidavits in civil proceedings." },
      { act: "Bharatiya Nagarik Suraksha Sanhita, 2023", note: "Addresses formal affidavits in criminal proceedings filed on or after 1 July 2024.", transitionNote: "Proceedings instituted prior to 1 July 2024 continue under corresponding CrPC, 1973 provisions." },
    ],
    jurisdictionNote: "Stamp duty and attestation rules vary by State Stamp Act and receiving authority. Apostille/embassy requirements apply for overseas use.",
    relatedSlugs: ["legal-documentation", "document-verification", "power-of-attorney"],
    faqs: [
      { question: "Can an affidavit replace missing primary records?", answer: "No. An affidavit records a sworn declaration; authorities decide independently whether to accept it alongside secondary proof or formal gazette publication." },
      { question: "Is notarisation sufficient for every affidavit?", answer: "Not always. Some judicial or statutory matters specifically mandate attestation before an Oath Commissioner, First Class Judicial Magistrate, or Executive Magistrate." },
    ],
    hi: { title: "शपथ-पत्र सेवाएँ", shortSummary: "न्यायालयों, मंत्रालयों एवं प्राधिकरणों हेतु शपथ-पत्र प्रारूपण एवं सत्यापन मार्गदर्शन।" },
    pa: { title: "ਹਲਫ਼ੀਆ ਬਿਆਨ ਸੇਵਾਵਾਂ", shortSummary: "ਅਦਾਲਤਾਂ ਅਤੇ ਅਧਿਕਾਰੀਆਂ ਲਈ ਹਲਫ਼ੀਆ ਬਿਆਨ ਤਿਆਰ ਕਰਨ ਅਤੇ ਤਸਦੀਕ ਸੰਬੰਧੀ ਮਾਰਗਦਰਸ਼ਨ।" },
  },
  {
    code: "ND-02",
    slug: "agreement-drafting",
    title: "Agreement Drafting",
    categorySlug: "drafting-documentation-advisory",
    layoutVariant: "ADVISORY",
    heroImageUrl: "/images/pillars-archives-desk.jpg",
    isFeatured: true,
    shortSummary:
      "Bespoke drafting, redlining, and risk review of commercial, property, employment, and private agreements tailored to Indian contract law.",
    overview:
      "Well-drafted agreements prevent disputes by defining obligations, consideration, timelines, remedies, and exit mechanisms before commitments are made. Rather than relying on generic templates that overlook state stamp laws or enforceability nuances, drafting counsel reviews the commercial intent and statutory framework governing each relationship.",
    scopeItems: [
      "Vendor, service, supply, distribution, and franchise agreements",
      "Founders', shareholders', LLP, and partnership deeds",
      "Lease, leave and licence, sale, and collaboration agreements",
      "Non-disclosure (NDA), confidentiality, and IP assignment agreements",
      "Settlement deeds, MoUs, and amendment/addendum instruments",
    ],
    situations: [
      "Entering a commercial relationship involving recurring payments or intellectual property",
      "Formalising property leases, earnest-money arrangements, or joint development terms",
      "Reviewing a counterparty's draft to clarify indemnity, liability caps, and arbitration clauses",
    ],
    processSteps: [
      { step: "01", title: "Commercial Scoping", detail: "Clarifying parties, deliverables, consideration schedule, jurisdictions, and exit triggers." },
      { step: "02", title: "Clause Architecture", detail: "Drafting clear operative clauses covering warranties, termination, force majeure, and dispute resolution." },
      { step: "03", title: "Risk & Redline Review", detail: "Identifying ambiguous language, unilateral indemnities, or unenforceable restrictive covenants." },
      { step: "04", title: "Execution Readiness", detail: "Notes on stamp duty, witnessing, notarisation, or compulsory registration where applicable." },
    ],
    documents: [
      "Term sheet, letter of intent, or email summary of agreed commercial terms",
      "Legal identity and authorised signatory particulars of all parties",
      "Existing draft contract or prior related agreements",
      "Schedules specifying pricing, scope, property boundaries, or milestones",
    ],
    statutes: [
      { act: "Indian Contract Act, 1872", note: "Governs formation, lawful consideration, consent, void agreements, and breach remedies." },
      { act: "Indian Stamp Act, 1899 & State Stamp Acts", note: "Insufficiently stamped instruments may face admissibility restrictions and penalties." },
      { act: "Registration Act, 1908", note: "Requires registration of certain instruments, including specified leases and immovable property conveyances." },
    ],
    jurisdictionNote: "Stamp duty schedules and e-stamping rules depend on the state of execution and location of subject property.",
    relatedSlugs: ["corporate-and-business-law", "legal-documentation", "property-and-real-estate-law"],
    faqs: [
      { question: "Is an unsigned Memorandum of Understanding legally binding?", answer: "Binding effect depends on wording, intention to create legal relations, and essential contractual elements—not merely the title of the document." },
      { question: "Why shouldn't businesses rely solely on downloaded templates?", answer: "Foreign or generic templates often reference inapplicable statutes, omit Indian stamp/registration considerations, or include unenforceable non-compete clauses under Section 27 of the Indian Contract Act." },
    ],
    hi: { title: "समझौता प्रारूपण", shortSummary: "व्यावसायिक, संपत्ति एवं निजी अनुबंधों का सुस्पष्ट प्रारूपण और जोखिम समीक्षा।" },
    pa: { title: "ਇਕਰਾਰਨਾਮਾ ਡਰਾਫਟਿੰਗ", shortSummary: "ਵਪਾਰਕ, ਜਾਇਦਾਦ ਅਤੇ ਨਿੱਜੀ ਸਮਝੌਤਿਆਂ ਦੀ ਸਪਸ਼ਟ ਡਰਾਫਟਿੰਗ ਅਤੇ ਸਮੀਖਿਆ।" },
  },
  {
    code: "ND-03",
    slug: "arbitration-and-mediation",
    title: "Arbitration and Mediation",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "CHAMBER",
    heroImageUrl: "/images/pillars-mediation-pavilion.jpg",
    isFeatured: true,
    shortSummary:
      "Structured advisory and representation in domestic arbitration, pre-litigation mediation, conciliation, and settlement enforcement proceedings.",
    overview:
      "Alternative Dispute Resolution (ADR) enables parties to address commercial, contractual, and selected civil disagreements outside prolonged courtroom trials. Depending on the dispute clause and nature of the matter, counsel advises on invoking arbitration, negotiating interim protection, participating in mediation, or seeking enforcement or judicial review of arbitral awards.",
    scopeItems: [
      "Review and drafting of multi-tier arbitration and mediation clauses",
      "Notices invoking arbitration and court applications for appointment of arbitrators",
      "Interim relief applications under Section 9 / Section 17 of the Arbitration Act",
      "Statements of claim, defence, counter-claims, and evidentiary hearings",
      "Setting-aside (Section 34) and enforcement proceedings (Section 36)",
      "Pre-litigation and court-referred mediation strategy and settlement deeds",
    ],
    situations: [
      "Commercial contracts containing an arbitration or escalation clause",
      "Mandatory pre-institution mediation prior to filing commercial suits",
      "Partnership, construction, supply-chain, or shareholder deadlocks suited to confidential settlement",
    ],
    processSteps: [
      { step: "01", title: "Clause & Forum Analysis", detail: "Determining seat, venue, arbitrability, limitation period, and applicable institutional rules." },
      { step: "02", title: "Pre-Dispute Notice", detail: "Issuing formal notice invoking ADR or exploring structured without-prejudice negotiation." },
      { step: "03", title: "Proceedings & Advocacy", detail: "Managing pleadings, document disclosure, witness examination, or mediation sessions." },
      { step: "04", title: "Award or Settlement Execution", detail: "Formalising enforceable Mediated Settlement Agreements or pursuing award execution/challenge." },
    ],
    documents: [
      "Executed contract containing the dispute resolution clause",
      "Correspondence evidencing the dispute and prior settlement attempts",
      "Invoices, ledgers, work orders, and quantified loss computations",
      "Prior statutory notices or court orders, if any",
    ],
    statutes: [
      { act: "Arbitration and Conciliation Act, 1996", note: "Primary framework for domestic and international commercial arbitration and enforcement." },
      { act: "Mediation Act, 2023", note: "India's standalone mediation statute; enacted with phased/partial commencement notifications from October 2023.", transitionNote: "Parties must verify which specific provisions are currently notified alongside existing court-annexed and Commercial Courts Act pre-institution mediation rules." },
      { act: "Commercial Courts Act, 2015 (Section 12A)", note: "Addresses mandatory pre-institution mediation in non-urgent commercial suits." },
    ],
    jurisdictionNote: "Choice of seat determines the supervisory High Court or commercial court; not all disputes (such as certain criminal or sovereign matters) are arbitrable.",
    relatedSlugs: ["corporate-and-business-law", "civil-law-services", "agreement-drafting"],
    faqs: [
      { question: "Are mediated settlements binding?", answer: "A formally executed settlement agreement meeting statutory requirements can be recorded as an enforceable decree or statutory settlement, depending on the governing mediation pathway." },
      { question: "Can an arbitral award be appealed on merits?", answer: "Grounds for setting aside an award under Section 34 are narrow and do not operate as a routine re-hearing of the facts." },
    ],
    hi: { title: "मध्यस्थता एवं सुलह (आर्बिट्रेशन व मीडिएशन)", shortSummary: "घरेलू मध्यस्थता, पूर्व-मुकदमेबाजी सुलह और समझौता प्रवर्तन में विधिक सहायता।" },
    pa: { title: "ਸਾਲਸੀ ਅਤੇ ਵਿਚੋਲਗੀ", shortSummary: "ਵਪਾਰਕ ਸਾਲਸੀ, ਵਿਚੋਲਗੀ ਅਤੇ ਸਮਝੌਤਿਆਂ ਦੇ ਲਾਗੂਕਰਨ ਲਈ ਕਾਨੂੰਨੀ ਮਾਰਗਦਰਸ਼ਨ।" },
  },
  {
    code: "ND-04",
    slug: "banking-and-finance-disputes",
    title: "Banking and Finance Disputes",
    categorySlug: "corporate-tax-financial-cyber",
    layoutVariant: "BRIEF",
    heroImageUrl: "/images/corporate-travertine-stair.jpg",
    isFeatured: false,
    shortSummary:
      "Legal representation and compliance review for disputes involving banks, NBFCs, secured lending, guarantees, DRT proceedings, and regulatory grievances.",
    overview:
      "Financial disputes require precise examination of sanction letters, loan agreements, hypothecation deeds, security enforcement notices, and regulatory circulars issued by the Reserve Bank of India. Nyay Dwaar assists borrowers, guarantors, MSMEs, and lenders with structured procedural responses across recovery tribunals, civil courts, and ombudsman mechanisms.",
    scopeItems: [
      "Advisory on SARFAESI demand notices (Section 13(2)) and objections (Section 13(3A))",
      "Representation before Debt Recovery Tribunals (DRT) and DRAT",
      "Guarantor liability, mortgage enforcement, and account statement reconciliation",
      "Wrongful debit, unauthorised transaction, and Banking Ombudsman complaints",
      "Negotiated restructuring, One-Time Settlement (OTS) review, and release deeds",
    ],
    situations: [
      "Receiving an NPA classification notice or possession notice under SARFAESI",
      "Contesting disputed interest calculations, penal charges, or irregular auction notices",
      "Defending personal or corporate guarantee claims before a tribunal",
    ],
    processSteps: [
      { step: "01", title: "Facility Audit", detail: "Reviewing loan agreements, repayment ledgers, security documents, and RBI guideline alignment." },
      { step: "02", title: "Notice & Representation", detail: "Drafting statutory objections, ombudsman representations, or settlement correspondence within tight deadlines." },
      { step: "03", title: "Tribunal Proceedings", detail: "Filing securitisation applications (SA), written statements, or interim relief pleas before DRT/courts." },
      { step: "04", title: "Resolution & Closure", detail: "Ensuring documented discharge, NOC issuance, and release of registered mortgages upon closure." },
    ],
    documents: [
      "Loan sanction letters, agreements, and collateral/guarantee deeds",
      "Complete bank account and loan ledger statements",
      "Statutory notices (Section 13(2), 13(4), recall notices, summons)",
      "Prior correspondence, restructuring requests, or ombudsman filings",
    ],
    statutes: [
      { act: "SARFAESI Act, 2002", note: "Framework for enforcement of security interests by qualifying banks and financial institutions." },
      { act: "Recovery of Debts and Bankruptcy Act, 1993", note: "Governs DRT and DRAT adjudication above notified pecuniary thresholds." },
      { act: "Reserve Bank — Integrated Ombudsman Scheme", note: "Provides non-judicial grievance redressal for regulated entity service deficiencies." },
    ],
    jurisdictionNote: "Strict statutory limitation windows apply to SARFAESI objections and DRT applications (often 45 days for Section 17 filings). Seek timely review.",
    relatedSlugs: ["loan-recovery-matters", "cheque-bounce-cases", "corporate-and-business-law"],
    faqs: [
      { question: "Can every disputed loan notice stop an auction automatically?", answer: "No. Stay or interim relief depends on facts, procedural compliance, and judicial discretion—often subject to statutory terms or deposit directions where applicable." },
    ],
    hi: { title: "बैंकिंग एवं वित्तीय विवाद", shortSummary: "बैंक, एनबीएफसी, सरफेसी नोटिस, डीआरटी कार्यवाही और वित्तीय विवादों में परामर्श।" },
    pa: { title: "ਬੈਂਕਿੰਗ ਅਤੇ ਵਿੱਤੀ ਵਿਵਾਦ", shortSummary: "ਬੈਂਕ, NBFC, SARFAESI ਨੋਟਿਸ ਅਤੇ DRT ਕਾਰਵਾਈਆਂ ਲਈ ਕਾਨੂੰਨੀ ਸਹਾਇਤਾ।" },
  },
  {
    code: "ND-05",
    slug: "case-follow-up-services",
    title: "Case Follow-Up Services",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "PROCEDURAL",
    heroImageUrl: "/images/pillars-litigation-hall.jpg",
    isFeatured: false,
    shortSummary:
      "Structured monitoring of listed court matters, hearing diaries, certified copy procurement, and plain-language procedural status summaries.",
    overview:
      "Many litigants—particularly NRIs, out-of-station businesses, and families managing legacy matters—struggle to stay informed about cause-list movements, interim orders, defect clearances, and next dates of hearing. Case follow-up services complement active representation by maintaining transparent procedural tracking from public court records and registry filings.",
    scopeItems: [
      "Tracking eCourts listings, cause-list updates, and daily order uploads",
      "Coordinating applications for certified copies of orders and pleadings",
      "Status verification across District Courts, High Courts, and tribunals",
      "Identifying registry defects, pending service reports, or unexecuted warrants",
      "Periodic plain-language chronology notes for clients and instructing counsel",
    ],
    situations: [
      "Managing pending property, civil, or succession litigation remotely",
      "Inheriting an older pending case file requiring full status reconstruction",
      "Tracking multiple commercial recovery or cheque-bounce matters across cities",
    ],
    processSteps: [
      { step: "01", title: "Case Indexing", detail: "Collecting CNR/case numbers, court complex details, and latest available order sheets." },
      { step: "02", title: "Record Audit", detail: "Checking public docket records and identifying missing certified copies or service steps." },
      { step: "03", title: "Ongoing Monitoring", detail: "Calendar tracking of hearing dates and prompt reporting of uploaded interim orders." },
      { step: "04", title: "Briefing Hand-off", detail: "Highlighting procedural deadlines requiring action by enrolled counsel on record." },
    ],
    documents: [
      "CNR number or case type, registration number, year, and court name",
      "Last known order sheet or advocate vakalatnama copy (if seeking certified copies)",
      "Authorisation letter where registry inspection is requested",
    ],
    statutes: [
      { act: "High Court & District Court Rules on Record Inspection", note: "Registry inspection and certified copy procedures depend on specific court rules and party authorisation." },
    ],
    jurisdictionNote: "Case monitoring reports reflect publicly available court records and official certified copies; they do not replace strategic appearance by the counsel on record.",
    relatedSlugs: ["court-case-filing", "legal-research", "civil-law-services"],
    faqs: [
      { question: "Does case follow-up include appearing in court to argue?", answer: "No. Pure follow-up covers tracking and registry coordination unless a separate formal engagement and vakalatnama are executed for courtroom advocacy." },
    ],
    hi: { title: "वाद अनुवर्ती (केस फॉलो-अप) सेवाएँ", shortSummary: "अदालती सुनवाई तिथियों, आदेशों, प्रमाणित प्रतियों एवं प्रक्रियागत स्थिति की व्यवस्थित निगरानी।" },
    pa: { title: "ਕੇਸ ਫਾਲੋ-ਅੱਪ ਸੇਵਾਵਾਂ", shortSummary: "ਅਦਾਲਤੀ ਤਰੀਕਾਂ, ਹੁਕਮਾਂ ਅਤੇ ਤਸਦੀਕਸ਼ੁਦਾ ਕਾਪੀਆਂ ਦੀ ਨਿਗਰਾਨੀ ਸੇਵਾ।" },
  },
  {
    code: "ND-06",
    slug: "cheque-bounce-cases",
    title: "Cheque Bounce Cases",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "BRIEF",
    heroImageUrl: "/images/pillars-litigation-hall.jpg",
    isFeatured: true,
    shortSummary:
      "End-to-end procedural representation for complainants and accused parties in dishonour-of-cheque matters under Section 138 of the Negotiable Instruments Act.",
    overview:
      "Dishonour of a cheque triggers strict statutory timelines—often leaving little margin for error. Whether pursuing recovery of a legally enforceable debt or defending a cheque issued as security, disputes turn heavily on notice validity, limitation dates, evidentiary presumptions, and proof of underlying liability.",
    scopeItems: [
      "Statutory demand notice drafting within 30 days of return memo receipt",
      "Filing and prosecution of Section 138 complaints and interim compensation pleas",
      "Defence strategy, reply notices, and cross-examination on statutory presumptions",
      "Compounding, settlement documentation, and Lok Adalat referrals",
      "Appeals, suspension of sentence, and bail representation",
    ],
    situations: [
      "A cheque returned unpaid citing 'funds insufficient', 'stop payment', or 'account closed'",
      "Receiving a statutory legal demand notice alleging unpaid dues under Section 138",
      "Commercial disputes involving post-dated or security cheques",
    ],
    processSteps: [
      { step: "01", title: "Limitation Check", detail: "Calculating the exact 30-day notice window, 15-day payment period, and 1-month filing window." },
      { step: "02", title: "Notice or Reply", detail: "Issuing a legally accurate demand notice with postal proof, or a measured factual reply if defending." },
      { step: "03", title: "Complaint & Summons", detail: "Filing affidavit evidence, cheque originals, bank memo, and tracking service of summons." },
      { step: "04", title: "Trial or Compounding", detail: "Proceeding through framing of notice, evidence, Section 143A considerations, or mediated settlement." },
    ],
    documents: [
      "Original dishonoured cheque and bank return memo",
      "Invoices, agreements, ledgers, or messages proving legally enforceable debt",
      "Copy of demand notice, postal receipts, and delivery tracking report",
      "Corporate board resolution or authorisation if filed by a company/firm",
    ],
    statutes: [
      { act: "Negotiable Instruments Act, 1881 (Sections 138–148)", note: "Governs dishonour offences, territorial jurisdiction (Section 142(2)), interim compensation (Section 143A), and appellate deposits (Section 148)." },
      { act: "Bharatiya Nagarik Suraksha Sanhita, 2023", note: "Applies procedurally to new complaints instituted from 1 July 2024 onward alongside the special provisions of the NI Act.", transitionNote: "Pending complaints filed before 1 July 2024 continue under applicable CrPC, 1973 procedures." },
    ],
    jurisdictionNote: "Territorial jurisdiction generally lies where the payee maintains the bank account into which the cheque was presented for collection (or drawee branch if over-the-counter).",
    relatedSlugs: ["legal-notice-drafting", "loan-recovery-matters", "civil-law-services"],
    faqs: [
      { question: "Can a cheque bounced for 'stop payment' still fall under Section 138?", answer: "Yes, courts have held that 'stop payment' instructions can attract Section 138 depending on circumstances, though the accused may contest enforceable liability during trial." },
      { question: "What happens if the 30-day statutory notice deadline is missed?", answer: "Section 138 action on that presentation generally fails; alternative civil recovery or re-presentation (within the cheque's 3-month validity) may require evaluation." },
    ],
    hi: { title: "चेक बाउंस मामले (धारा 138)", shortSummary: "परक्राम्य लिखत अधिनियम की धारा 138 के अंतर्गत नोटिस, वाद दायर और बचाव प्रतिनिधित्व।" },
    pa: { title: "ਚੈੱਕ ਬਾਊਂਸ ਕੇਸ (ਧਾਰਾ 138)", shortSummary: "NI ਐਕਟ ਦੀ ਧਾਰਾ 138 ਹੇਠ ਕਾਨੂੰਨੀ ਨੋਟਿਸ, ਸ਼ਿਕਾਇਤ ਅਤੇ ਬਚਾਅ ਲਈ ਸਹਾਇਤਾ।" },
  },
  {
    code: "ND-07",
    slug: "civil-law-services",
    title: "Civil Law Services",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "CHAMBER",
    heroImageUrl: "/images/pillars-litigation-hall.jpg",
    isFeatured: true,
    shortSummary:
      "Representation and legal advisory across suits for declaration, injunctions, specific performance, recovery, partition, and civil appeals.",
    overview:
      "Civil disputes govern everyday rights—property possession, contractual enforcement, monetary obligations, family partition, defamation, and declaratory relief. Effective civil practice relies on disciplined pleadings, careful verification of limitation periods, documentary evidence preparation, and realistic assessment of interim relief and execution.",
    scopeItems: [
      "Suits for permanent, mandatory, and temporary injunctions",
      "Declaratory suits, title disputes, and partition proceedings",
      "Specific performance of agreements and cancellation of instruments",
      "Summary suits (Order XXXVII CPC) and money recovery claims",
      "Execution petitions, first/second appeals, and civil revisions",
    ],
    situations: [
      "Threatened dispossession, boundary encroachment, or misuse of property",
      "Breach of contractual obligations requiring court-enforced performance or damages",
      "Co-owners seeking lawful division of ancestral or jointly held assets",
    ],
    processSteps: [
      { step: "01", title: "Limitation & Cause Review", detail: "Evaluating cause of action, pecuniary/territorial jurisdiction, and Limitation Act windows." },
      { step: "02", title: "Pleadings & Filing", detail: "Drafting plaint or written statement with organised annexures and verification affidavits." },
      { step: "03", title: "Interim Relief & Issues", detail: "Seeking urgent status-quo orders where justified, followed by framing of triable issues." },
      { step: "04", title: "Trial, Decree & Execution", detail: "Leading documentary and oral evidence, final arguments, and pursuing execution of decrees." },
    ],
    documents: [
      "Relevant title deeds, agreements, invoices, or family settlement records",
      "Prior legal notices, replies, and contemporaneous correspondence",
      "Photographs, site plans, or valuation records where property/damages are involved",
      "Certified copies of earlier proceedings involving the same subject matter",
    ],
    statutes: [
      { act: "Code of Civil Procedure, 1908", note: "Establishes procedural framework for pleadings, discovery, injunctions, appeals, and execution." },
      { act: "Specific Relief Act, 1963 (as amended in 2018)", note: "Governs specific performance, injunctions, and recovery of possession." },
      { act: "Limitation Act, 1963", note: "Prescribes strict statutory periods for instituting civil suits and appeals." },
      { act: "Bharatiya Sakshya Adhiniyam, 2023", note: "Governs evidentiary admissibility, including electronic record certificates under Section 63, from 1 July 2024.", transitionNote: "Earlier proceedings commenced before 1 July 2024 remain governed by the Indian Evidence Act, 1872 provisions where applicable." },
    ],
    jurisdictionNote: "Court fees and pecuniary thresholds differ across States and High Court original sides.",
    relatedSlugs: ["property-and-real-estate-law", "arbitration-and-mediation", "court-case-filing"],
    faqs: [
      { question: "Does filing a suit automatically pause the other party's actions?", answer: "No. Temporary injunctive relief requires establishing a prima facie case, balance of convenience, and irreparable harm before the court." },
    ],
    hi: { title: "दीवानी (सिविल) कानून सेवाएँ", shortSummary: "निषेधाज्ञा, घोषणा, वसूली, विभाजन, अनुबंध पालन और दीवानी अपीलों में प्रतिनिधित्व।" },
    pa: { title: "ਦੀਵਾਨੀ (ਸਿਵਲ) ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ", shortSummary: "ਸਟੇਅ, ਘੋਸ਼ਣਾ, ਵਸੂਲੀ, ਵੰਡ ਅਤੇ ਸਿਵਲ ਅਪੀਲਾਂ ਵਿੱਚ ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ।" },
  },
  {
    code: "ND-08",
    slug: "consumer-court-cases",
    title: "Consumer Court Cases",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "BRIEF",
    heroImageUrl: "/images/pillars-mediation-pavilion.jpg",
    isFeatured: false,
    shortSummary:
      "Representation before District, State, and National Consumer Disputes Redressal Commissions for defective goods, deficient services, and unfair trade practices.",
    overview:
      "Under the Consumer Protection Act, 2019, consumers enjoy simplified statutory remedies for defective products, delayed housing possession, deficient healthcare or banking services, e-commerce grievances, and misleading commercial practices—provided the complaint fits within statutory 'consumer' definitions and pecuniary limits.",
    scopeItems: [
      "Pre-complaint legal notices and e-Daakhil portal filing preparation",
      "Builder delay, faulty construction, and housing service-deficiency claims",
      "Defective product, warranty refusal, and product-liability matters",
      "Deficiency complaints against airlines, insurers, banks, and service providers",
      "Consumer commission appeals, execution petitions, and settlement advocacy",
    ],
    situations: [
      "Persistent refusal to honour product warranties or refund undelivered services",
      "Real-estate possession delays affecting individual homebuyers",
      "Unilateral deductions or service failures by financial, telecom, or travel providers",
    ],
    processSteps: [
      { step: "01", title: "Consumer Eligibility Check", detail: "Confirming whether the transaction qualifies as personal/self-employment consumption rather than pure resale/commercial purpose." },
      { step: "02", title: "Written Notice", detail: "Issuing a documented notice outlining deficiency, bills, and relief sought." },
      { step: "03", title: "Commission Filing", detail: "Filing complaint before the District, State, or National Commission based on consideration paid." },
      { step: "04", title: "Evidence & Order Execution", detail: "Submitting written arguments, affidavits, and enforcing final orders under Section 71/72." },
    ],
    documents: [
      "Tax invoices, booking receipts, proof of payment, and warranty cards",
      "Allotment letters, builder-buyer agreements, or terms of service",
      "Complaint tickets, emails, chats, and written refusal correspondence",
      "Evidence quantifying financial loss or remedial repair estimates",
    ],
    statutes: [
      { act: "Consumer Protection Act, 2019", note: "Modern framework replacing the 1986 Act; includes e-commerce rules, product liability, mediation cells, and e-filing." },
    ],
    jurisdictionNote: "Pecuniary jurisdiction is calculated on the value of goods/services actually paid as consideration, subject to revised 2021 rules (District up to ₹50 lakh; State >₹50 lakh to ₹2 crore; National >₹2 crore). Verify any updated notifications before filing.",
    relatedSlugs: ["rera-cases", "insurance-claim-disputes", "legal-notice-drafting"],
    faqs: [
      { question: "What is the time limit to file a consumer complaint?", answer: "Generally within two years from the date the cause of action arises, subject to condonation of delay upon showing sufficient cause." },
    ],
    hi: { title: "उपभोक्ता न्यायालय मामले", shortSummary: "त्रुटिपूर्ण वस्तुओं, सेवा में कमी और अनुचित व्यापार व्यवहार के विरुद्ध उपभोक्ता आयोग में प्रतिनिधित्व।" },
    pa: { title: "ਖਪਤਕਾਰ ਅਦਾਲਤ ਕੇਸ", shortSummary: "ਖਰਾਬ ਵਸਤੂਆਂ ਅਤੇ ਸੇਵਾ ਵਿੱਚ ਕਮੀ ਲਈ ਖਪਤਕਾਰ ਕਮਿਸ਼ਨਾਂ ਵਿੱਚ ਪ੍ਰਤੀਨਿਧਤਾ।" },
  },
  {
    code: "ND-09",
    slug: "corporate-and-business-law",
    title: "Corporate and Business Law",
    categorySlug: "corporate-tax-financial-cyber",
    layoutVariant: "ADVISORY",
    heroImageUrl: "/images/corporate-travertine-stair.jpg",
    isFeatured: true,
    shortSummary:
      "Commercial counsel for companies, LLPs, partnerships, and founders covering structuring, governance, contracts, shareholder disputes, and regulatory readiness.",
    overview:
      "Growing enterprises require legal discipline that evolves alongside their commercial operations. Nyay Dwaar provides practical corporate advisory spanning entity documentation, board governance, vendor/customer contracts, commercial dispute mitigation, and strategic risk assessments—tailored to Indian statutory frameworks.",
    scopeItems: [
      "Entity structuring review (Private Limited, LLP, Partnership, Sole Proprietorship)",
      "Shareholders' agreements, founder vesting, and governance charters",
      "Commercial contract lifecycle review and compliance checklists",
      "Minority-shareholder, director, and partner dispute advisory",
      "Pre-investment legal due diligence and statutory filing coordination",
    ],
    situations: [
      "Incorporating a business or bringing in co-founders and early investors",
      "Re-papering customer terms, privacy notices, or supplier contracts at scale",
      "Resolving deadlock or governance disagreements among directors or partners",
    ],
    processSteps: [
      { step: "01", title: "Governance Baseline", detail: "Reviewing incorporation charters, registers, cap tables, and existing commercial contracts." },
      { step: "02", title: "Structuring & Drafting", detail: "Preparing tailored resolutions, agreements, and internal compliance frameworks." },
      { step: "03", title: "Risk & Negotiation", detail: "Assisting management during counterparty contract negotiations and regulatory queries." },
      { step: "04", title: "Ongoing Advisory", detail: "Periodic document audits and coordination with chartered accountants or company secretaries." },
    ],
    documents: [
      "Certificate of incorporation, MoA/AoA, or LLP Agreement",
      "Shareholding pattern, board resolutions, and key commercial contracts",
      "Details of licences, registrations (GST, MSME/Udyam), and regulatory notices",
    ],
    statutes: [
      { act: "Companies Act, 2013", note: "Governs incorporation, director duties, shareholder rights, and NCLT remedies." },
      { act: "Limited Liability Partnership Act, 2008", note: "Regulates LLP formation, partner liability, and governance." },
      { act: "Digital Personal Data Protection Act, 2023 & Rules, 2025", note: "Businesses handling digital personal data must track phased compliance alongside existing IT Act Section 43A / SPDI Rules until full transition." },
    ],
    jurisdictionNote: "Corporate filings involve the Registrar of Companies (RoC); oppression/mismanagement and insolvency proceedings lie before NCLT benches.",
    relatedSlugs: ["agreement-drafting", "gst-disputes", "intellectual-property-rights"],
    faqs: [
      { question: "Should early-stage founders sign a shareholders' agreement before raising capital?", answer: "Yes, clearly documenting equity vesting, IP assignment, decision rights, and exit terms reduces costly governance deadlocks later." },
    ],
    hi: { title: "कॉर्पोरेट एवं व्यावसायिक कानून", shortSummary: "कंपनियों, एलएलपी और व्यवसायियों हेतु संरचना, अनुबंध, प्रशासन एवं विवाद परामर्श।" },
    pa: { title: "ਕਾਰਪੋਰੇਟ ਅਤੇ ਵਪਾਰਕ ਕਾਨੂੰਨ", shortSummary: "ਕੰਪਨੀਆਂ ਅਤੇ ਕਾਰੋਬਾਰਾਂ ਲਈ ਢਾਂਚਾ, ਇਕਰਾਰਨਾਮੇ ਅਤੇ ਕਾਨੂੰਨੀ ਸਲਾਹ।" },
  },
  {
    code: "ND-10",
    slug: "court-case-filing",
    title: "Court Case Filing",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "PROCEDURAL",
    heroImageUrl: "/images/pillars-litigation-hall.jpg",
    isFeatured: false,
    shortSummary:
      "Preparation, scrutiny, court-fee computation, e-filing, indexing, and defect rectification for pleadings before courts and tribunals.",
    overview:
      "A meritorious case can lose critical momentum if rejected at the registry stage due to formatting omissions, improper pagination, missing affidavits, incorrect court-fee valuation, or jurisdictional errors. Structured filing preparation ensures pleadings enter the judicial docket cleanly and promptly.",
    scopeItems: [
      "Jurisdiction, pecuniary valuation, and court-fee verification",
      "Pagination, indexing, bookmarking, and PDF/A formatting for e-filing portals",
      "Preparation of vakalatnama, memo of parties, and filing affidavits",
      "Scrutiny-objection removal and caveat filing checks",
      "Coordination of process fee and notice service tracking",
    ],
    situations: [
      "Initiating fresh civil, criminal, writ, consumer, or family proceedings",
      "Filing urgent caveat petitions, stay applications, or appellate memos",
      "Removing registry objections on delayed e-filed petitions",
    ],
    processSteps: [
      { step: "01", title: "Checklist Verification", detail: "Confirming court-specific filing rules, annexure legibility, and statutory pre-conditions." },
      { step: "02", title: "Assembly & Indexing", detail: "Compiling pleadings, translated annexures, certificates, and properly signed affidavits." },
      { step: "03", title: "Filing & Fee Payment", detail: "Submitting physically or through the relevant e-Courts / High Court e-filing system." },
      { step: "04", title: "Objection Clearance", detail: "Resolving registry scrutiny remarks until final diary/case number allotment." },
    ],
    documents: [
      "Finalised pleadings and clear scanned/original annexures",
      "Executed vakalatnama and identity/address particulars of litigants",
      "Court-fee receipts and affidavit attestation copies",
      "Section 63 BSA certificate for electronic record annexures where applicable",
    ],
    statutes: [
      { act: "Court-Fees Act, 1870 & State Court-Fees Acts", note: "Determines ad valorem or fixed court fees payable on institution." },
      { act: "Relevant High Court / Tribunal E-Filing Rules", note: "Sets digital signature, PDF formatting, and filing window specifications." },
    ],
    jurisdictionNote: "Electronic filing standards and registry defect windows vary across High Courts, District Courts, NCLT, DRT, and Consumer Commissions.",
    relatedSlugs: ["case-follow-up-services", "civil-law-services", "criminal-law-services"],
    faqs: [
      { question: "Does electronic filing remove the need for physical document verification?", answer: "Not always; many courts still mandate physical filing of original instruments (such as original cheques or signed vakalatnamas) within specified days." },
    ],
    hi: { title: "न्यायालय में वाद दाखिला (फाइलिंग)", shortSummary: "अदालतों एवं अधिकरणों में ई-फाइलिंग, न्यायालय शुल्क गणना एवं आपत्ति निवारण सहायता।" },
    pa: { title: "ਅਦਾਲਤੀ ਕੇਸ ਫਾਈਲਿੰਗ", shortSummary: "ਅਦਾਲਤਾਂ ਅਤੇ ਟ੍ਰਿਬਿਊਨਲਾਂ ਵਿੱਚ ਕੇਸ ਦਾਇਰ ਕਰਨ ਅਤੇ ਈ-ਫਾਈਲਿੰਗ ਲਈ ਸੇਵਾ।" },
  },
  {
    code: "ND-11",
    slug: "court-marriage-services",
    title: "Court Marriage Services",
    categorySlug: "property-family-succession",
    layoutVariant: "PROCEDURAL",
    heroImageUrl: "/images/pillars-mediation-pavilion.jpg",
    isFeatured: false,
    shortSummary:
      "Procedural guidance, notice preparation, documentation review, and solemnisation assistance under the Special Marriage Act, 1954 and marriage registration rules.",
    overview:
      "Civil marriage solemnisation and statutory marriage registration follow defined eligibility, residency, notice, and witness criteria. Proper documentation avoids avoidable postponements before the Marriage Officer or Sub-Registrar, ensuring couples receive legally valid marriage certificates recognised for domestic and international purposes.",
    scopeItems: [
      "Eligibility, age, residency, and marital-status documentation review",
      "Notice of Intended Marriage preparation under the Special Marriage Act, 1954",
      "Registration assistance for already-solemnised marriages (Hindu Marriage Act / State Rules)",
      "Guidance on declarations, witness requirements, and objection-handling procedures",
      "Apostille/attestation orientation for overseas residency or visa submissions",
    ],
    situations: [
      "Inter-faith, inter-caste, or civil marriages solemnised before a Marriage Officer",
      "NRI or foreign-national marriages requiring NOC/marital-status clarity",
      "Formal state registration of an existing customary or religious ceremony",
    ],
    processSteps: [
      { step: "01", title: "Eligibility Review", detail: "Verifying lawful age (21 for groom, 18 for bride under current statutory provisions), single status, and 30-day district residency criteria." },
      { step: "02", title: "Notice Filing", detail: "Preparing prescribed forms and submitting Notice of Intended Marriage to the Marriage Officer." },
      { step: "03", title: "Statutory Period", detail: "Navigating the mandatory 30-day notice period under the Special Marriage Act (no objections sustained)." },
      { step: "04", title: "Solemnisation & Certificate", detail: "Presence of both parties and three witnesses for formal declaration and issuance of certificate." },
    ],
    documents: [
      "Age proof (birth certificate, matriculation certificate, or passport)",
      "Address/residency proof for jurisdictional Marriage Officer",
      "Passport-size photographs and valid identity proof of parties and witnesses",
      "Divorce decree or death certificate if previously married; NOC/embassy note if foreign national",
    ],
    statutes: [
      { act: "Special Marriage Act, 1954", note: "Provides secular civil marriage framework regardless of religion, including the 30-day notice procedure." },
      { act: "Hindu Marriage Act, 1955 & State Marriage Registration Rules", note: "Covers registration of customary marriages solemnised under personal law." },
    ],
    jurisdictionNote: "Notice display practices, appointment portals, and Tatkal/registration timelines differ by State and District Marriage Office. Note: lawful solemnisation cannot bypass mandatory statutory notice periods where required.",
    relatedSlugs: ["affidavit-services", "family-and-matrimonial-law", "immigration-and-visa-services"],
    faqs: [
      { question: "Can a Special Marriage Act marriage be completed in a single day?", answer: "No. Section 5 and Section 6 mandate a 30-day statutory notice before solemnisation under the Special Marriage Act. Beware claims promising unlawful shortcuts." },
    ],
    hi: { title: "कोर्ट मैरिज एवं विवाह पंजीकरण", shortSummary: "विशेष विवाह अधिनियम, 1954 एवं राज्य नियमों के अंतर्गत विधिक विवाह पंजीकरण मार्गदर्शन।" },
    pa: { title: "ਕੋਰਟ ਮੈਰਿਜ ਅਤੇ ਵਿਆਹ ਰਜਿਸਟ੍ਰੇਸ਼ਨ", shortSummary: "ਸਪੈਸ਼ਲ ਮੈਰਿਜ ਐਕਟ, 1954 ਹੇਠ ਸਿਵਲ ਵਿਆਹ ਅਤੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਲਈ ਸਹਾਇਤਾ।" },
  },
  {
    code: "ND-12",
    slug: "criminal-law-services",
    title: "Criminal Law Services",
    categorySlug: "litigation-dispute-resolution",
    layoutVariant: "CHAMBER",
    heroImageUrl: "/images/pillars-litigation-hall.jpg",
    isFeatured: true,
    shortSummary:
      "Principled criminal defence, complainant representation, bail matters, quashing petitions, and trial advocacy under India's BNS, BNSS, and BSA framework.",
    overview:
      "Criminal proceedings implicate personal liberty, reputation, and family security. India's criminal justice system underwent landmark codification effective 1 July 2024: the Bharatiya Nyaya Sanhita (BNS), Bharatiya Nagarik Suraksha Sanhita (BNSS), and Bharatiya Sakshya Adhiniyam (BSA) govern new offences, procedure, and evidence—while transitional rules preserve earlier IPC/CrPC/IEA application for pre-existing cases.",
    scopeItems: [
      "Anticipatory bail, regular bail, default bail, and interim protection applications",
      "Representation during police enquiry, FIR review, and Zero FIR / e-FIR steps",
      "Magistrate complaints, charge-sheet analysis, and discharge petitions",
      "Criminal trial defence, cross-examination, and complainant assistance",
      "High Court petitions for quashing FIRs, revision, and criminal appeals",
    ],
    situations: [
      "Facing apprehension of arrest or receiving a police summons/notice for appearance",
      "Seeking structured legal redress after lodging or pursuing a serious complaint",
      "Challenging vexatious or civil-in-nature criminal proceedings before a High Court",
    ],
    processSteps: [
      { step: "01", title: "Statute Regime Check", detail: "Confirming offence/registration date to determine whether BNS/BNSS/BSA or legacy IPC/CrPC/IEA governs." },
      { step: "02", title: "Immediate Liberty Review", detail: "Assessing arrest safeguards, notice requirements, and bail forum jurisdiction." },
      { step: "03", title: "Record & Evidence Strategy", detail: "Examining FIR contents, electronic evidence certificates (Section 63 BSA), and witness statements." },
      { step: "04", title: "Court Representation", detail: "Conducting bail hearings, trial proceedings, revisions, or quashing/appellate advocacy." },
    ],
    documents: [
      "Copy of FIR, complaint, GD entry, or police notice (e.g., notice under Section 35 BNSS)",
      "Prior bail orders, charge sheet, or remand papers",
      "Chronological factual summary with supporting electronic/documentary material",
      "Identity and surety documentation where bail is sought",
    ],
    statutes: [
      { act: "Bharatiya Nyaya Sanhita, 2023 (BNS)", note: "Substantive criminal code effective 1 July 2024 (except Section 106(2), kept pending enforcement).", transitionNote: "Offences committed or registered prior to 1 July 2024 remain subject to IPC, 1860 transitional applicability." },
      { act: "Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)", note: "Criminal procedure effective 1 July 2024, introducing statutory Zero FIR, e-summons, and updated bail/timeline rules.", transitionNote: "Pending inquiries/trials instituted earlier proceed under CrPC, 1973 savings clauses." },
      { act: "Bharatiya Sakshya Adhiniyam, 2023 (BSA)", note: "Evidence statute effective 1 July 2024, updating electronic record admissibility under Section 63." },
    ],
    jurisdictionNote: "Outcomes in bail and criminal trials depend entirely on case facts, judicial discretion, and evidentiary record; no counsel can guarantee acquittal or bail.",
    relatedSlugs: ["cyber-crime-cases", "cheque-bounce-cases", "court-case-filing"],
    faqs: [
      { question: "Are the IPC, CrPC, and Indian Evidence Act completely irrelevant now?", answer: "No. While BNS, BNSS, and BSA apply from 1 July 2024 onward, earlier pending trials, appeals, and pre-commencement offences require careful dual-regime analysis under savings provisions." },
    ],
    hi: { title: "आपराधिक कानून सेवाएँ", shortSummary: "बीएनएस, बीएनएसएस और बीएसए के अंतर्गत जमानत, बचाव, शिकायत एवं उच्च न्यायालय कार्यवाही में प्रतिनिधित्व।" },
    pa: { title: "ਫੌਜਦਾਰੀ ਕਾਨੂੰਨ ਸੇਵਾਵਾਂ", shortSummary: "BNS, BNSS ਅਤੇ BSA ਹੇਠ ਜ਼ਮਾਨਤ, ਬਚਾਅ ਅਤੇ ਟ੍ਰਾਇਲ ਵਕਾਲਤ ਸੇਵਾਵਾਂ।" },
  },
  {
    code: "ND-13",
    slug: "cyber-crime-cases",
    title: "Cyber Crime Cases",
    categorySlug: "corporate-tax-financial-cyber",
    layoutVariant: "ADVISORY",
    heroImageUrl: "/images/knowledge-editorial-stone.jpg",
    isFeatured: false,
    shortSummary:
      "Legal representation for cybercrime complaints, account freezes, online harassment, identity theft, data breaches, and electronic evidence compliance.",
    overview:
      "Digital offences cut across the Information Technology Act, 2000 and India's updated criminal framework (BNS, BNSS, and BSA). Preservation of original digital headers, server logs, screenshots, and statutory Section 63 BSA electronic certificates is often decisive in proving or defending digital allegations.",
    scopeItems: [
      "Drafting structured Cyber Cell and National Cyber Crime Reporting Portal complaints",
      "Legal assistance for bank-account lien/freeze notices linked to cyber investigations",
      "Representation regarding online defamation, impersonation, stalking, or extortion",
      "Data-theft, unauthorised access, and corporate IT security incident advisory",
      "Digital evidence authentication notes aligned with Section 63 BSA",
    ],
    situations: [
      "Receiving a bank account freeze notification arising from a P2P/third-party complaint",
      "Addressing online impersonation profiles, leaked private material, or phishing attacks",
      "Defending employees or businesses accused of unauthorised digital access",
    ],
    processSteps: [
      { step: "01", title: "Evidence Preservation", detail: "Securing untouched devices, emails, URLs, transaction UTRs, and metadata before deletion." },
      { step: "02", title: "Statutory Classification", detail: "Mapping facts across IT Act provisions and BNS/BNSS offences." },
      { step: "03", title: "Agency & Court Interface", detail: "Submitting representations to investigating officers, Cyber Cells, banks, or Magistrate courts." },
      { step: "04", title: "Platform & Remedy Follow-up", detail: "Lawful takedown correspondence or court orders for de-freezing legitimate funds." },
    ],
    documents: [
      "Original URLs, uncropped screenshots, email headers, and chat exports",
      "Transaction receipts, bank statements, and lien/freeze communications",
      "Copies of 1930 / cybercrime.gov.in acknowledgement numbers",
      "Device ownership and hosting/IT audit reports where corporate breaches occur",
    ],
    statutes: [
      { act: "Information Technology Act, 2000 (amended)", note: "Addresses hacking, identity theft (s.66C), cheating by personation using computer resources (s.66D), and intermediary rules." },
      { act: "Bharatiya Nyaya Sanhita, 2023 & BNSS, 2023", note: "Covers fraud, extortion, voyeurism, and electronic complaint/summons procedures from 1 July 2024.", transitionNote: "Pre-July 2024 FIRs continue under IPC/CrPC." },
      { act: "Bharatiya Sakshya Adhiniyam, 2023 (Section 63)", note: "Sets certification criteria for admitting electronic and digital records in court." },
    ],
    jurisdictionNote: "Emergency cyber financial fraud should be reported immediately via national helpline 1930 or cybercrime.gov.in alongside independent legal review.",
    relatedSlugs: ["cyber-fraud-recovery", "criminal-law-services", "intellectual-property-rights"],
    faqs: [
      { question: "Can a frozen bank account be released purely by mailing the bank?", answer: "Banks generally act only on written no-objection instructions from the investigating agency/Cyber Cell or a competent court order—especially where multi-layer liens exist." },
    ],
    hi: { title: "साइबर अपराध मामले", shortSummary: "ऑनलाइन अपराध, खाता फ्रीज, पहचान चोरी और डिजिटल साक्ष्य मामलों में विधिक सहायता।" },
    pa: { title: "ਸਾਈਬਰ ਅਪਰਾਧ ਕੇਸ", shortSummary: "ਆਨਲਾਈਨ ਧੋਖਾਧੜੀ, ਖਾਤਾ ਫ੍ਰੀਜ਼ ਅਤੇ ਡਿਜੀਟਲ ਸਬੂਤ ਮਾਮਲਿਆਂ ਵਿੱਚ ਕਾਨੂੰਨੀ ਮਦਦ।" },
  },
  {
    code: "ND-14",
    slug: "cyber-fraud-recovery",
    title: "Cyber Fraud Recovery",
    categorySlug: "corporate-tax-financial-cyber",
    layoutVariant: "PROCEDURAL",
    heroImageUrl: "/images/knowledge-editorial-stone.jpg",
    isFeatured: false,
    shortSummary:
      "Structured legal steps to report unauthorised digital transactions, pursue bank dispute rights, and seek court-directed release of traced lien amounts.",
    overview:
      "When funds are diverted through phishing, UPI/card compromise, investment scams, or business email compromise, prompt reporting improves the likelihood of tracing funds—though recovery can never be guaranteed and depends strictly on bank freezes, law-enforcement tracing, and judicial orders. Nyay Dwaar assists victims strictly through lawful statutory channels.",
    scopeItems: [
      "Guidance on immediate 1930 / cybercrime.gov.in documentation and bank escalation",
      "Legal representations invoking RBI customer-liability circulars for unauthorised debits",
      "Drafting Banking Ombudsman complaints where banks fail statutory resolution timelines",
      "Filing court applications (e.g., under Section 497/503 BNSS) for release of lien-marked sums",
      "Civil tracing/recovery evaluation for identified corporate or domestic beneficiaries",
    ],
    situations: [
      "Unauthorised UPI, net-banking, or card debits occurring without customer negligence",
      "Funds traced and placed on hold in beneficiary bank accounts awaiting court order",
      "Business email compromise causing misdirected vendor invoice transfers",
    ],
    processSteps: [
      { step: "01", title: "Immediate Freeze Filing", detail: "Documenting UTR/reference numbers and lodging formal police/Cyber Portal and bank dispute reports." },
      { step: "02", title: "Liability Assessment", detail: "Evaluating facts against RBI limited-liability criteria and reporting timelines." },
      { step: "03", title: "Court Release Petition", detail: "Where funds are successfully held on lien, applying before the jurisdictional Magistrate for release on indemnity." },
      { step: "04", title: "Follow-through", detail: "Coordinating certified court orders with bank nodal officers and investigating agencies." },
    ],
    documents: [
      "Bank statement highlighting disputed debits with exact UTR/transaction IDs",
      "SMS/email alerts, spoofed links, call logs, and scam correspondence",
      "Acknowledgement from National Cyber Crime Portal (1930) and bank ticket numbers",
      "Police investigation communication confirming lien/hold status, if issued",
    ],
    statutes: [
      { act: "Bharatiya Nagarik Suraksha Sanhita, 2023 (property custody/release provisions)", note: "Governs interim custody/release of seized or frozen property/monies for complaints from 1 July 2024.", transitionNote: "Pre-July 2024 matters reference Sections 451/457 CrPC, 1973." },
      { act: "RBI Circular on Limiting Liability of Customers in Unauthorised Electronic Banking Transactions", note: "Allocates zero/limited liability strictly based on fault and prompt reporting windows (commonly 3 working days)." },
    ],
    jurisdictionNote: "Important Honesty Notice: No advocate or platform can guarantee recovery of defrauded funds. Be cautious of fraudulent 'recovery agents' charging upfront commissions on promised returns.",
    relatedSlugs: ["cyber-crime-cases", "banking-and-finance-disputes", "criminal-law-services"],
    faqs: [
      { question: "Is recovery guaranteed once a cyber complaint is registered?", answer: "No. Recovery depends on whether funds remain in traceable domestic accounts, timely law-enforcement holds, judicial satisfaction, and solvency of beneficiaries." },
    ],
    hi: { title: "साइबर धोखाधड़ी वसूली प्रक्रिया", shortSummary: "अनधिकृत डिजिटल लेनदेन की रिपोर्टिंग, बैंक विवाद और न्यायालयीन राशि मुक्ति हेतु विधिक मार्गदर्शन।" },
    pa: { title: "ਸਾਈਬਰ ਧੋਖਾਧੜੀ ਰਿਕਵਰੀ ਪ੍ਰਕਿਰਿਆ", shortSummary: "ਧੋਖਾਧੜੀ ਵਾਲੇ ਲੈਣ-ਦੇਣ ਦੀ ਰਿਪੋਰਟਿੰਗ ਅਤੇ ਅਦਾਲਤੀ ਰਾਸ਼ੀ ਰੀਲੀਜ਼ ਲਈ ਕਾਨੂੰਨੀ ਮਦਦ।" },
  },
  {
    code: "ND-15",
    slug: "document-verification",
    title: "Document Verification",
    categorySlug: "drafting-documentation-advisory",
    layoutVariant: "ADVISORY",
    heroImageUrl: "/images/pillars-archives-desk.jpg",
    isFeatured: false,
    shortSummary:
      "Careful legal examination of property title chains, contracts, statutory approvals, powers of attorney, and institutional records to surface risks before commitment.",
    overview:
      "Preventive verification costs a fraction of post-dispute litigation. Legal due diligence examines whether instruments are validly executed, properly stamped, registered, free of undisclosed encumbrances, and aligned with current statutory requirements—giving buyers, lenders, and businesses clear written risk observations.",
    scopeItems: [
      "Property title-chain review (typically 30-year search review where records exist)",
      "Encumbrance certificate (EC), mutation, and revenue-record consistency checks",
      "Contract, indemnity, lease, and loan-document risk notes",
      "Verification of company authority, board resolutions, and Power of Attorney scope",
      "Written red-flag memoranda identifying missing links prior to payment",
    ],
    situations: [
      "Purchasing residential plots, apartments, agricultural land, or commercial premises",
      "Reviewing high-value supplier, franchise, or distribution contracts before signing",
      "Confirming validity of legacy wills, partition deeds, or family settlement documents",
    ],
    processSteps: [
      { step: "01", title: "Document Intake", detail: "Collecting clear copies of deeds, EC, tax receipts, approvals, and identity particulars." },
      { step: "02", title: "Chain & Authority Audit", detail: "Tracing ownership transfers, succession links, and signatory powers chronologically." },
      { step: "03", title: "Statutory Check", detail: "Identifying missing registrations, stamp shortfalls, pending litigation caveats, or land-use limits." },
      { step: "04", title: "Verification Report", detail: "Delivering a concise written report flagging verified facts, gaps, and recommended conditions precedent." },
    ],
    documents: [
      "Copies of current and prior conveyance/sale/gift/partition deeds",
      "Encumbrance Certificate (EC), Jamabandi/Khata/7/12 extracts, and mutation entries",
      "Sanctioned building plans, occupancy/completion certificates, and RERA details (if applicable)",
      "Executed PoA, corporate resolutions, or legal heir records where relevant",
    ],
    statutes: [
      { act: "Transfer of Property Act, 1882", note: "Establishes constructive notice, valid transfer conditions, and title doctrines." },
      { act: "Registration Act, 1908", note: "Determines compulsory registration and public record validity." },
    ],
    jurisdictionNote: "Verification relies on records provided and accessible public registries; concealed unregistered claims or unindexed litigation cannot be eliminated entirely.",
    relatedSlugs: ["property-and-real-estate-law", "agreement-drafting", "legal-documentation"],
    faqs: [
      { question: "Does a registered sale deed alone guarantee clear title?", answer: "No. Registration confirms document execution recordation, not underlying ownership validity—hence the importance of examining the full chain of title and encumbrances." },
    ],
    hi: { title: "दस्तावेज़ सत्यापन", shortSummary: "संपत्ति स्वामित्व श्रृंखला, अनुबंधों, मुख्तारनामे और वैधानिक अभिलेखों की विधिक जाँच।" },
    pa: { title: "ਦਸਤਾਵੇਜ਼ ਤਸਦੀਕ", shortSummary: "ਜਾਇਦਾਦ ਮਲਕੀਅਤ ਚੇਨ, ਇਕਰਾਰਨਾਮਿਆਂ ਅਤੇ ਅਦਾਲਤੀ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਕਾਨੂੰਨੀ ਜਾਂਚ।" },
  },
  {
    code: "ND-16",
    slug: "family-and-matrimonial-law",
    title: "Family and Matrimonial Law",
    categorySlug: "property-family-succession",
    layoutVariant: "CHAMBER",
    heroImageUrl: "/images/pillars-mediation-pavilion.jpg",
    isFeatured: true,
    shortSummary:
      "Discreet, measured representation in matrimonial disputes, mutual-consent divorce, child custody, maintenance, domestic violence protection, and succession matters.",
    overview:
      "Family law matters carry profound emotional and personal stakes. Nyay Dwaar approaches matrimonial, guardianship, and inheritance issues with restraint, privacy, and clarity—exploring dignified negotiated settlements through mediation wherever constructive, while safeguarding statutory rights before Family Courts and appellate benches when litigation is necessary.",
    scopeItems: [
      "Mutual-consent divorce petitions and contested matrimonial proceedings",
      "Maintenance, alimony, and interim support under applicable personal laws and BNSS",
      "Child custody, visitation rights, and guardianship petitions",
      "Protection orders under the Protection of Women from Domestic Violence Act",
      "Restitution of conjugal rights, annulment, and Family Court mediation support",
      "Succession certificates, letters of administration, and family settlements",
    ],
    situations: [
      "Seeking structured clarity on rights and obligations before separation",
      "Arranging parenting schedules and financial maintenance agreements",
      "Addressing domestic safety concerns or contested inheritance claims",
    ],
    processSteps: [
      { step: "01", title: "Confidential Assessment", detail: "Listening to facts, personal-law applicability, safety needs, and children's best interests." },
      { step: "02", title: "Mediation or Protection", detail: "Evaluating amicable settlement pathways or seeking urgent protective/interim maintenance relief." },
      { step: "03", title: "Petition & Disclosures", detail: "Drafting pleadings and mandatory income/asset disclosure affidavits where required." },
      { step: "04", title: "Resolution & Decree", detail: "Recording enforceable consent terms or advancing evidence toward Family Court adjudication." },
    ],
    documents: [
      "Marriage certificate, wedding card, or proof of solemnisation",
      "Address and identity records of spouses and birth certificates of children",
      "Financial records (income disclosures, tax returns, property details where maintenance applies)",
      "Prior mediation notices, complaints, or court orders, if any",
    ],
    statutes: [
      { act: "Hindu Marriage Act, 1955 / Special Marriage Act, 1954 / applicable personal laws", note: "Governs marriage, judicial separation, divorce, and maintenance depending on applicable law." },
      { act: "Protection of Women from Domestic Violence Act, 2005", note: "Provides civil protective, residence, monetary, and custody remedies." },
      { act: "Bharatiya Nagarik Suraksha Sanhita, 2023 (Section 144)", note: "Replaces Section 125 CrPC for maintenance claims instituted from 1 July 2024.", transitionNote: "Earlier proceedings remain governed by Section 125 CrPC, 1973." },
    ],
    jurisdictionNote: "Personal-law rights differ across Hindu, Muslim, Christian, Parsi, and secular frameworks; verify applicable statutory regime during consultation.",
    relatedSlugs: ["court-marriage-services", "will-drafting", "arbitration-and-mediation"],
    faqs: [
      { question: "Is mediation mandatory in Family Court disputes?", answer: "Family Courts Act provisions strongly encourage conciliation/mediation before contested trial proceeds, subject to safety exceptions." },
    ],
    hi: { title: "पारिवारिक एवं वैवाहिक कानून", shortSummary: "आपसी सहमति से तलाक, भरण-पोषण, बाल संरक्षण, घरेलू हिंसा एवं उत्तराधिकार मामलों में संवेदनशील परामर्श।" },
    pa: { title: "ਪਰਿਵਾਰਕ ਅਤੇ ਵਿਆਹੁਤਾ ਕਾਨੂੰਨ", shortSummary: "ਤਲਾਕ, ਗੁਜ਼ਾਰਾ ਭੱਤਾ, ਬੱਚਿਆਂ ਦੀ ਕਸਟਡੀ ਅਤੇ ਘਰੇਲੂ ਸੁਰੱਖਿਆ ਮਾਮਲਿਆਂ ਵਿੱਚ ਸਹਾਇਤਾ।" },
  },
  {
    code: "ND-17",
    slug: "gst-disputes",
    title: "GST Disputes",
    categorySlug: "corporate-tax-financial-cyber",
    layoutVariant: "BRIEF",
    heroImageUrl: "/images/corporate-travertine-stair.jpg",
    isFeatured: false,
    shortSummary:
      "Procedural assistance for GST show-cause notices, ITC mismatches, audit replies, first appeals, and writ remedies coordinated alongside tax accountants.",
    overview:
      "Goods and Services Tax disputes frequently revolve around input tax credit (ITC) eligibility, classification mismatches, limitation validity of extended-period notices, and adherence to principles of natural justice. Legal drafting pairs factual reconciliations with statutory precedent so issues are addressed early at the adjudication stage.",
    scopeItems: [
      "Replies to ASMT-10 scrutiny notices, audit observations, and DRC-01 show-cause notices",
      "Representation regarding ITC denial, Section 73/74/74A proceedings, and registration cancellations",
      "Filing appeals before the Appellate Authority and preparing for GSTAT proceedings",
      "E-way bill interception, detention, and penalty response drafting",
      "High Court writ petitions challenging jurisdictional defects or denial of hearing",
    ],
    situations: [
      "Receiving an adjudication order or SCN alleging excess ITC or tax shortfall",
      "Suspension or retrospective cancellation of GST registration halting operations",
      "Disputed detention of goods in transit over technical e-way bill errors",
    ],
    processSteps: [
      { step: "01", title: "Notice & Limitation Audit", detail: "Checking issuance dates, statutory periods, portal upload validity, and relied-upon documents." },
      { step: "02", title: "Reconciliation Alignment", detail: "Working alongside the client's CA on GSTR-1/2B/3B reconciliations and invoice trails." },
      { step: "03", title: "Speaking Reply & Hearing", detail: "Drafting legal submissions preserving factual and jurisdictional objections." },
      { step: "04", title: "Appellate / Writ Escalation", detail: "Calculating pre-deposit rules and filing timely appeals or writ challenges where warranted." },
    ],
    documents: [
      "Portal notices, summaries (DRC-01/DRC-07), and annexures",
      "GSTR-1, GSTR-2B, GSTR-3B returns and reconciliation sheets",
      "Tax invoices, e-way bills, transport receipts, and bank payment proofs",
      "Prior replies and hearing acknowledgements",
    ],
    statutes: [
      { act: "Central Goods and Services Tax Act, 2017 & State GST Acts", note: "Framework for demand adjudication, ITC, appeals, and penalties, including Finance Act, 2024 unified Section 74A amendments for FY 2024–25 onward." },
    ],
    jurisdictionNote: "Appeal limitation periods (typically 3 months + 1 condonable month before First Appellate Authority) are strict; verify notice communication dates carefully.",
    relatedSlugs: ["income-tax-matters", "corporate-and-business-law", "legal-research"],
    faqs: [
      { question: "Should legal counsel coordinate with our existing Chartered Accountant?", answer: "Yes. Tax disputes combine accounting reconciliation with statutory interpretation and natural-justice safeguards—joint coordination yields stronger submissions." },
    ],
    hi: { title: "जीएसटी विवाद सेवाएँ", shortSummary: "जीएसटी नोटिस, आईटीसी अस्वीकृति, पंजीकरण निरस्तीकरण और अपीलों में विधिक प्रतिनिधित्व।" },
    pa: { title: "ਜੀਐਸਟੀ (GST) ਵਿਵਾਦ", shortSummary: "GST ਨੋਟਿਸ, ITC ਵਿਵਾਦ ਅਤੇ ਅਪੀਲਾਂ ਲਈ ਕਾਨੂੰਨੀ ਪ੍ਰਤੀਨਿਧਤਾ।" },
  },
  {
    code: "ND-18",
    slug: "immigration-and-visa-services",
    title: "Immigration and Visa Services",
    categorySlug: "corporate-tax-financial-cyber",
    layoutVariant: "ADVISORY",
    heroImageUrl: "/images/hero-dwaar-courtyard.jpg",
    isFeatured: false,
    shortSummary:
      "Legal documentation review, Indian statutory compliance for foreign nationals, FRRO guidance, OCI/citizenship queries, and visa-refusal documentation audits.",
    overview:
      "Cross-border mobility involves layered Indian and foreign statutory documentation. Nyay Dwaar assists strictly with legal documentation review, Indian immigration compliance (FRRO/OCI/employment visas), affidavit/PoA preparation, and explaining documentary gaps after refusals—without acting as a recruitment agency or guaranteeing visa approvals.",
    scopeItems: [
      "Review of supporting legal affidavits, sponsorship deeds, and financial declarations",
      "Guidance on Indian visa extensions, FRRO registration, and OCI eligibility documentation",
      "Legal review of foreign-country refusal letters to assess factual/documentary discrepancies",
      "Apostille, MEA attestation, and court-record verification guidance for emigration",
      "Look-out circular (LOC) / passport-impounding legal review in Indian courts",
    ],
    situations: [
      "Preparing notarised affidavits, consent letters for minors, or marital proofs for embassies",
      "Challenging passport refusal/impounding or pending Look-Out Circular restrictions in India",
      "Ensuring Indian-origin or foreign employees comply with local registration rules",
    ],
    processSteps: [
      { step: "01", title: "Scope & Legal Check", detail: "Separating Indian legal compliance issues from foreign consular discretion." },
      { step: "02", title: "Document Audit", detail: "Checking consistency across passports, birth/marriage certificates, and prior filings." },
      { step: "03", title: "Drafting & Attestation", detail: "Preparing compliant affidavits, explanations, or writ petitions where passport rights are impacted." },
      { step: "04", title: "Compliance Follow-up", detail: "Tracking apostille/MEA or judicial directions through lawful channels." },
    ],
    documents: [
      "Passport bio pages, visa stamps, and prior refusal letters (if any)",
      "Civil status records (birth, marriage, name-change gazette, educational credentials)",
      "FRRO notices, passport-office communications, or pending court records",
    ],
    statutes: [
      { act: "Passports Act, 1967", note: "Governs issuance, refusal, renewal, and impounding of Indian passports." },
      { act: "Citizenship Act, 1955", note: "Covers Indian citizenship and Overseas Citizen of India (OCI) framework." },
      { act: "Applicable Indian Immigration & Foreigners Framework", note: "Governs entry, stay, and registration requirements for foreign nationals; verify current notified rules." },
    ],
    jurisdictionNote: "Visa issuance rests solely with sovereign embassies and consulates; Nyay Dwaar does not guarantee foreign visa approvals or operate as an overseas placement agent.",
    relatedSlugs: ["affidavit-services", "court-marriage-services", "document-verification"],
    faqs: [
      { question: "Can a lawyer guarantee approval of a foreign tourist, study, or work visa?", answer: "No. Sovereign immigration authorities exercise independent discretion; legal assistance addresses documentation integrity and Indian statutory compliance." },
    ],
    hi: { title: "आप्रवासन एवं वीज़ा विधिक सेवाएँ", shortSummary: "पासपोर्ट, ओसीआई, एफआरआरओ अनुपालन एवं वीज़ा दस्तावेज़ों की विधिक समीक्षा।" },
    pa: { title: "ਇਮੀਗ੍ਰੇਸ਼ਨ ਅਤੇ ਵੀਜ਼ਾ ਕਾਨੂੰਨੀ ਸੇਵਾਵਾਂ", shortSummary: "ਪਾਸਪੋਰਟ, OCI, FRRO ਅਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਕਾਨੂੰਨੀ ਸਮੀਖਿਆ।" },
  },
];
