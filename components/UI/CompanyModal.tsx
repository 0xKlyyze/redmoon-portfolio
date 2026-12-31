"use client";

import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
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
import { FolioPlate, RedmoonWordmark, SocialGlyph, TextActionLink } from "@/components/ds";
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
    { id: "overview" as const, label: "About", icon: <Building2 className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: "connect" as const, label: "Contact", icon: <Mail className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: "legal" as const, label: "Legal", icon: <Scale className="w-3.5 h-3.5" aria-hidden="true" /> },
];

export default function CompanyModal() {
    const isOpen = useAppStore((state) => state.isCompanyModalOpen);
    const setOpen = useAppStore((state) => state.setCompanyModalOpen);
    const companyInfo = useAppStore((state) => state.companyInfo);
    const isSceneReady = useAppStore((state) => state.isSceneReady);

    const [activeTab, setActiveTab] = useState<TabId>("overview");
    const backdropRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const triggerRef = useRef<HTMLElement | null>(null);

    const releaseFocus = useCallback(() => {
        const active = document.activeElement;
        if (active instanceof HTMLElement && backdropRef.current?.contains(active)) {
            const trigger = triggerRef.current;
            if (trigger && trigger.isConnected) {
                trigger.focus({ preventScroll: true });
            } else {
                active.blur();
            }
        }
    }, []);

    const handleClose = useCallback(() => {
        releaseFocus();
        setOpen(false);
    }, [releaseFocus, setOpen]);

    // Move focus into the dialog on open; save the trigger for clean return on close.
    useEffect(() => {
        if (!isOpen) return;
        const active = document.activeElement;
        if (active instanceof HTMLElement && !backdropRef.current?.contains(active)) {
            triggerRef.current = active;
        }
        closeButtonRef.current?.focus({ preventScroll: true });
    }, [isOpen]);

    // Safety net if closed externally via store (e.g. Tsukuyomi trigger):
    // clear focus inside the hidden subtree before paint so aria-hidden never warns.
    useLayoutEffect(() => {
        if (!isOpen) {
            releaseFocus();
        }
    }, [isOpen, releaseFocus]);

    // Ensure client navigation away from `/` never leaves the modal stuck open on Back.
    useEffect(() => {
        return () => {
            useAppStore.getState().setCompanyModalOpen(false);
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") handleClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, handleClose]);

    // Zero DOM cost before the first 3D frame; once live, stay pre-mounted for instant reveal.
    if (!isOpen && !isSceneReady) return null;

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
        <div
            ref={backdropRef}
            inert={!isOpen || undefined}
            aria-hidden={!isOpen}
            onClick={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
            className={
                isOpen
                    ? "fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 bg-obsidian/[0.88] pointer-events-auto visible opacity-100"
                    : "fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 bg-obsidian/[0.88] pointer-events-none invisible opacity-0"
            }
        >
            {/* Centered Studio Dossier */}
            <div
                role={isOpen ? "dialog" : undefined}
                aria-modal={isOpen ? "true" : undefined}
                aria-labelledby={isOpen ? "company-dossier-title" : undefined}
                className="w-full max-w-lg"
            >
                <FolioPlate
                    chamfer="lg"
                    surface="umbra"
                    className="shadow-folio"
                    innerClassName="relative flex flex-col"
                >
                    {/* Close control */}
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={handleClose}
                        aria-label="Close about Redmoon"
                        className="absolute top-4 right-5 z-20 inline-flex items-center justify-center w-9 h-9 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    {/* Header */}
                    <div className="px-5 sm:px-7 pt-9 pb-6 text-center">
                        <h2 id="company-dossier-title" className="sr-only">
                            About {companyInfo?.companyName || ORG.name}
                        </h2>
                        <div className="flex justify-center">
                            <RedmoonWordmark className="h-8 sm:h-9 md:h-10 w-auto" />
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
                    <div className="px-5 sm:px-7 pb-5">
                        <LayoutGroup id="company-modal-tabs">
                            <SegmentedSwitch
                                options={TABS}
                                value={activeTab}
                                onChange={setActiveTab}
                                layoutId="about-redmoon-tab"
                                ariaLabel="About sections"
                                fullWidth
                            />
                        </LayoutGroup>
                    </div>

                    {/* Tab Content */}
                    <div className="px-5 sm:px-7 pb-7 max-h-[42vh] overflow-y-auto custom-scrollbar">
                        <AnimatePresence mode="wait" initial={false}>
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
                                                Brand palette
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
                                        <TextActionLink href="/about" tone="primary" onClick={handleClose}>
                                            About Redmoon
                                        </TextActionLink>
                                        <TextActionLink href="/products" tone="secondary" onClick={handleClose}>
                                            All products
                                        </TextActionLink>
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
                </FolioPlate>
            </div>
        </div>
    );
}
