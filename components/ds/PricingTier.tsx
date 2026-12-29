import { CheckGlyph } from "./MonochromeIcons";

export interface PricingTierPlan {
  name: string;
  price: number;
  billingCycle: "monthly" | "yearly" | "one-time" | "free" | string;
  currency: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export function formatTierPrice(price: number, currency: string): string {
  if (price === 0) return "Free";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  } catch {
    return `${currency} ${price.toFixed(2)}`;
  }
}

export function formatBillingCycle(cycle: string): string {
  switch (cycle) {
    case "monthly":
      return "/ mo";
    case "yearly":
      return "/ yr";
    case "one-time":
      return "once";
    case "free":
      return "forever";
    default:
      return "";
  }
}

interface PricingTierProps {
  plan: PricingTierPlan;
  accentColor?: string;
  compact?: boolean;
}

/**
 * Clean single-level architectural pricing block. Tabular monospace prices,
 * flush corner register for highlighted tiers, bare checkmarks (no circles).
 */
export function PricingTier({
  plan,
  accentColor = "#DB1A1C",
  compact = false,
}: PricingTierProps) {
  const billing = formatBillingCycle(plan.billingCycle);

  return (
    <div
      className={`relative rounded-[2px] border transition-colors duration-200 ${
        plan.highlighted
          ? "border-[var(--rm-rule-strong)] bg-rm-surface-raised"
          : "border-[var(--rm-rule)] bg-rm-surface"
      } ${compact ? "p-4" : "p-5 md:p-6"}`}
    >
      {plan.highlighted && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{ backgroundColor: accentColor }}
        />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h4 className="font-display text-base font-semibold tracking-[-0.015em] text-rm-ink">
              {plan.name}
            </h4>
            {plan.highlighted && (
              <span
                className="font-mono text-[10px] font-medium uppercase tracking-[0.14em]"
                style={{ color: accentColor }}
              >
                Recommended
              </span>
            )}
          </div>
          {plan.description && (
            <p className="mt-1 text-xs leading-relaxed text-rm-ink-secondary">
              {plan.description}
            </p>
          )}
        </div>

        <div className="shrink-0 text-right">
          <span className="font-mono text-xl font-semibold tabular-nums tracking-[-0.02em] text-rm-ink md:text-2xl">
            {formatTierPrice(plan.price, plan.currency)}
          </span>
          {billing && (
            <span className="ml-1 font-mono text-[11px] text-rm-ink-muted">
              {billing}
            </span>
          )}
        </div>
      </div>

      {plan.features.length > 0 && (
        <ul className={`mt-4 grid gap-2 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
          {plan.features.map((feat, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs leading-relaxed text-rm-ink-secondary"
            >
              <CheckGlyph
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                style={{ color: plan.highlighted ? accentColor : "#78746C" }}
              />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
