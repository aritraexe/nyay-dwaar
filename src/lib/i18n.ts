export const SUPPORTED_LOCALES = ["en", "hi", "pa"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

export const LOCALE_LABELS: Record<Locale, { label: string; native: string; htmlLang: string; ogLocale: string }> = {
  en: { label: "English", native: "EN", htmlLang: "en-IN", ogLocale: "en_IN" },
  hi: { label: "Hindi", native: "हिन्दी", htmlLang: "hi-IN", ogLocale: "hi_IN" },
  pa: { label: "Punjabi", native: "ਪੰਜਾਬੀ", htmlLang: "pa-IN", ogLocale: "pa_IN" },
};

export interface UiDictionary {
  brandName: string;
  tagline: string;
  nav: {
    services: string;
    approach: string;
    advocates: string;
    knowledge: string;
    about: string;
    careers: string;
    contact: string;
    bookConsultation: string;
    search: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    scrollHint: string;
    fallbackCaption: string;
  };
  sections: {
    pillarsLabel: string;
    pillarsTitle: string;
    practiceIndexLabel: string;
    practiceIndexTitle: string;
    viewAllServices: string;
    approachLabel: string;
    approachTitle: string;
    knowledgeLabel: string;
    knowledgeTitle: string;
    readArticle: string;
    consultationLabel: string;
    consultationTitle: string;
    consultationCopy: string;
    scheduleOnline: string;
    contactDesk: string;
    provisionalNotice: string;
    pendingReviewBadge: string;
  };
  footer: {
    practiceHeading: string;
    chambersHeading: string;
    complianceHeading: string;
    copyright: string;
    bciFootnote: string;
    adminPortal: string;
  };
  common: {
    exploreService: string;
    overview: string;
    scope: string;
    situations: string;
    process: string;
    documents: string;
    statutes: string;
    faqs: string;
    relatedServices: string;
    backToDirectory: string;
    submitEnquiry: string;
    languageDraftNote: string;
  };
}

const EN_DICT: UiDictionary = {
  brandName: "Nyay Dwaar",
  tagline: "Gateway to Clear, Considered Legal Counsel",
  nav: {
    services: "Services",
    approach: "Approach",
    advocates: "Advocates",
    knowledge: "Knowledge",
    about: "About",
    careers: "Careers",
    contact: "Contact",
    bookConsultation: "Book Consultation",
    search: "Search",
  },
  hero: {
    eyebrow: "Information Platform · Indian Legal Practice",
    headline: "A quiet threshold to clear, considered legal counsel.",
    subheadline:
      "Structured guidance across 35 practice areas, transparent procedural insight, and confidential consultation scheduling—presented strictly in accordance with professional conduct norms.",
    primaryCta: "Explore Practice Directory",
    secondaryCta: "Book a Consultation",
    scrollHint: "Scroll to enter the chambers",
    fallbackCaption: "Nyay Dwaar — Architectural Threshold Motif",
  },
  sections: {
    pillarsLabel: "Practice Architecture",
    pillarsTitle: "Four disciplines spanning advocacy, documentation, property, and enterprise.",
    practiceIndexLabel: "Complete Catalogue",
    practiceIndexTitle: "Thirty-five structured legal practice guides.",
    viewAllServices: "Browse Full 35-Service Index",
    approachLabel: "Our Approach",
    approachTitle: "Evidence before posture. Restraint in every written word.",
    knowledgeLabel: "Knowledge Centre",
    knowledgeTitle: "Statutory updates and plain-language procedural guides.",
    readArticle: "Read Note",
    consultationLabel: "Consultations",
    consultationTitle: "Begin with a structured, confidential conversation.",
    consultationCopy:
      "Schedule an online video or in-person consultation directly through our live availability calendar, or submit a validated enquiry to receive a tracked reference number.",
    scheduleOnline: "Schedule Appointment",
    contactDesk: "Submit an Enquiry",
    provisionalNotice:
      "Pre-launch configuration: organisation contact details, advocate credentials, fees, and live payments remain clearly marked placeholders until approved in Admin Settings.",
    pendingReviewBadge: "Pending Legal Verification",
  },
  footer: {
    practiceHeading: "Practice Areas",
    chambersHeading: "Chambers",
    complianceHeading: "Consult & Compliance",
    copyright: "Nyay Dwaar. All rights reserved.",
    bciFootnote:
      "Informational website prepared with awareness of Rule 36, Chapter II, Part VI of the Bar Council of India Rules. Not an advertisement or solicitation.",
    adminPortal: "Admin Portal",
  },
  common: {
    exploreService: "Read Guide",
    overview: "Overview",
    scope: "Scope of Assistance",
    situations: "Relevant Situations",
    process: "General Stages & Procedure",
    documents: "Typical Documentation Considerations",
    statutes: "Relevant Statutory Framework",
    faqs: "Frequently Asked Questions",
    relatedServices: "Related Practice Areas",
    backToDirectory: "All 35 Legal Services",
    submitEnquiry: "Enquire About This Service",
    languageDraftNote:
      "Regional-language summaries are flagged as drafts awaiting professional legal translation review. English remains the authoritative reference during staging.",
  },
};

const HI_DICT: UiDictionary = {
  brandName: "न्याय द्वार",
  tagline: "स्पष्ट, संतुलित एवं सुविचारित विधिक मार्गदर्शन का प्रवेश द्वार",
  nav: {
    services: "सेवाएँ",
    approach: "दृष्टिकोण",
    advocates: "अधिवक्ता",
    knowledge: "ज्ञान केंद्र",
    about: "परिचय",
    careers: "करियर",
    contact: "संपर्क",
    bookConsultation: "परामर्श बुक करें",
    search: "खोजें",
  },
  hero: {
    eyebrow: "सूचनात्मक मंच · भारतीय विधिक अभ्यास",
    headline: "स्पष्ट और संतुलित विधिक परामर्श का शांत प्रवेश द्वार।",
    subheadline:
      "35 विधिक सेवा क्षेत्रों में सुव्यवस्थित जानकारी, प्रक्रियागत स्पष्टता और गोपनीय परामर्श समय-निर्धारण—पेशेवर आचार संहिता के अनुरूप प्रस्तुत।",
    primaryCta: "सभी 35 सेवाएँ देखें",
    secondaryCta: "परामर्श बुक करें",
    scrollHint: "अधिक जानने के लिए स्क्रॉल करें",
    fallbackCaption: "न्याय द्वार — वास्तुशिल्प प्रवेश रूपांकन",
  },
  sections: {
    pillarsLabel: "अभ्यास संरचना",
    pillarsTitle: "वाद, दस्तावेज़ीकरण, संपत्ति और व्यावसायिक कानून के चार प्रमुख स्तंभ।",
    practiceIndexLabel: "संपूर्ण सूची",
    practiceIndexTitle: "पैंतीस सुव्यवस्थित विधिक सेवा मार्गदर्शिकाएँ।",
    viewAllServices: "संपूर्ण 35 सेवाएँ देखें",
    approachLabel: "हमारा दृष्टिकोण",
    approachTitle: "तर्कों से पहले साक्ष्य। प्रत्येक शब्द में संयम।",
    knowledgeLabel: "विधिक ज्ञान केंद्र",
    knowledgeTitle: "कानूनी संशोधन और सरल भाषा में प्रक्रियागत मार्गदर्शिकाएँ।",
    readArticle: "लेख पढ़ें",
    consultationLabel: "परामर्श",
    consultationTitle: "एक व्यवस्थित एवं गोपनीय संवाद के साथ शुरुआत करें।",
    consultationCopy:
      "उपलब्ध समय-सारणी से ऑनलाइन या व्यक्तिगत परामर्श निर्धारित करें, अथवा संदर्भ संख्या सहित सुरक्षित जांच प्रपत्र जमा करें।",
    scheduleOnline: "समय निर्धारित करें",
    contactDesk: "पूछताछ भेजें",
    provisionalNotice:
      "पूर्व-प्रकाशन स्थिति: संगठन के संपर्क विवरण, अधिवक्ता विवरण, शुल्क और भुगतान प्रणाली अनुमोदन तक प्लेसहोल्डर के रूप में चिह्नित हैं।",
    pendingReviewBadge: "विधिक समीक्षा लंबित",
  },
  footer: {
    practiceHeading: "प्रमुख सेवाएँ",
    chambersHeading: "संस्थान",
    complianceHeading: "परामर्श एवं अनुपालन",
    copyright: "न्याय द्वार। सर्वाधिकार सुरक्षित।",
    bciFootnote:
      "बार काउंसिल ऑफ इंडिया नियम 36 के अनुरूप सूचनात्मक वेबसाइट। यह कोई विज्ञापन या कार्य आमंत्रण नहीं है।",
    adminPortal: "एडमिन पोर्टल",
  },
  common: {
    exploreService: "विवरण देखें",
    overview: "परिचय",
    scope: "सहायता का दायरा",
    situations: "प्रमुख परिस्थितियाँ",
    process: "सामान्य प्रक्रिया चरण",
    documents: "आवश्यक दस्तावेज़ विचार",
    statutes: "संबंधित अधिनियम",
    faqs: "सामान्य प्रश्न",
    relatedServices: "संबंधित विधिक सेवाएँ",
    backToDirectory: "सभी 35 सेवाएँ",
    submitEnquiry: "इस सेवा के बारे में पूछें",
    languageDraftNote:
      "हिन्दी सारांश पेशेवर विधिक अनुवाद समीक्षा की प्रतीक्षा में प्रारूप (Draft) के रूप में चिह्नित हैं। प्रामाणिक संदर्भ के लिए अंग्रेज़ी पाठ देखें।",
  },
};

const PA_DICT: UiDictionary = {
  brandName: "ਨਿਆਂ ਦੁਆਰ",
  tagline: "ਸਪਸ਼ਟ, ਸੰਤੁਲਿਤ ਅਤੇ ਸੋਚ-ਸਮਝ ਕੇ ਕਾਨੂੰਨੀ ਸਲਾਹ ਦਾ ਪ੍ਰਵੇਸ਼ ਦੁਆਰ",
  nav: {
    services: "ਸੇਵਾਵਾਂ",
    approach: "ਪਹੁੰਚ",
    advocates: "ਵਕੀਲ",
    knowledge: "ਗਿਆਨ ਕੇਂਦਰ",
    about: "ਬਾਰੇ",
    careers: "ਕੈਰੀਅਰ",
    contact: "ਸੰਪਰਕ",
    bookConsultation: "ਸਲਾਹ ਬੁੱਕ ਕਰੋ",
    search: "ਖੋਜੋ",
  },
  hero: {
    eyebrow: "ਜਾਣਕਾਰੀ ਮੰਚ · ਭਾਰਤੀ ਕਾਨੂੰਨੀ ਅਭਿਆਸ",
    headline: "ਸਪਸ਼ਟ ਅਤੇ ਭਰੋਸੇਮੰਦ ਕਾਨੂੰਨੀ ਸਲਾਹ ਦਾ ਸ਼ਾਂਤ ਪ੍ਰਵੇਸ਼ ਦੁਆਰ।",
    subheadline:
      "35 ਕਾਨੂੰਨੀ ਸੇਵਾ ਖੇਤਰਾਂ ਦੀ ਸੁਚੱਜੀ ਜਾਣਕਾਰੀ, ਪ੍ਰਕਿਰਿਆ ਸਪਸ਼ਟਤਾ ਅਤੇ ਗੋਪਨੀਯ ਮੁਲਾਕਾਤ ਸਮਾਂ-ਨਿਰਧਾਰਨ—ਪੇਸ਼ੇਵਰ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਪੇਸ਼।",
    primaryCta: "ਸਾਰੀਆਂ 35 ਸੇਵਾਵਾਂ ਵੇਖੋ",
    secondaryCta: "ਸਲਾਹ ਬੁੱਕ ਕਰੋ",
    scrollHint: "ਅੱਗੇ ਵੇਖਣ ਲਈ ਸਕ੍ਰੋਲ ਕਰੋ",
    fallbackCaption: "ਨਿਆਂ ਦੁਆਰ — ਆਰਕੀਟੈਕਚਰਲ ਚਿੰਨ੍ਹ",
  },
  sections: {
    pillarsLabel: "ਅਭਿਆਸ ਢਾਂਚਾ",
    pillarsTitle: "ਮੁਕੱਦਮੇਬਾਜ਼ੀ, ਦਸਤਾਵੇਜ਼, ਜਾਇਦਾਦ ਅਤੇ ਵਪਾਰਕ ਕਾਨੂੰਨ ਦੇ ਚਾਰ ਥੰਮ੍ਹ।",
    practiceIndexLabel: "ਪੂਰੀ ਸੂਚੀ",
    practiceIndexTitle: "ਪੈਂਤੀ ਸੁਚੱਜੀਆਂ ਕਾਨੂੰਨੀ ਸੇਵਾ ਗਾਈਡਾਂ।",
    viewAllServices: "ਸਾਰੀਆਂ 35 ਸੇਵਾਵਾਂ ਵੇਖੋ",
    approachLabel: "ਸਾਡੀ ਪਹੁੰਚ",
    approachTitle: "ਦਾਅਵਿਆਂ ਤੋਂ ਪਹਿਲਾਂ ਸਬੂਤ। ਹਰ ਸ਼ਬਦ ਵਿੱਚ ਸੰਜਮ।",
    knowledgeLabel: "ਕਾਨੂੰਨੀ ਗਿਆਨ ਕੇਂਦਰ",
    knowledgeTitle: "ਕਾਨੂੰਨੀ ਸੋਧਾਂ ਅਤੇ ਸਧਾਰਨ ਭਾਸ਼ਾ ਵਿੱਚ ਮਾਰਗਦਰਸ਼ਨ।",
    readArticle: "ਲੇਖ ਪੜ੍ਹੋ",
    consultationLabel: "ਮੁਲਾਕਾਤ",
    consultationTitle: "ਇੱਕ ਸੁਚੱਜੀ ਅਤੇ ਗੋਪਨੀਯ ਗੱਲਬਾਤ ਨਾਲ ਸ਼ੁਰੂਆਤ ਕਰੋ।",
    consultationCopy:
      "ਉਪਲਬਧ ਸਮਾਂ-ਸਾਰਣੀ ਰਾਹੀਂ ਆਨਲਾਈਨ ਜਾਂ ਨਿੱਜੀ ਸਲਾਹ ਬੁੱਕ ਕਰੋ, ਜਾਂ ਰੈਫਰੈਂਸ ਨੰਬਰ ਨਾਲ ਪੁੱਛਗਿੱਛ ਭੇਜੋ।",
    scheduleOnline: "ਸਮਾਂ ਬੁੱਕ ਕਰੋ",
    contactDesk: "ਪੁੱਛਗਿੱਛ ਭੇਜੋ",
    provisionalNotice:
      "ਪ੍ਰੀ-ਲਾਂਚ ਸਥਿਤੀ: ਸੰਸਥਾ ਦੇ ਸੰਪਰਕ ਵੇਰਵੇ, ਵਕੀਲਾਂ ਦੇ ਪ੍ਰੋਫਾਈਲ, ਫੀਸ ਅਤੇ ਭੁਗਤਾਨ ਪ੍ਰਣਾਲੀ ਮਨਜ਼ੂਰੀ ਤੱਕ ਪਲੇਸਹੋਲਡਰ ਹਨ।",
    pendingReviewBadge: "ਕਾਨੂੰਨੀ ਸਮੀਖਿਆ ਬਕਾਇਆ",
  },
  footer: {
    practiceHeading: "ਸੇਵਾ ਖੇਤਰ",
    chambersHeading: "ਸੰਸਥਾ",
    complianceHeading: "ਸਲਾਹ ਅਤੇ ਪਾਲਣਾ",
    copyright: "ਨਿਆਂ ਦੁਆਰ। ਸਾਰੇ ਅਧਿਕਾਰ ਸੁਰੱਖਿਅਤ।",
    bciFootnote:
      "ਬਾਰ ਕੌਂਸਲ ਆਫ਼ ਇੰਡੀਆ ਨਿਯਮ 36 ਅਨੁਸਾਰ ਜਾਣਕਾਰੀ ਵੈੱਬਸਾਈਟ। ਇਹ ਕੋਈ ਇਸ਼ਤਿਹਾਰ ਜਾਂ ਕੰਮ ਦੀ ਬੇਨਤੀ ਨਹੀਂ ਹੈ।",
    adminPortal: "ਐਡਮਿਨ ਪੋਰਟਲ",
  },
  common: {
    exploreService: "ਵੇਰਵਾ ਵੇਖੋ",
    overview: "ਜਾਣ-ਪਛਾਣ",
    scope: "ਸਹਾਇਤਾ ਦਾ ਦਾਇਰਾ",
    situations: "ਮੁੱਖ ਸਥਿਤੀਆਂ",
    process: "ਪ੍ਰਕਿਰਿਆ ਦੇ ਪੜਾਅ",
    documents: "ਦਸਤਾਵੇਜ਼ੀ ਵਿਚਾਰ",
    statutes: "ਸੰਬੰਧਿਤ ਕਾਨੂੰਨ",
    faqs: "ਆਮ ਸਵਾਲ",
    relatedServices: "ਸੰਬੰਧਿਤ ਸੇਵਾਵਾਂ",
    backToDirectory: "ਸਾਰੀਆਂ 35 ਸੇਵਾਵਾਂ",
    submitEnquiry: "ਇਸ ਸੇਵਾ ਬਾਰੇ ਪੁੱਛੋ",
    languageDraftNote:
      "ਪੰਜਾਬੀ ਸੰਖੇਪ ਪੇਸ਼ੇਵਰ ਕਾਨੂੰਨੀ ਅਨੁਵਾਦ ਸਮੀਖਿਆ ਦੀ ਉਡੀਕ ਵਿੱਚ ਡਰਾਫਟ ਹਨ। ਅੰਤਿਮ ਹਵਾਲੇ ਲਈ ਅੰਗਰੇਜ਼ੀ ਪਾਠ ਵੇਖੋ।",
  },
};

const DICTS: Record<Locale, UiDictionary> = { en: EN_DICT, hi: HI_DICT, pa: PA_DICT };

export function getDictionary(locale: Locale): UiDictionary {
  return DICTS[locale] ?? EN_DICT;
}
