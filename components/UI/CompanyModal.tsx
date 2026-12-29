"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Building2, FileText, Link2, MapPin, Scale, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { CompanyInfo } from "@/types";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";
import { ORG } from "@/lib/seo/entities";
import { Kbd, RedmoonWordmark, SocialIcon, socialKindFromKey } from "@/components/ds";
import { OccultationSwitcher } from "@/components/ds/OccultationSwitcher";

type ModalTab = "overview" | "connect" | "legal";

const LEGAL_KEY_MAP: Record<LegalSlug, keyof NonNullable<CompanyInfo["legal"]>> = {
  "privacy-policy": "privacyPolicy",
  "terms-of-service": "termsOfService",
  "cookie-policy": "cookiePolicy",
  "refund-policy": "refundPolicy",
};

const PLATFORM_LABEL: Record<string, string> = {
  twitter: "X",
  github: "GitHub",
  linkedin: "LinkedIn",
  discord: "Discord",
  youtube: "YouTube",
  instagram: "Instagram",
};

const TAB_OPTIONS = [
  { id: "overview" as const, label: "Overview", icon: <Building2 className="h-3.5 w-3.5" /> },
  { id: "connect" as const, label: "Connect", icon: <Link2 className="h-3.5 w-3.5" /> },
  { id: "legal" as const, label: "Legal", icon: <Scale className="h-3.5 w-3.5" /> },
];

export default function CompanyModal() {
  const isOpen = useAppStore((state) => state.isCompanyModalOpen);
  const setOpen = useAppStore((state) => state.setCompanyModalOpen);

  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ModalTab>("overview");

  const fetchCompanyInfo = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    if (isOpen && !companyInfo) {
      fetchCompanyInfo();
    }
  }, [isOpen, companyInfo, fetchCompanyInfo]);

  const socialLinks = companyInfo?.social
    ? Object.entries(companyInfo.social).filter(([, url]) => Boolean(url))
    : [];

  const formattedAddress = (() => {
    if (!companyInfo?.address) return null;
    const { street, city, state, postalCode, country } = companyInfo.address;
    const parts = [street, city, state, postalCode, country].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
  })();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Clean matte backdrop — no floating particles, no neon blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm"
          />

          {/* Centered Linear-style dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Redmoon studio information"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ type: "spring", damping: 34, stiffness: 420 }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
          >
            <div className="pointer-events-auto relative w-full max-w-[520px] overflow-hidden rounded-2xl border border-white/[0.09] bg-plane shadow-dialog">
              {/* Close button */}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close studio modal"
                className="absolute right-4 top-4 z-20 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
              >
                <Kbd className="hidden border-white/[0.1] bg-elevated text-[9.5px] sm:inline-flex">
                  Esc
                </Kbd>
                <X className="h-4 w-4" />
              </button>

              {isLoading ? (
                <div className="flex h-72 flex-col items-center justify-center gap-4">
                  <div className="h-px w-24 overflow-hidden bg-white/[0.1]">
                    <motion.div
                      className="h-full w-1/3 bg-vermilion"
                      animate={{ x: ["-100%", "320%"] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-ink-tertiary">Loading studio profile</span>
                </div>
              ) : (
                <div>
                  {/* Centered studio header */}
                  <div className="px-6 pt-8 pb-5 text-center">
                    <div className="flex justify-center">
                      <RedmoonWordmark className="h-7 w-auto sm:h-8" />
                    </div>
                    {companyInfo?.tagline && (
                      <p className="mt-3 text-[14px] text-ink-secondary">{companyInfo.tagline}</p>
                    )}
                    {/* Track-record label (not incorporation date; legal entity registered 2026-05-13) */}
                    {companyInfo?.foundedYear && (
                      <p className="mt-2 font-mono text-[11px] text-ink-tertiary">
                        Building since {companyInfo.foundedYear} · {ORG.legalName}
                      </p>
                    )}
                  </div>

                  {/* Occultation tab switcher */}
                  <div className="px-6 pb-5">
                    <OccultationSwitcher<ModalTab>
                      options={TAB_OPTIONS}
                      value={activeTab}
                      onChange={setActiveTab}
                      layoutId="company-modal-tab"
                      size="sm"
                      fullWidth
                      ariaLabel="Studio sections"
                    />
                  </div>

                  {/* Content area */}
                  <div className="custom-scrollbar max-h-[46vh] overflow-y-auto px-6 pb-6">
                    <AnimatePresence mode="wait">
                      {activeTab === "overview" && (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-5"
                        >
                          {companyInfo?.seo?.description && (
                            <p className="text-[13.5px] leading-[1.68] text-ink-secondary">
                              {companyInfo.seo.description}
                            </p>
                          )}

                          {/* Quiet tonal company facts */}
                          <dl className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-2.5 rounded-xl border border-white/[0.06] bg-ground/70 p-4 text-[12.5px]">
                            <dt className="text-ink-tertiary">Legal entity</dt>
                            <dd className="text-ink-primary">{ORG.legalName}</dd>
                            <dt className="text-ink-tertiary">Registry code</dt>
                            <dd className="font-mono text-ink-primary tabular-nums">{ORG.registryCode}</dd>
                            <dt className="text-ink-tertiary">Location</dt>
                            <dd className="text-ink-secondary">Tallinn, Estonia</dd>
                          </dl>

                          {/* Flat brand palette reference */}
                          <div className="flex flex-wrap items-center gap-3">
                            {[
                              { hex: "#E4191C", name: "Vermilion" },
                              { hex: "#08090A", name: "Obsidian" },
                              { hex: "#F4F5F7", name: "Primary Ink" },
                            ].map((swatch) => (
                              <div
                                key={swatch.hex}
                                className="inline-flex items-center gap-2 rounded-md border border-white/[0.07] bg-elevated px-2.5 py-1.5"
                              >
                                <span
                                  className="h-3 w-3 rounded-[3px] border border-white/15"
                                  style={{ backgroundColor: swatch.hex }}
                                />
                                <span className="font-mono text-[11px] text-ink-secondary">
                                  {swatch.hex}
                                </span>
                              </div>
                            ))}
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
                          className="space-y-4"
                        >
                          <div className="space-y-1.5">
                            {companyInfo?.contact?.email && (
                              <a
                                href={`mailto:${companyInfo.contact.email}`}
                                className="rm-occult-item flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-ground/60 px-3.5 py-3 transition-colors hover:border-white/[0.12]"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <SocialIcon kind="email" size={15} className="text-ink-tertiary" />
                                  <div className="min-w-0">
                                    <div className="text-[11px] text-ink-tertiary">General</div>
                                    <div className="truncate text-[13.5px] font-medium text-ink-primary">
                                      {companyInfo.contact.email}
                                    </div>
                                  </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-tertiary" />
                              </a>
                            )}

                            {companyInfo?.contact?.supportEmail && (
                              <a
                                href={`mailto:${companyInfo.contact.supportEmail}`}
                                className="rm-occult-item flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-ground/60 px-3.5 py-3 transition-colors hover:border-white/[0.12]"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <SocialIcon kind="email" size={15} className="text-ink-tertiary" />
                                  <div className="min-w-0">
                                    <div className="text-[11px] text-ink-tertiary">Support</div>
                                    <div className="truncate text-[13.5px] font-medium text-ink-primary">
                                      {companyInfo.contact.supportEmail}
                                    </div>
                                  </div>
                                </div>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-tertiary" />
                              </a>
                            )}
                          </div>

                          {socialLinks.length > 0 && (
                            <div className="space-y-2">
                              <div className="text-[12px] font-medium text-ink-tertiary">Profiles</div>
                              <div className="flex flex-wrap gap-2">
                                {socialLinks.map(([platform, url]) => (
                                  <a
                                    key={platform}
                                    href={url as string}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rm-occult-item inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-ground/60 px-3 py-2 text-[12.5px] text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink-primary"
                                  >
                                    <SocialIcon kind={socialKindFromKey(platform)} size={14} />
                                    <span>{PLATFORM_LABEL[platform.toLowerCase()] ?? platform}</span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {formattedAddress && (
                            <div className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-ground/60 px-3.5 py-3 text-[12.5px] text-ink-secondary">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-tertiary" />
                              <span>{formattedAddress}</span>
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
                          className="space-y-1.5"
                        >
                          {LEGAL_SLUGS.map((slug) => {
                            const companyKey = LEGAL_KEY_MAP[slug];
                            const override = companyInfo?.legal?.[companyKey];
                            const href = override?.startsWith("http") ? override : `/legal/${slug}`;

                            return (
                              <a
                                key={slug}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rm-occult-item flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-ground/60 px-3.5 py-3 text-[13.5px] text-ink-secondary transition-colors hover:border-white/[0.12] hover:text-ink-primary"
                              >
                                <span className="flex items-center gap-2.5">
                                  <FileText className="h-4 w-4 shrink-0 text-ink-tertiary" />
                                  <span>{LEGAL_TITLES[slug]}</span>
                                </span>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-tertiary" />
                              </a>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Quiet footer */}
                  <div className="flex items-center justify-between border-t border-white/[0.06] bg-ground/50 px-6 py-3.5 text-[11.5px] text-ink-tertiary">
                    <span className="font-mono">
                      © {new Date().getFullYear()} {ORG.legalName}
                    </span>
                    <Link
                      href="/about"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <span>About page</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
