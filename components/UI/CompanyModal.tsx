"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { CompanyInfo } from "@/types";
import { ORG, formatAddress as formatCanonicalAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";
import {
  RedmoonWordmark,
  SocialGlyph,
  ArrowUpRightGlyph,
  CloseGlyph,
} from "@/components/ds";
import { ArchitecturalTabs, type TabOption } from "@/components/ds/SegmentedTabs";

const EASE_SYZYGY: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LEGAL_COMPANY_KEY: Record<LegalSlug, keyof NonNullable<CompanyInfo["legal"]>> = {
  "privacy-policy": "privacyPolicy",
  "terms-of-service": "termsOfService",
  "cookie-policy": "cookiePolicy",
  "refund-policy": "refundPolicy",
};

type ModalTab = "studio" | "channels" | "legal";

const MODAL_TABS: readonly TabOption<ModalTab>[] = [
  { id: "studio", index: "01", label: "Studio" },
  { id: "channels", index: "02", label: "Channels" },
  { id: "legal", index: "03", label: "Legal" },
];

export default function CompanyModal() {
  const isOpen = useAppStore((state) => state.isCompanyModalOpen);
  const setOpen = useAppStore((state) => state.setCompanyModalOpen);

  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ModalTab>("studio");

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (!isOpen || companyInfo) return;
    let active = true;
    (async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/settings/company");
        const data = await response.json();
        if (active && data.company) {
          setCompanyInfo(data.company);
        }
      } catch (error) {
        console.error("Failed to fetch company info:", error);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isOpen, companyInfo]);

  const socialLinks = companyInfo?.social
    ? Object.entries(companyInfo.social).filter(([, url]) => Boolean(url))
    : [
        ["x", "https://x.com/redmoonsystems"],
        ["linkedin", "https://www.linkedin.com/company/redmoon-systems/"],
        ["github", ORG.sourceRepo],
      ];

  const resolvedAddress = (() => {
    if (companyInfo?.address) {
      const { street, city, state, postalCode, country } = companyInfo.address;
      const parts = [street, city, state, postalCode, country].filter(Boolean);
      if (parts.length > 0) return parts.join(", ");
    }
    return formatCanonicalAddress();
  })();

  const resolvedEmail = companyInfo?.contact?.email || ORG.email;
  const resolvedSupport = companyInfo?.contact?.supportEmail || ORG.supportEmail;
  const resolvedDescription = companyInfo?.seo?.description || ORG.descriptionLong;
  const resolvedTagline = companyInfo?.tagline || ORG.tagline;
  const foundedYear = companyInfo?.foundedYear || ORG.buildingSince;

  const swatches = [
    { label: "Vermilion", hex: companyInfo?.branding?.primaryColor || "#DB1A1C" },
    { label: "Paper Bone", hex: "#F5F2EB" },
    { label: "Obsidian", hex: "#08080A" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Clean Obsidian Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] bg-rm-void/85 backdrop-blur-md"
          />

          {/* Centered Architectural Colophon Sheet */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Redmoon Studio Information"
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.32, ease: EASE_SYZYGY }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8"
          >
            <div className="pointer-events-auto relative w-full max-w-xl overflow-hidden rounded-[2px] border border-[var(--rm-rule-strong)] bg-rm-surface shadow-plate">
              {/* Crisp 2px top lacquer register */}
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-rm-vermilion" />

              {/* Header */}
              <div className="flex items-start justify-between gap-4 px-6 pb-5 pt-7 md:px-8">
                <div>
                  <RedmoonWordmark className="h-7 w-auto" />
                  <p className="mt-2.5 font-editorial text-lg italic text-rm-ink-secondary">
                    {resolvedTagline}
                  </p>
                  {/* Track-record register (deliberately not "EST." — legal incorporation is 2026-05-13) */}
                  <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-rm-ink-muted">
                    Building since {foundedYear} · {ORG.legalName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close studio sheet"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[var(--rm-rule)] text-rm-ink-muted transition-colors hover:border-[var(--rm-rule-strong)] hover:text-rm-ink"
                >
                  <CloseGlyph className="h-4 w-4" />
                </button>
              </div>

              {/* Architectural Tab Bar */}
              <div className="px-6 md:px-8">
                <ArchitecturalTabs
                  tabs={MODAL_TABS}
                  activeId={activeTab}
                  onChange={setActiveTab}
                  layoutId="company-modal-tab"
                />
              </div>

              {/* Sheet Body */}
              <div className="max-h-[48vh] overflow-y-auto px-6 py-6 custom-scrollbar md:px-8">
                {isLoading ? (
                  <div className="flex h-44 flex-col items-center justify-center gap-3">
                    <div className="relative h-px w-28 overflow-hidden bg-[var(--rm-rule)]">
                      <motion.div
                        className="absolute inset-y-0 left-0 w-10 bg-rm-vermilion"
                        initial={{ x: "-100%" }}
                        animate={{ x: "300%" }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: EASE_SYZYGY }}
                      />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
                      Loading dossier
                    </span>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    {activeTab === "studio" && (
                      <motion.div
                        key="studio"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_SYZYGY }}
                        className="space-y-7"
                      >
                        <p className="text-sm leading-[1.75] text-rm-ink-secondary">
                          {resolvedDescription}
                        </p>

                        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Legal Entity
                            </dt>
                            <dd className="mt-1 text-sm text-rm-ink">{ORG.legalName}</dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Estonian Registry
                            </dt>
                            <dd className="mt-1 font-mono text-xs text-rm-ink-secondary">
                              {ORG.registryCode}
                            </dd>
                          </div>
                        </dl>

                        {/* Bare flat studio swatches (no nested cards) */}
                        <div>
                          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                            Palette
                          </p>
                          <div className="flex flex-wrap gap-6">
                            {swatches.map((s) => (
                              <div key={s.label} className="flex items-center gap-2.5">
                                <span
                                  className="h-4 w-4 rounded-[1px] border border-[var(--rm-rule-strong)]"
                                  style={{ backgroundColor: s.hex }}
                                />
                                <span className="text-xs text-rm-ink-secondary">{s.label}</span>
                                <span className="font-mono text-[11px] text-rm-ink-muted">
                                  {s.hex}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === "channels" && (
                      <motion.div
                        key="channels"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_SYZYGY }}
                        className="space-y-6"
                      >
                        <div className="space-y-3">
                          <a
                            href={`mailto:${resolvedEmail}`}
                            className="group flex items-center justify-between gap-4 py-1.5 transition-colors"
                          >
                            <span className="flex items-center gap-3">
                              <SocialGlyph
                                platform="email"
                                className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                              />
                              <span>
                                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink-muted">
                                  General
                                </span>
                                <span className="text-sm text-rm-ink group-hover:text-rm-vermilion transition-colors">
                                  {resolvedEmail}
                                </span>
                              </span>
                            </span>
                            <ArrowUpRightGlyph className="h-3.5 w-3.5 text-rm-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rm-ink" />
                          </a>

                          <a
                            href={`mailto:${resolvedSupport}`}
                            className="group flex items-center justify-between gap-4 py-1.5 transition-colors"
                          >
                            <span className="flex items-center gap-3">
                              <SocialGlyph
                                platform="support"
                                className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                              />
                              <span>
                                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink-muted">
                                  Support
                                </span>
                                <span className="text-sm text-rm-ink group-hover:text-rm-vermilion transition-colors">
                                  {resolvedSupport}
                                </span>
                              </span>
                            </span>
                            <ArrowUpRightGlyph className="h-3.5 w-3.5 text-rm-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rm-ink" />
                          </a>
                        </div>

                        {socialLinks.length > 0 && (
                          <div className="space-y-2.5 pt-2">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Profiles
                            </p>
                            <div className="flex flex-wrap gap-x-6 gap-y-2.5">
                              {socialLinks.map(([platform, url]) => (
                                <a
                                  key={platform}
                                  href={url as string}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group inline-flex items-center gap-2 text-sm text-rm-ink-secondary transition-colors hover:text-rm-ink"
                                >
                                  <SocialGlyph
                                    platform={platform}
                                    className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-ink"
                                  />
                                  <span className="capitalize">
                                    {platform.toLowerCase() === "twitter" ? "X" : platform}
                                  </span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-1 pt-2">
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                            Registered Office
                          </p>
                          <p className="text-sm leading-relaxed text-rm-ink-secondary">
                            {resolvedAddress}
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === "legal" && (
                      <motion.div
                        key="legal"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_SYZYGY }}
                        className="divide-y divide-[var(--rm-rule-subtle)]"
                      >
                        {LEGAL_SLUGS.map((slug, idx) => {
                          const companyKey = LEGAL_COMPANY_KEY[slug];
                          const override = companyInfo?.legal?.[companyKey];
                          const href = override?.startsWith("http")
                            ? override
                            : `/legal/${slug}`;

                          return (
                            <a
                              key={slug}
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center justify-between py-3.5 transition-colors"
                            >
                              <span className="flex items-center gap-3.5">
                                <span className="font-mono text-[10px] tracking-[0.14em] text-rm-ink-muted">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                                <span className="text-sm text-rm-ink-secondary transition-colors group-hover:text-rm-ink">
                                  {LEGAL_TITLES[slug]}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-rm-ink-muted transition-colors group-hover:text-rm-ink">
                                <span>Read</span>
                                <ArrowUpRightGlyph className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </span>
                            </a>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* Footer Colophon */}
              <div className="flex items-center justify-between border-t border-[var(--rm-rule)] bg-rm-surface-inset px-6 py-3.5 md:px-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink-muted">
                  © {new Date().getFullYear()} {ORG.legalName}
                </p>
                <Link
                  href="/about"
                  onClick={() => setOpen(false)}
                  className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-secondary transition-colors hover:text-rm-vermilion"
                >
                  Full Studio Page →
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
