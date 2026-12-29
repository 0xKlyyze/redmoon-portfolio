"use client";

import React from "react";
import Image from "next/image";
import * as Icons from "lucide-react";
import { ArrowUpRight, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { PRODUCTS } from "@/lib/seo/entities";
import { Button, Drawer, InlineLink, StatusLabel } from "@/components/ds";

const formatPrice = (price: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);

const getBillingLabel = (cycle: string) => {
  switch (cycle) {
    case "monthly":
      return "/ mo";
    case "yearly":
      return "/ yr";
    case "one-time":
      return "once";
    default:
      return "";
  }
};

function resolveFeatureIcon(name?: string): React.ComponentType<{ className?: string }> | null {
  if (!name) return null;
  const candidate = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return typeof candidate === "function" ? candidate : null;
}

export default function HUD() {
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const asteroids = useAppStore((state) => state.asteroids);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);

  const data = asteroids.find((a) => a.id === activeAsteroid) ?? null;
  const registryProduct = data
    ? PRODUCTS.find((p) => p.slug === data.id || p.name.toLowerCase() === data.name.toLowerCase())
    : undefined;

  const links = data?.metadata.links;
  const hasSecondaryLinks = Boolean(
    registryProduct?.hasPage ||
      links?.docsUrl ||
      links?.githubUrl ||
      links?.twitter ||
      links?.discord ||
      links?.supportEmail
  );

  return (
    <Drawer
      open={Boolean(data)}
      onClose={() => setActiveAsteroid(null)}
      ariaLabel={data ? `${data.name} details` : "Product details"}
      header={
        data && (
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              {data.visualAsset.logo && (
                <Image
                  src={data.visualAsset.logo}
                  alt=""
                  width={26}
                  height={26}
                  className="w-[26px] h-[26px] object-contain shrink-0"
                />
              )}
              <h2 className="font-display text-2xl md:text-[1.65rem] font-semibold tracking-[-0.025em] text-ink leading-none">
                {data.name}
              </h2>
              <StatusLabel status={data.status} />
            </div>

            {data.tagline && (
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-secondary">
                {data.tagline}
              </p>
            )}
          </div>
        )
      }
      footer={
        data?.metadata.links.liveUrl ? (
          <Button
            variant="primary"
            size="lg"
            arrow="up-right"
            fullWidth
            href={data.metadata.links.liveUrl}
          >
            {data.metadata.links.liveLabel || `Open ${data.name}`}
          </Button>
        ) : undefined
      }
    >
      {data && (
        <div className="space-y-8 pt-2">
          {/* Overview */}
          <section className="space-y-3.5">
            <p className="text-[14px] leading-[1.7] text-ink-secondary">
              {data.metadata.description}
            </p>

            {data.metadata.techStack && data.metadata.techStack.length > 0 && (
              <p className="font-mono text-[11.5px] text-ink-muted">
                {data.metadata.techStack.join(" · ")}
              </p>
            )}
          </section>

          {/* Tangence public roadmap callout (keeps Forge-era Firestore field name) */}
          {links?.forgeDashboardUrl && (
            <a
              href={links.forgeDashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group rm-focus flex items-center justify-between gap-4 px-4 py-3.5 rounded-sm bg-surface-raised border border-line hover:border-line-strong transition-colors duration-160 ease-optical"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Image
                  src="/logos/tangence-mark.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="w-[18px] h-[18px] object-contain opacity-85 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-ink">Public roadmap</div>
                  <div className="text-[12px] text-ink-muted truncate">
                    Live priorities and shipped updates on Tangence
                  </div>
                </div>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-ink-muted shrink-0 transition-transform duration-160 ease-optical group-hover:text-ink group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]"
                aria-hidden="true"
              />
            </a>
          )}

          {/* Features — clean stacked typography, zero em-dashes, zero icon boxes, zero truncation */}
          {data.metadata.features && data.metadata.features.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-display text-[13px] font-medium text-ink-muted tracking-[-0.01em]">
                Features
              </h3>

              <ul className="space-y-4">
                {data.metadata.features.map((feature, index) => {
                  const Icon = resolveFeatureIcon(feature.icon);
                  return (
                    <li key={`${feature.name}-${index}`} className="space-y-1">
                      <div className="flex items-center gap-2">
                        {Icon && (
                          <Icon
                            className="w-3.5 h-3.5 text-ink-muted stroke-[1.6] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-[13.5px] font-medium text-ink">
                          {feature.name}
                        </span>
                      </div>
                      {feature.description && (
                        <p className="text-[13px] leading-[1.6] text-ink-secondary">
                          {feature.description}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Pricing — clean tabular rows, zero glowing cards, zero floating badges */}
          {data.pricingPlans && data.pricingPlans.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-display text-[13px] font-medium text-ink-muted tracking-[-0.01em]">
                Pricing
              </h3>

              <div className="space-y-5">
                {data.pricingPlans.map((plan, index) => {
                  const billing = getBillingLabel(plan.billingCycle);
                  return (
                    <div key={`${plan.name}-${index}`} className="space-y-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span className="text-[14px] font-medium text-ink">
                            {plan.name}
                          </span>
                          {plan.highlighted && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-crimson">
                              Popular
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[13.5px] font-medium text-ink tabular-nums shrink-0">
                          {plan.price === 0 ? "Free" : formatPrice(plan.price, plan.currency)}
                          {billing && (
                            <span className="ml-1 text-[11px] font-normal text-ink-muted">
                              {billing}
                            </span>
                          )}
                        </div>
                      </div>

                      {plan.description && (
                        <p className="text-[13px] leading-[1.55] text-ink-secondary">
                          {plan.description}
                        </p>
                      )}

                      {plan.features && plan.features.length > 0 && (
                        <ul className="pt-0.5 space-y-1">
                          {plan.features.map((feat, j) => (
                            <li
                              key={j}
                              className="flex items-start gap-2 text-[12.5px] text-ink-secondary"
                            >
                              <Check
                                className="w-3.5 h-3.5 mt-[3px] text-ink-muted stroke-[1.75] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Links — unboxed inline links, zero bordered square social buttons */}
          {hasSecondaryLinks && (
            <section className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1 font-mono text-[12px]">
              {registryProduct?.hasPage && (
                <InlineLink href={`/products/${registryProduct.slug}`} arrow="right">
                  Details
                </InlineLink>
              )}
              {links?.docsUrl && (
                <InlineLink href={links.docsUrl} arrow="up-right">
                  Docs
                </InlineLink>
              )}
              {links?.githubUrl && (
                <InlineLink href={links.githubUrl} arrow="up-right">
                  GitHub
                </InlineLink>
              )}
              {links?.twitter && (
                <InlineLink href={links.twitter} arrow="up-right">
                  X
                </InlineLink>
              )}
              {links?.discord && (
                <InlineLink href={links.discord} arrow="up-right">
                  Discord
                </InlineLink>
              )}
              {links?.supportEmail && (
                <InlineLink href={`mailto:${links.supportEmail}`}>
                  Support
                </InlineLink>
              )}
            </section>
          )}
        </div>
      )}
    </Drawer>
  );
}
