import type { ReactNode } from "react";
import { CornerCard } from "./CornerCard";

/** Clean typographic section heading — zero mini horizontal lines or gratuitous kickers. */
export function SectionHeading({
  id,
  title,
  description,
  centered = false,
  className = "",
}: {
  id?: string;
  title: string;
  description?: string;
  centered?: boolean;
  className?: string;
}) {
  return (
    <div className={`${centered ? "text-center" : ""} ${className}`}>
      <h2
        id={id}
        className="font-display text-xl md:text-2xl font-semibold tracking-[-0.025em] text-white"
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-2.5 text-sm md:text-base leading-relaxed text-ink-secondary ${
            centered ? "mx-auto max-w-xl" : "max-w-2xl"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

/** Centered editorial page header: title, optional inline status, subtitle, and actions. */
export function PageHeader({
  title,
  titleId,
  subtitle,
  badge,
  meta,
  actions,
  className = "",
}: {
  title: string;
  titleId?: string;
  subtitle?: string;
  badge?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`text-center ${className}`}>
      {badge && <div className="mb-4 flex justify-center">{badge}</div>}
      <h1
        id={titleId}
        className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-white"
      >
        {title}
      </h1>
      {subtitle && (
        <p className="mt-4 mx-auto max-w-xl text-base md:text-lg leading-relaxed text-ink-secondary">
          {subtitle}
        </p>
      )}
      {meta && (
        <div className="mt-3 flex justify-center font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">
          {meta}
        </div>
      )}
      {actions && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      )}
    </header>
  );
}

/** Sparse architectural hairline divider — use sparingly between major sections only. */
export function Rule({ className = "" }: { className?: string }) {
  return <hr className={`rm-rule ${className}`} />;
}

/**
 * Clean architectural feature row: bare monochrome icon + stacked title and description.
 * Avoids inline em-dash formatting, nested boxes, and square tinted icon tiles.
 */
export function FeatureRow({
  icon,
  title,
  description,
  className = "",
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-3.5 ${className}`}>
      {icon && <span className="mt-0.5 text-ink-secondary shrink-0">{icon}</span>}
      <div className="min-w-0">
        <h3 className="font-display text-sm md:text-[15px] font-semibold tracking-[-0.01em] text-white">
          {title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>
    </div>
  );
}

export interface PricingTierData {
  name: string;
  price: number;
  billingCycle: "monthly" | "yearly" | "one-time" | "free";
  currency: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

function formatTierPrice(price: number, currency: string) {
  if (price === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function formatCycle(cycle: PricingTierData["billingCycle"]) {
  switch (cycle) {
    case "monthly":
      return "/mo";
    case "yearly":
      return "/yr";
    case "one-time":
      return "once";
    default:
      return "";
  }
}

/** Clean architectural pricing card using CornerCard, tabular numerals, and bare checkmarks. */
export function PricingTier({
  plan,
  className = "",
}: {
  plan: PricingTierData;
  className?: string;
}) {
  const cycle = formatCycle(plan.billingCycle);

  return (
    <CornerCard accent={Boolean(plan.highlighted)} className={`p-5 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-base font-semibold tracking-[-0.015em] text-white">
              {plan.name}
            </h3>
            {plan.highlighted && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-crimson">
                Recommended
              </span>
            )}
          </div>
          {plan.description && (
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              {plan.description}
            </p>
          )}
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono text-xl font-semibold tracking-tight text-white tabular-nums">
            {formatTierPrice(plan.price, plan.currency)}
          </div>
          {cycle && (
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              {cycle}
            </span>
          )}
        </div>
      </div>

      {plan.features.length > 0 && (
        <ul className="mt-4 pt-3.5 border-t border-white/[0.08] space-y-2">
          {plan.features.map((feat, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs text-ink-secondary">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mt-0.5 w-3.5 h-3.5 shrink-0 text-ink-primary"
              >
                <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
              </svg>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      )}
    </CornerCard>
  );
}
