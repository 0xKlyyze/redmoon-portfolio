"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { CompanyInfo } from "@/types";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";
import { ORG } from "@/lib/seo/entities";
import {
  BrandWordmark,
  SocialIcon,
  ArrowUpRightIcon,
  CRESCENT_UNIT_PATH,
} from "@/components/ds";
import { OccultationTabs, type OccultationTabItem } from "@/components/ds/OccultationTabs";

type ModalTab = "overview" | "connect" | "legal";

const MODAL_TABS: readonly OccultationTabItem<ModalTab>[] = [
  { id: "overview", label: "Overview" },
  { id: "connect", label: "Connect" },
  { id: "legal", label: "Legal" },
];

const LEGAL_DOC_META: Record<
  LegalSlug,
  {
    companyKey: keyof NonNullable<CompanyInfo["legal"]>;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "privacy-policy": { companyKey: "privacyPolicy", Icon: Icons.Lock },
  "terms-of-service": { companyKey: "termsOfService", Icon: Icons.FileText },
  "cookie-policy": { companyKey: "cookiePolicy", Icon: Icons.Cookie },
  "refund-policy": { companyKey: "refundPolicy", Icon: Icons.Receipt },
};

const PLATFORM_LABELS: Record<string, string> = {
  twitter: "X",
  x: "X",
  github: "GitHub",
  linkedin: "LinkedIn",
  discord: "Discord",
  youtube: "YouTube",
  instagram: "Instagram",
};

export default function CompanyModal() {
  const isOpen = useAppStore((state) => state.isCompanyModalOpen);
  const setOpen = useAppStore((state) => state.setCompanyModalOpen);

  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ModalTab>("overview");

  useEffect(() => {
    if (isOpen && !companyInfo) {
      const fetchCompanyInfo = async () => {
        try {
          setIsLoading(true);
          const response = await fetch("/api/settings/company");
          const data = await response.json();
          if (data.company) {
            setCompanyInfo(data.company);
          }
        } catch (error) {
          console.error("Failed to fetch company info:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchCompanyInfo();
    }
  }, [isOpen, companyInfo]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  const socialLinks = companyInfo?.social
    ? Object.entries(companyInfo.social).filter(([, url]) => Boolean(url))
    : [];

  const formattedAddress = (() => {
    if (!companyInfo?.address) return null;
    const { street, city, state, postalCode, country } = companyInfo.address;
    const parts = [street, city, state, postalCode, country].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  })();

  const swatches = [
    { label: "Vermilion", hex: companyInfo?.branding?.primaryColor || "#E4191C" },
    { label: "Obsidian", hex: "#08080A" },
    { label: "Alabaster", hex: "#F5F5F7" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Clean obsidian backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md"
          />

          {/* Dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-6"
          >
            <div className="pointer-events-auto relative w-full max-w-lg overflow-hidden rounded-xl border border-rm-border bg-rm-surface shadow-panel">
              {/* Close */}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close studio details"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-lg text-rm-ink-muted transition-colors hover:bg-rm-hover hover:text-rm-ink"
              >
                <Icons.X className="h-4 w-4" aria-hidden="true" />
              </button>

              {isLoading ? (
                <div className="flex h-72 flex-col items-center justify-center gap-4">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 100 100"
                    fill="none"
                    aria-hidden="true"
                    className="animate-pulse"
                  >
                    <path d={CRESCENT_UNIT_PATH} fill="#E4191C" />
                  </svg>
                  <span className="text-xs text-rm-ink-muted">Loading studio info</span>
                </div>
              ) : (
                <div>
                  {/* Centered Brand Header */}
                  <div className="px-6 pb-5 pt-8 text-center md:px-8">
                    <div className="flex justify-center">
                      <BrandWordmark className="h-7 w-auto md:h-8" />
                    </div>
                    <h2 id="company-modal-title" className="sr-only">
                      {companyInfo?.companyName || ORG.name}
                    </h2>

                    {companyInfo?.tagline && (
                      <p className="mx-auto mt-3 max-w-[40ch] text-sm leading-relaxed text-rm-ink-secondary">
                        {companyInfo.tagline}
                      </p>
                    )}

                    {/* Track-record metadata. Deliberately not "EST.": legal incorporation is 2026-05-13,
                        while foundedYear tracks when the brand started shipping. */}
                    {companyInfo?.foundedYear && (
                      <p className="mt-2 font-mono text-xs text-rm-ink-muted tabular-nums">
                        Building since {companyInfo.foundedYear} · {ORG.legalName}
                      </p>
                    )}
                  </div>

                  {/* Occultation Tab Switcher */}
                  <div className="px-6 pb-5 md:px-8">
                    <OccultationTabs
                      items={MODAL_TABS}
                      value={activeTab}
                      onChange={setActiveTab}
                      layoutId="company-modal-tab"
                      size="sm"
                      fullWidth
                      ariaLabel="Studio sections"
                    />
                  </div>

                  {/* Tab Body */}
                  <div className="custom-scrollbar max-h-[44vh] overflow-y-auto px-6 pb-6 md:px-8">
                    <AnimatePresence mode="wait">
                      {activeTab === "overview" && (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-6"
                        >
                          <p className="text-sm leading-relaxed text-rm-ink-secondary">
                            {companyInfo?.seo?.description || ORG.descriptionLong}
                          </p>

                          <div>
                            <h3 className="font-display text-xs font-semibold text-rm-ink-muted">
                              Brand palette
                            </h3>
                            <div className="mt-3 flex flex-wrap gap-5">
                              {swatches.map((swatch) => (
                                <div key={swatch.label} className="flex items-center gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="h-5 w-5 rounded border border-rm-border-strong"
                                    style={{ backgroundColor: swatch.hex }}
                                  />
                                  <div className="leading-tight">
                                    <div className="text-xs font-medium text-rm-ink">
                                      {swatch.label}
                                    </div>
                                    <div className="font-mono text-[11px] text-rm-ink-muted">
                                      {swatch.hex}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "connect" && (
                        <motion.div
                          key="connect"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-6"
                        >
                          <ul className="space-y-3">
                            {companyInfo?.contact?.email && (
                              <li>
                                <a
                                  href={`mailto:${companyInfo.contact.email}`}
                                  className="group flex items-center justify-between gap-3 py-1.5 text-sm text-rm-ink-secondary transition-colors hover:text-rm-ink"
                                >
                                  <span className="flex items-center gap-3">
                                    <SocialIcon platform="email" size={16} className="text-rm-ink-muted group-hover:text-rm-ink" />
                                    <span>
                                      <span className="block text-xs text-rm-ink-muted">General</span>
                                      <span className="font-medium text-rm-ink">{companyInfo.contact.email}</span>
                                    </span>
                                  </span>
                                  <ArrowUpRightIcon size={15} className="text-rm-ink-muted group-hover:text-rm-ink" />
                                </a>
                              </li>
                            )}

                            {companyInfo?.contact?.supportEmail && (
                              <li>
                                <a
                                  href={`mailto:${companyInfo.contact.supportEmail}`}
                                  className="group flex items-center justify-between gap-3 py-1.5 text-sm text-rm-ink-secondary transition-colors hover:text-rm-ink"
                                >
                                  <span className="flex items-center gap-3">
                                    <Icons.LifeBuoy className="h-4 w-4 text-rm-ink-muted group-hover:text-rm-ink" aria-hidden="true" />
                                    <span>
                                      <span className="block text-xs text-rm-ink-muted">Support</span>
                                      <span className="font-medium text-rm-ink">{companyInfo.contact.supportEmail}</span>
                                    </span>
                                  </span>
                                  <ArrowUpRightIcon size={15} className="text-rm-ink-muted group-hover:text-rm-ink" />
                                </a>
                              </li>
                            )}
                          </ul>

                          {socialLinks.length > 0 && (
                            <div>
                              <h3 className="font-display text-xs font-semibold text-rm-ink-muted">
                                Profiles
                              </h3>
                              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
                                {socialLinks.map(([platform, url]) => (
                                  <li key={platform}>
                                    <a
                                      href={url as string}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-sm text-rm-ink-secondary transition-colors hover:text-rm-ink"
                                    >
                                      <SocialIcon platform={platform} size={15} />
                                      <span>{PLATFORM_LABELS[platform.toLowerCase()] ?? platform}</span>
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {formattedAddress && (
                            <div className="flex items-start gap-3 pt-1">
                              <Icons.MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rm-ink-muted" aria-hidden="true" />
                              <div>
                                <p className="text-xs text-rm-ink-muted">Registered office</p>
                                <p className="mt-0.5 text-sm leading-relaxed text-rm-ink-secondary">
                                  {formattedAddress}
                                </p>
                              </div>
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
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <ul className="space-y-2">
                            {LEGAL_SLUGS.map((slug) => {
                              const { companyKey, Icon } = LEGAL_DOC_META[slug];
                              const override = companyInfo?.legal?.[companyKey];
                              const href = override?.startsWith("http")
                                ? override
                                : `/legal/${slug}`;

                              return (
                                <li key={slug}>
                                  <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm text-rm-ink-secondary transition-colors hover:bg-rm-hover hover:text-rm-ink"
                                  >
                                    <span className="flex items-center gap-3">
                                      <Icon className="h-4 w-4 shrink-0 text-rm-ink-muted group-hover:text-rm-ink" aria-hidden="true" />
                                      <span className="font-medium text-rm-ink">
                                        {LEGAL_TITLES[slug]}
                                      </span>
                                    </span>
                                    <ArrowUpRightIcon
                                      size={15}
                                      className="text-rm-ink-muted group-hover:text-rm-ink"
                                    />
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Quiet Footer */}
                  <div className="flex items-center justify-between border-t border-rm-border-subtle px-6 py-3.5 text-xs text-rm-ink-muted md:px-8">
                    <span className="tabular-nums">
                      © {new Date().getFullYear()} {ORG.legalName}
                    </span>
                    <a
                      href="/about"
                      className="text-rm-ink-secondary transition-colors hover:text-rm-ink"
                    >
                      About page
                    </a>
                  </div>
                </div>
              )}

              {/* Bottom-right occultation corner detail */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="pointer-events-none absolute bottom-0 right-0 h-6 w-6 opacity-55"
              >
                <path
                  d="M 24 14 A 10 10 0 0 0 14 24 L 24 24 Z"
                  fill="#E4191C"
                />
              </svg>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
