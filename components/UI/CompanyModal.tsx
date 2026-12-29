"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { CompanyInfo } from "@/types";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";
import { ORG } from "@/lib/seo/entities";
import {
    Building2,
    Mail,
    Scale,
    X,
    ArrowUpRight,
    Lock,
    FileText,
    Cookie,
    Receipt,
    LifeBuoy,
} from "lucide-react";
import { FolioPlate, RedmoonWordmark, SocialGlyph } from "@/components/ds";
import { SegmentedSwitch } from "@/components/ds/SegmentedSwitch";

type TabId = "overview" | "connect" | "legal";

const LEGAL_DOC_META: Record<
    LegalSlug,
    {
        companyKey: keyof NonNullable<CompanyInfo["legal"]>;
        Icon: React.ComponentType<{ className?: string }>;
    }
> = {
    "privacy-policy": { companyKey: "privacyPolicy", Icon: Lock },
    "terms-of-service": { companyKey: "termsOfService", Icon: FileText },
    "cookie-policy": { companyKey: "cookiePolicy", Icon: Cookie },
    "refund-policy": { companyKey: "refundPolicy", Icon: Receipt },
};

const TABS = [
    { id: "overview" as const, label: "Studio", icon: <Building2 className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: "connect" as const, label: "Contact", icon: <Mail className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: "legal" as const, label: "Legal", icon: <Scale className="w-3.5 h-3.5" aria-hidden="true" /> },
];

export default function CompanyModal() {
    const isOpen = useAppStore((state) => state.isCompanyModalOpen);
    const setOpen = useAppStore((state) => state.setCompanyModalOpen);

    const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabId>("overview");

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

    const descriptionText = companyInfo?.seo?.description || ORG.description;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Clean obsidian backdrop — no floating dots or blur haze */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.24 }}
                        onClick={() => setOpen(false)}
                        className="fixed inset-0 bg-obsidian/80 backdrop-blur-sm z-[60]"
                    />

                    {/* Centered Studio Dossier */}
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="company-dossier-title"
                        initial={{ opacity: 0, y: 18, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.985 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8 pointer-events-none"
                    >
                        <div className="pointer-events-auto w-full max-w-lg">
                            <FolioPlate
                                chamfer="lg"
                                surface="umbra"
                                className="shadow-folio"
                                innerClassName="relative flex flex-col"
                            >
                                {/* Close control */}
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    aria-label="Close studio dossier"
                                    className="absolute top-4 right-5 z-20 inline-flex items-center justify-center w-9 h-9 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>

                                {isLoading ? (
                                    <div className="flex flex-col items-center justify-center h-72 gap-4 px-6">
                                        <div className="h-px w-28 overflow-hidden bg-[var(--rm-rule)]">
                                            <motion.div
                                                className="h-full w-1/2 bg-vermilion"
                                                animate={{ x: ["-100%", "200%"] }}
                                                transition={{ duration: 1.3, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
                                            />
                                        </div>
                                        <span className="text-xs text-chalk-quiet">Loading studio profile</span>
                                    </div>
                                ) : (
                                    <>
                                        {/* Header */}
                                        <div className="px-7 pt-9 pb-6 text-center">
                                            <h2 id="company-dossier-title" className="sr-only">
                                                {companyInfo?.companyName || ORG.name} Studio Dossier
                                            </h2>
                                            <div className="flex justify-center">
                                                <RedmoonWordmark className="h-9 md:h-10 w-auto" />
                                            </div>

                                            <p className="mt-3 text-sm text-chalk-muted">
                                                {companyInfo?.tagline || ORG.tagline}
                                            </p>

                                            {companyInfo?.foundedYear && (
                                                <p className="mt-2 font-mono text-xs tabular-data text-chalk-quiet">
                                                    {ORG.legalName} · Building since {companyInfo.foundedYear}
                                                </p>
                                            )}
                                        </div>

                                        {/* Expressive Segmented Switcher */}
                                        <div className="px-7 pb-5">
                                            <SegmentedSwitch
                                                options={TABS}
                                                value={activeTab}
                                                onChange={setActiveTab}
                                                layoutId="studio-dossier-tab"
                                                ariaLabel="Studio sections"
                                                fullWidth
                                            />
                                        </div>

                                        {/* Tab Content */}
                                        <div className="px-7 pb-7 max-h-[42vh] overflow-y-auto custom-scrollbar">
                                            <AnimatePresence mode="wait">
                                                {activeTab === "overview" && (
                                                    <motion.div
                                                        key="overview"
                                                        initial={{ opacity: 0, y: 6 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -4 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="space-y-6"
                                                    >
                                                        <p className="text-sm leading-[1.68] text-chalk-muted">
                                                            {descriptionText}
                                                        </p>

                                                        {/* Brand Palette — clean inline row, no nested cards */}
                                                        {(companyInfo?.branding?.primaryColor ||
                                                            companyInfo?.branding?.secondaryColor) && (
                                                            <div className="pt-4 border-t border-[var(--rm-rule-subtle)]">
                                                                <p className="text-xs font-medium text-chalk-quiet mb-3">
                                                                    Studio palette
                                                                </p>
                                                                <div className="flex flex-wrap items-center gap-5">
                                                                    {companyInfo.branding?.primaryColor && (
                                                                        <div className="inline-flex items-center gap-2.5">
                                                                            <span
                                                                                className="w-4 h-4 rounded-[2px] border border-[var(--rm-rule-strong)]"
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        companyInfo.branding.primaryColor,
                                                                                }}
                                                                            />
                                                                            <span className="font-mono text-xs text-chalk-muted">
                                                                                {companyInfo.branding.primaryColor}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                    {companyInfo.branding?.secondaryColor && (
                                                                        <div className="inline-flex items-center gap-2.5">
                                                                            <span
                                                                                className="w-4 h-4 rounded-[2px] border border-[var(--rm-rule-strong)]"
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        companyInfo.branding.secondaryColor,
                                                                                }}
                                                                            />
                                                                            <span className="font-mono text-xs text-chalk-muted">
                                                                                {companyInfo.branding.secondaryColor}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        <div className="pt-4 border-t border-[var(--rm-rule-subtle)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                                                            <Link href="/about" className="rm-link">
                                                                Full studio profile
                                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                                            </Link>
                                                            <Link href="/products" className="rm-link">
                                                                All products
                                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                                            </Link>
                                                        </div>
                                                    </motion.div>
                                                )}

                                                {activeTab === "connect" && (
                                                    <motion.div
                                                        key="connect"
                                                        initial={{ opacity: 0, y: 6 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -4 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="space-y-5"
                                                    >
                                                        <div className="divide-y divide-[var(--rm-rule-subtle)]">
                                                            {companyInfo?.contact?.email && (
                                                                <a
                                                                    href={`mailto:${companyInfo.contact.email}`}
                                                                    className="group flex items-center justify-between gap-3 py-3 first:pt-0 text-sm"
                                                                >
                                                                    <div className="flex items-center gap-3 min-w-0">
                                                                        <SocialGlyph
                                                                            platform="email"
                                                                            className="w-4 h-4 text-chalk-quiet group-hover:text-chalk transition-colors"
                                                                        />
                                                                        <div className="min-w-0">
                                                                            <p className="text-xs text-chalk-quiet">General</p>
                                                                            <p className="text-chalk group-hover:text-white truncate">
                                                                                {companyInfo.contact.email}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <ArrowUpRight className="w-4 h-4 text-chalk-quiet group-hover:text-chalk shrink-0" />
                                                                </a>
                                                            )}

                                                            {companyInfo?.contact?.supportEmail && (
                                                                <a
                                                                    href={`mailto:${companyInfo.contact.supportEmail}`}
                                                                    className="group flex items-center justify-between gap-3 py-3 text-sm"
                                                                >
                                                                    <div className="flex items-center gap-3 min-w-0">
                                                                        <LifeBuoy className="w-4 h-4 text-chalk-quiet group-hover:text-chalk transition-colors shrink-0" />
                                                                        <div className="min-w-0">
                                                                            <p className="text-xs text-chalk-quiet">Support</p>
                                                                            <p className="text-chalk group-hover:text-white truncate">
                                                                                {companyInfo.contact.supportEmail}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <ArrowUpRight className="w-4 h-4 text-chalk-quiet group-hover:text-chalk shrink-0" />
                                                                </a>
                                                            )}

                                                            {formattedAddress && (
                                                                <div className="flex items-start gap-3 py-3 text-sm">
                                                                    <SocialGlyph
                                                                        platform="location"
                                                                        className="w-4 h-4 text-chalk-quiet mt-0.5 shrink-0"
                                                                    />
                                                                    <div>
                                                                        <p className="text-xs text-chalk-quiet">Registered address</p>
                                                                        <p className="text-chalk-muted leading-relaxed">
                                                                            {formattedAddress}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {socialLinks.length > 0 && (
                                                            <div className="pt-4 border-t border-[var(--rm-rule-subtle)]">
                                                                <p className="text-xs font-medium text-chalk-quiet mb-3">
                                                                    Profiles
                                                                </p>
                                                                <div className="flex flex-wrap gap-x-5 gap-y-2.5">
                                                                    {socialLinks.map(([platform, url]) => (
                                                                        <a
                                                                            key={platform}
                                                                            href={url as string}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="inline-flex items-center gap-2 text-xs font-medium text-chalk-muted hover:text-chalk transition-colors capitalize"
                                                                        >
                                                                            <SocialGlyph
                                                                                platform={platform}
                                                                                className="w-4 h-4 text-chalk-quiet"
                                                                            />
                                                                            <span>{platform === "twitter" ? "X" : platform}</span>
                                                                        </a>
                                                                    ))}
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
                                                        transition={{ duration: 0.2 }}
                                                        className="divide-y divide-[var(--rm-rule-subtle)]"
                                                    >
                                                        {LEGAL_SLUGS.map((slug) => {
                                                            const { companyKey, Icon } = LEGAL_DOC_META[slug];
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
                                                                    className="group flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0 text-sm text-chalk-muted hover:text-chalk transition-colors"
                                                                >
                                                                    <span className="inline-flex items-center gap-3">
                                                                        <Icon className="w-4 h-4 text-chalk-quiet group-hover:text-chalk transition-colors shrink-0" />
                                                                        <span>{LEGAL_TITLES[slug]}</span>
                                                                    </span>
                                                                    <ArrowUpRight className="w-4 h-4 text-chalk-quiet group-hover:text-chalk shrink-0" />
                                                                </a>
                                                            );
                                                        })}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>

                                        {/* Footer */}
                                        <div className="px-7 py-3.5 border-t border-[var(--rm-rule-subtle)] flex items-center justify-between text-xs text-chalk-quiet">
                                            <span className="font-mono tabular-data">
                                                © {new Date().getFullYear()} {companyInfo?.companyName || ORG.legalName}
                                            </span>
                                            <span className="font-mono tabular-data">Tallinn, EE</span>
                                        </div>
                                    </>
                                )}
                            </FolioPlate>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
