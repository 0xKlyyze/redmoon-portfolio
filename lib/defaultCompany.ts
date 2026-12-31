import type { CompanyInfo } from "@/types";

export type CompanySource = "static" | "firestore" | "static_fallback" | "static_error";

export const DEFAULT_COMPANY_INFO: CompanyInfo = {
  companyName: "Redmoon",
  tagline: "Designing software for people and agents",
  foundedYear: 2025,
  contact: {
    email: "contact@redmoon.red",
    supportEmail: "support@redmoon.red",
    phone: "+817085382026",
  },
  address: {
    street: "Ruunaoja tn 3",
    city: "Tallinn",
    state: "Harju maakond",
    postalCode: "11415",
    country: "Estonia",
  },
  social: {
    twitter: "https://x.com/redmoonsystems",
    linkedin: "https://www.linkedin.com/company/redmoon-systems/",
    github: "https://github.com/0xKlyyze",
  },
  legal: {
    privacyPolicy: "https://redmoon.red/legal/privacy-policy",
    termsOfService: "https://redmoon.red/legal/terms-of-service",
    cookiePolicy: "https://redmoon.red/legal/cookie-policy",
    refundPolicy: "https://redmoon.red/legal/refund-policy",
  },
  seo: {
    title: "Redmoon | Design-led software studio",
    description:
      "Redmoon is an independent software studio with a design habit and a bet. The bet: software is about to be driven as much by agents as by people, so we design products where the AI works inside the interface instead of answering questions beside it. Yomimaru, our Japanese reading app, puts the tutor inside the sentence you are reading rather than in a panel next to it. Tangence, our task manager for solo founders, lets AI sort every bug and idea you capture before your coding agent picks it up. Yomitabi, our travel journal of Japan, takes Yomimaru's Japanese layer on the road.",
    keywords: [
      "redmoon",
      "software studio",
      "design-led software",
      "ai agent software",
      "yomimaru",
      "yomitabi",
      "tangence",
      "independent software studio",
    ],
  },
  branding: {
    logo: "/redmoon-logo.png",
    primaryColor: "#de1f31",
    secondaryColor: "#171b25",
  },
};
