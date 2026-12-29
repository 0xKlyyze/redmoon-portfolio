"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, LifeBuoy, Mail, MapPin } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CompanyInfo } from "@/types";
import { FOUNDER, ORG, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";
import {
  BrandWordmark,
  Dialog,
  InlineLink,
  KeyValueList,
  Tabs,
  TRANSITION_MICRO,
  type TabOption,
} from "@/components/ds";

type StudioTab = "studio" | "contact" | "legal";

const STUDIO_TABS: readonly TabOption<StudioTab>[] = [
  { id: "studio", label: "Studio" },
  { id: "contact", label: "Contact" },
  { id: "legal", label: "Legal" },
];

const LEGAL_COMPANY_KEYS: Record<LegalSlug, keyof NonNullable<CompanyInfo["legal"]>> = {
  "privacy-policy": "privacyPolicy",
  "terms-of-service": "termsOfService",
  "cookie-policy": "cookiePolicy",
  "refund-policy": "refundPolicy",
};

const SOCIAL_LABELS: Record<string, string> = {
  twitter: "X",
  linkedin: "LinkedIn",
  github: "GitHub",
  discord: "Discord",
  youtube: "YouTube",
  instagram: "Instagram",
};

export default function CompanyModal() {
  const isOpen = useAppStore((state) => state.isCompanyModalOpen);
  const setOpen = useAppStore((state) => state.setCompanyModalOpen);

  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>("studio");

  useEffect(() => {
    if (!isOpen || companyInfo) return;
    let cancelled = false;

    fetch("/api/settings/company")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.company) {
          setCompanyInfo(data.company);
        }
      })
      .catch(() => {
        // Static ORG defaults remain visible if Firestore is unreachable.
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, companyInfo]);

  const description = companyInfo?.seo?.description || ORG.descriptionLong;
  const foundedYear = companyInfo?.foundedYear || ORG.buildingSince;
  const email = companyInfo?.contact?.email || ORG.email;
  const supportEmail = companyInfo?.contact?.supportEmail || ORG.supportEmail;

  const address = (() => {
    if (companyInfo?.address) {
      const { street, city, state, postalCode, country } = companyInfo.address;
      const joined = [street, city, state, postalCode, country].filter(Boolean).join(", ");
      if (joined) return joined;
    }
    return formatAddress();
  })();

  const socialEntries: [string, string][] = companyInfo?.social
    ? (Object.entries(companyInfo.social).filter(([, url]) => Boolean(url)) as [string, string][])
    : [
        ["twitter", "https://x.com/redmoonsystems"],
        ["linkedin", "https://www.linkedin.com/company/redmoon-systems/"],
        ["github", "https://github.com/0xKlyyze"],
      ];

  return (
    <Dialog
      open={isOpen}
      onClose={() => setOpen(false)}
      ariaLabel="About Redmoon"
      header={
        <div className="space-y-2">
          <BrandWordmark className="h-9" />
          <p className="text-[13px] text-ink-muted">
            Building since {foundedYear} · Tallinn, Estonia
          </p>
        </div>
      }
      footer={
        <div className="flex items-center justify-between gap-4 text-[11.5px] font-mono text-ink-muted">
          <span>
            © {new Date().getFullYear()} {ORG.legalName}
          </span>
          <InlineLink href="/about" tone="muted" arrow="right" className="font-sans text-[12px]">
            Full profile
          </InlineLink>
        </div>
      }
    >
      <Tabs
        items={STUDIO_TABS}
        value={activeTab}
        onChange={setActiveTab}
        layoutId="studio-dialog-tabs"
        className="mb-6"
      />

      <AnimatePresence mode="wait">
        {activeTab === "studio" && (
          <motion.div
            key="studio"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TRANSITION_MICRO}
            className="space-y-6"
          >
            <p className="text-[14px] leading-[1.7] text-ink-secondary">{description}</p>

            <KeyValueList
              items={[
                { label: "Legal entity", value: ORG.legalName },
                { label: "Registry code", value: ORG.registryCode },
                { label: "Founder", value: FOUNDER.name },
              ]}
            />
          </motion.div>
        )}

        {activeTab === "contact" && (
          <motion.div
            key="contact"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TRANSITION_MICRO}
            className="space-y-6"
          >
            <div className="space-y-3.5">
              <a
                href={`mailto:${email}`}
                className="group rm-focus flex items-center justify-between gap-3 py-1 text-[14px] text-ink-secondary hover:text-ink transition-colors duration-160 ease-optical"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-ink-muted stroke-[1.6] shrink-0" aria-hidden="true" />
                  <span className="truncate">{email}</span>
                </span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-160 ease-optical group-hover:text-ink group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]"
                  aria-hidden="true"
                />
              </a>

              <a
                href={`mailto:${supportEmail}`}
                className="group rm-focus flex items-center justify-between gap-3 py-1 text-[14px] text-ink-secondary hover:text-ink transition-colors duration-160 ease-optical"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <LifeBuoy className="w-4 h-4 text-ink-muted stroke-[1.6] shrink-0" aria-hidden="true" />
                  <span className="truncate">{supportEmail}</span>
                </span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-160 ease-optical group-hover:text-ink group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]"
                  aria-hidden="true"
                />
              </a>

              {address && (
                <div className="flex items-start gap-3 py-1 text-[13.5px] text-ink-muted leading-relaxed">
                  <MapPin className="w-4 h-4 mt-0.5 text-ink-muted stroke-[1.6] shrink-0" aria-hidden="true" />
                  <span>{address}</span>
                </div>
              )}
            </div>

            {socialEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-[12px]">
                {socialEntries.map(([platform, url]) => (
                  <InlineLink key={platform} href={url} arrow="up-right">
                    {SOCIAL_LABELS[platform.toLowerCase()] ?? platform}
                  </InlineLink>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "legal" && (
          <motion.div
            key="legal"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TRANSITION_MICRO}
          >
            <ul className="space-y-1">
              {LEGAL_SLUGS.map((slug) => {
                const override = companyInfo?.legal?.[LEGAL_COMPANY_KEYS[slug]];
                const href = override?.startsWith("http") ? override : `/legal/${slug}`;
                return (
                  <li key={slug}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rm-focus flex items-center justify-between gap-4 py-2.5 text-[14px] text-ink-secondary hover:text-ink transition-colors duration-160 ease-optical"
                    >
                      <span>{LEGAL_TITLES[slug]}</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-160 ease-optical group-hover:text-ink group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </Dialog>
  );
}
