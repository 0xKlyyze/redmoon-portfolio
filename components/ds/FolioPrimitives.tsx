import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { LunarCrescent, RedmoonMonogram } from "./RedmoonMark";
import { TechGlyph } from "./BrandIcons";

/**
 * Computes an accessible foreground ink (`#0B0A0A` obsidian or `#FFFFFF` white)
 * for any hex surface fill using WCAG 2.1 relative luminance so dynamic product
 * colors from Firestore always achieve crisp text contrast.
 */
export function contrastInkForHex(hex: string): "#0B0A0A" | "#FFFFFF" {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (full.length !== 6 || !/^[0-9a-fA-F]+$/.test(full)) {
    return "#FFFFFF";
  }
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const contrastWhite = (1.0 + 0.05) / (L + 0.05);
  const contrastDark = (L + 0.05) / (0.0056 + 0.05);
  return contrastDark >= contrastWhite ? "#0B0A0A" : "#FFFFFF";
}

export interface FolioPlateProps {
  children: ReactNode;
  chamfer?: "sm" | "md" | "lg";
  surface?: "umbra" | "penumbra" | "scrim";
  interactive?: boolean;
  accentBorder?: string;
  className?: string;
  innerClassName?: string;
  as?: "div" | "article" | "section";
}

/**
 * Architectural chamfered folio plate: exact 1px perimeter border including the
 * 45-degree upper-right optical cut, zero nested card chrome, zero side-tabs.
 */
export function FolioPlate({
  children,
  chamfer = "md",
  surface = "umbra",
  interactive = false,
  accentBorder,
  className = "",
  innerClassName = "",
  as: Tag = "div",
}: FolioPlateProps) {
  const outerClip =
    chamfer === "lg" ? "rm-chamfer-lg" : chamfer === "sm" ? "rm-chamfer-sm" : "rm-chamfer-md";
  const innerClip =
    chamfer === "lg"
      ? "rm-chamfer-lg-inner"
      : chamfer === "sm"
        ? "rm-chamfer-sm-inner"
        : "rm-chamfer-md-inner";

  const surfaceClass =
    surface === "penumbra"
      ? "bg-penumbra"
      : surface === "scrim"
        ? "bg-[#0F0D0D]/[0.92] backdrop-blur-glass-heavy"
        : "bg-umbra";

  return (
    <Tag
      className={`p-[1px] transition-colors duration-300 ease-eclipse ${outerClip} ${
        interactive
          ? "bg-[var(--rm-rule)] hover:bg-[var(--rm-rule-strong)]"
          : "bg-[var(--rm-rule)]"
      } ${className}`}
      style={accentBorder ? { backgroundColor: accentBorder } : undefined}
    >
      <div className={`${surfaceClass} ${innerClip} h-full w-full ${innerClassName}`}>
        {children}
      </div>
    </Tag>
  );
}

export interface SectionHeadingProps {
  id?: string;
  title: string;
  /** Optional concise note aligned gently beside or beneath the heading (never an uppercase eyebrow kicker). */
  note?: string;
  align?: "center" | "left";
  size?: "editorial" | "compact";
  className?: string;
}

/**
 * Creative section heading anchored by a single micro-crescent mark.
 * No horizontal mini-lines to the left, no uppercase eyebrow kickers above.
 */
export function SectionHeading({
  id,
  title,
  note,
  align = "center",
  size = "editorial",
  className = "",
}: SectionHeadingProps) {
  if (size === "compact") {
    return (
      <div className={`flex items-baseline justify-between gap-4 ${className}`}>
        <div className="flex items-center gap-2">
          <LunarCrescent className="w-2.5 h-2.5 text-vermilion-ink shrink-0" />
          <h3
            id={id}
            className="font-display text-sm font-semibold tracking-[-0.01em] text-chalk"
          >
            {title}
          </h3>
        </div>
        {note && (
          <span className="font-mono text-xs tabular-data text-chalk-quiet shrink-0">
            {note}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col ${
        align === "center" ? "items-center text-center" : "items-start text-left"
      } ${className}`}
    >
      <div className="inline-flex items-center gap-2.5">
        <LunarCrescent className="w-3 h-3 text-vermilion shrink-0" />
        <h2
          id={id}
          className="font-display text-2xl md:text-[1.75rem] font-semibold tracking-[-0.025em] text-chalk"
        >
          {title}
        </h2>
      </div>
      {note && (
        <p className="mt-2.5 max-w-xl text-sm md:text-base leading-relaxed text-chalk-muted">
          {note}
        </p>
      )}
    </div>
  );
}

/**
 * Restrained broken-axis twin-crescent divider reserved strictly for major
 * structural boundaries (such as page colophon / footer separation).
 */
export function EclipseRule({ className = "my-16" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-5 ${className}`}
      role="separator"
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-[var(--rm-rule-strong)]" />
      <RedmoonMonogram className="h-3 w-auto opacity-85" />
      <span className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-[var(--rm-rule-strong)]" />
    </div>
  );
}

type ActionVariant = "primary" | "secondary" | "product";
type ActionSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<ActionSize, string> = {
  sm: "px-4 py-2.5 text-xs",
  md: "px-5 py-3 text-sm",
  lg: "px-7 py-3.5 text-sm md:text-[15px]",
};

function ArrowIcon({ external }: { external?: boolean }) {
  if (external) {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5 rm-cta-arrow shrink-0"
        aria-hidden="true"
      >
        <path d="M5 11L11 5" />
        <path d="M6 5h5v5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-3.5 h-3.5 rm-cta-arrow shrink-0"
      aria-hidden="true"
    >
      <path d="M3.5 8h9" />
      <path d="M8.75 4.25L12.5 8l-3.75 3.75" />
    </svg>
  );
}

function getActionStyle(variant: ActionVariant, productColor?: string): CSSProperties | undefined {
  if (variant !== "product" || !productColor) return undefined;
  return {
    "--cta-bg": productColor,
    "--cta-fg": contrastInkForHex(productColor),
  } as CSSProperties;
}

export interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionVariant;
  size?: ActionSize;
  productColor?: string;
  trailingArrow?: boolean;
  external?: boolean;
}

/** Bold, solid, tactile CTA button with Eclipse Wipe hover choreography. */
export function ActionButton({
  variant = "primary",
  size = "md",
  productColor,
  trailingArrow = false,
  external = false,
  className = "",
  children,
  style,
  type = "button",
  ...props
}: ActionButtonProps) {
  const variantClass =
    variant === "secondary"
      ? "rm-cta-secondary"
      : variant === "product"
        ? "rm-cta-product"
        : "rm-cta-primary";

  return (
    <button
      type={type}
      className={`rm-cta ${variantClass} ${SIZE_CLASSES[size]} ${className}`}
      style={{ ...getActionStyle(variant, productColor), ...style }}
      {...props}
    >
      <span className="rm-cta-curtain" aria-hidden="true" />
      <span className="rm-cta-content">
        <span>{children}</span>
        {trailingArrow && <ArrowIcon external={external} />}
      </span>
    </button>
  );
}

export interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ActionVariant;
  size?: ActionSize;
  productColor?: string;
  trailingArrow?: boolean;
  external?: boolean;
}

/** Bold, solid, tactile CTA link with Eclipse Wipe hover choreography. */
export function ActionLink({
  variant = "primary",
  size = "md",
  productColor,
  trailingArrow = true,
  external = false,
  className = "",
  children,
  style,
  ...props
}: ActionLinkProps) {
  const variantClass =
    variant === "secondary"
      ? "rm-cta-secondary"
      : variant === "product"
        ? "rm-cta-product"
        : "rm-cta-primary";

  return (
    <a
      className={`rm-cta ${variantClass} ${SIZE_CLASSES[size]} ${className}`}
      style={{ ...getActionStyle(variant, productColor), ...style }}
      {...props}
    >
      <span className="rm-cta-curtain" aria-hidden="true" />
      <span className="rm-cta-content">
        <span>{children}</span>
        {trailingArrow && <ArrowIcon external={external} />}
      </span>
    </a>
  );
}

/**
 * Bare monochrome tech/framework specimen item — zero square icon tiles,
 * crisp inline typography, optional quiet border for structured shelf rows.
 */
export function SpecTag({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-xs text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors duration-200 ${className}`}
    >
      <TechGlyph name={name} className="w-3.5 h-3.5 text-chalk-quiet" />
      <span>{name}</span>
    </span>
  );
}

export interface PricingTierPlan {
  name: string;
  price: number;
  billingCycle: "monthly" | "yearly" | "one-time" | "free";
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

export function formatBillingSuffix(cycle: PricingTierPlan["billingCycle"]): string {
  switch (cycle) {
    case "monthly":
      return "/mo";
    case "yearly":
      return "/yr";
    case "one-time":
      return "once";
    case "free":
      return "";
  }
}

/**
 * Clean astronomical pricing block: tabular numerals, inline crescent highlight
 * marker (no floating top pill), bare checkmarks, zero nested boxes.
 */
export function PricingTier({
  plan,
  accentColor = "#E4191C",
  compact = false,
}: {
  plan: PricingTierPlan;
  accentColor?: string;
  compact?: boolean;
}) {
  const billingSuffix = formatBillingSuffix(plan.billingCycle);

  return (
    <FolioPlate
      chamfer="sm"
      surface={plan.highlighted ? "penumbra" : "umbra"}
      accentBorder={plan.highlighted ? accentColor : undefined}
      innerClassName={compact ? "p-3.5" : "p-5"}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {plan.highlighted && (
              <LunarCrescent
                className="w-2.5 h-2.5 shrink-0"
                style={{ color: accentColor }}
              />
            )}
            <h4 className="font-display text-sm font-semibold text-chalk truncate">
              {plan.name}
            </h4>
            {plan.highlighted && (
              <span className="font-mono text-[11px] text-chalk-quiet">
                Recommended
              </span>
            )}
          </div>
          {plan.description && (
            <p className="mt-1 text-xs leading-relaxed text-chalk-muted">
              {plan.description}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          <span className="font-mono text-lg font-medium tabular-data text-chalk tracking-tight">
            {formatTierPrice(plan.price, plan.currency)}
          </span>
          {billingSuffix && (
            <span className="ml-1 font-mono text-xs text-chalk-quiet">
              {billingSuffix}
            </span>
          )}
        </div>
      </div>

      {plan.features.length > 0 && (
        <ul className="mt-3 pt-3 border-t border-[var(--rm-rule-subtle)] flex flex-wrap gap-x-4 gap-y-1.5">
          {plan.features.slice(0, compact ? 3 : 5).map((feat, idx) => (
            <li
              key={idx}
              className="inline-flex items-center gap-1.5 text-xs text-chalk-muted"
            >
              <svg
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3 h-3 shrink-0"
                style={{ color: plan.highlighted ? accentColor : "var(--rm-chalk-quiet)" }}
                aria-hidden="true"
              >
                <path d="M2.5 7.5L5.5 10.5L11.5 3.8" />
              </svg>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      )}
    </FolioPlate>
  );
}
