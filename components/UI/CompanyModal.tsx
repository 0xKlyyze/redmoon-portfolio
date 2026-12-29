"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { CompanyInfo } from "@/types";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";
import * as Icons from "lucide-react";
import {
  BrandWordmark,
  CornerCard,
  SocialIcon,
  inferSocialKind,
} from "@/components/ds";
import { OccultationSwitcher, type SwitcherOption } from "@/components/ds/OccultationTabs";

type ModalTab = "overview" | "connect" | "legal";

const MODAL_TABS: readonly SwitcherOption<ModalTab>[] = [
  { id: "overview", label: "Overview", icon: <Icons.Compass className="w-3.5 h-3.5" /> },
  { id: "connect", label: "Connect", icon: <Icons.Link2 className="w-3.5 h-3.5" /> },
  { id: "legal", label: "Legal", icon: <Icons.Shield className="w-3.5 h-3.5" /> },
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
  github: "GitHub",
  discord: "Discord",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  instagram: "Instagram",
};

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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="About Redmoon"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8 pointer-events-none"
          >
            <CornerCard className="pointer-events-auto w-full max-w-lg bg-obsidian border-white/[0.14] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close studio modal"
                className="absolute top-4 right-4 z-20 p-2 rounded-[4px] text-ink-muted hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson"
              >
                <Icons.X className="w-4 h-4" />
              </button>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-72 gap-4 px-6">
                  <div className="relative h-px w-32 overflow-hidden bg-white/[0.12]">
                    <motion.div
                      className="absolute inset-y-0 w-10 bg-crimson"
                      initial={{ x: "-100%" }}
                      animate={{ x: "320%" }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                    Loading studio profile
                  </span>
                </div>
              ) : (
                <div>
                  {/* Centered Modal Header */}
                  <div className="px-6 pt-9 pb-6 text-center">
                    <div className="flex justify-center">
                      <BrandWordmark className="h-7 sm:h-8 w-auto" />
                    </div>
                    {companyInfo?.tagline && (
                      <p className="mt-4 text-sm text-ink-secondary">
                        {companyInfo.tagline}
                      </p>
                    )}
                    {/* Track-record label (not incorporation date; see JSON-LD policy) */}
                    {companyInfo?.foundedYear && (
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                        Building since {companyInfo.foundedYear}
                      </p>
                    )}
                  </div>

                  {/* Occultation Tabs */}
                  <div className="px-6 pb-5">
                    <OccultationSwitcher
                      variant="segmented"
                      fullWidth
                      ariaLabel="Company information sections"
                      options={MODAL_TABS}
                      value={activeTab}
                      onChange={setActiveTab}
                    />
                  </div>

                  {/* Scrollable Content */}
                  <div className="px-6 pb-6 max-h-[42vh] overflow-y-auto custom-scrollbar">
                    {activeTab === "overview" && (
                      <div className="space-y-6">
                        {companyInfo?.seo?.description && (
                          <p className="text-sm leading-relaxed text-ink-primary/90">
                            {companyInfo.seo.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                          <Link
                            href="/about"
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-white hover:text-crimson transition-colors"
                          >
                            <span>Full company details</span>
                            <Icons.ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>

                          {(companyInfo?.branding?.primaryColor ||
                            companyInfo?.branding?.secondaryColor) && (
                            <div className="flex items-center gap-4">
                              {companyInfo.branding?.primaryColor && (
                                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                                  <span
                                    className="w-3 h-3 rounded-[2px] border border-white/15"
                                    style={{ backgroundColor: companyInfo.branding.primaryColor }}
                                  />
                                  {companyInfo.branding.primaryColor}
                                </span>
                              )}
                              {companyInfo.branding?.secondaryColor && (
                                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                                  <span
                                    className="w-3 h-3 rounded-[2px] border border-white/15"
                                    style={{ backgroundColor: companyInfo.branding.secondaryColor }}
                                  />
                                  {companyInfo.branding.secondaryColor}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === "connect" && (
                      <div className="space-y-6">
                        <div className="space-y-3">
                          {companyInfo?.contact?.email && (
                            <a
                              href={`mailto:${companyInfo.contact.email}`}
                              className="group flex items-center justify-between gap-4 py-2 text-sm text-ink-primary hover:text-white transition-colors"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <SocialIcon kind="email" className="w-4 h-4 text-ink-muted group-hover:text-crimson transition-colors" />
                                <span className="truncate">{companyInfo.contact.email}</span>
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted shrink-0">
                                General
                              </span>
                            </a>
                          )}

                          {companyInfo?.contact?.supportEmail && (
                            <a
                              href={`mailto:${companyInfo.contact.supportEmail}`}
                              className="group flex items-center justify-between gap-4 py-2 text-sm text-ink-primary hover:text-white transition-colors"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <Icons.LifeBuoy className="w-4 h-4 text-ink-muted group-hover:text-crimson transition-colors shrink-0" />
                                <span className="truncate">{companyInfo.contact.supportEmail}</span>
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted shrink-0">
                                Support
                              </span>
                            </a>
                          )}
                        </div>

                        {socialLinks.length > 0 && (
                          <div className="pt-4 border-t border-white/[0.08]">
                            <p className="font-display text-xs font-semibold text-white mb-3">
                              Profiles
                            </p>
                            <div className="flex flex-wrap gap-x-5 gap-y-2.5">
                              {socialLinks.map(([platform, url]) => (
                                <a
                                  key={platform}
                                  href={url as string}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 text-xs text-ink-secondary hover:text-white transition-colors"
                                >
                                  <SocialIcon
                                    kind={inferSocialKind(platform)}
                                    className="w-4 h-4 text-ink-muted"
                                  />
                                  <span>{PLATFORM_LABELS[platform.toLowerCase()] ?? platform}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {formattedAddress && (
                          <div className="pt-4 border-t border-white/[0.08] flex items-start gap-3">
                            <Icons.MapPin className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                            <div>
                              <p className="font-display text-xs font-semibold text-white">
                                Registered office
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                                {formattedAddress}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === "legal" && (
                      <div className="space-y-1">
                        {LEGAL_SLUGS.map((slug) => {
                          const { companyKey, Icon } = LEGAL_DOC_META[slug];
                          const override = companyInfo?.legal?.[companyKey];
                          const href = override?.startsWith("http") ? override : `/legal/${slug}`;

                          return (
                            <a
                              key={slug}
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center justify-between gap-4 py-2.5 text-sm text-ink-secondary hover:text-white transition-colors"
                            >
                              <span className="flex items-center gap-3">
                                <Icon className="w-4 h-4 text-ink-muted group-hover:text-crimson transition-colors shrink-0" />
                                <span>{LEGAL_TITLES[slug]}</span>
                              </span>
                              <Icons.ArrowUpRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-white transition-colors shrink-0" />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Quiet Footer */}
                  <div className="px-6 py-3.5 border-t border-white/[0.08] bg-void/70">
                    <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-ink-muted text-center">
                      © {new Date().getFullYear()} {companyInfo?.companyName || "Redmoon"}
                    </p>
                  </div>
                </div>
              )}
            </CornerCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
