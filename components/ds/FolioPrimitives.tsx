import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import Link from "next/link";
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
  surface?: "umbra" | "penumbra" | "scrim" | "elevated";
  borderStrength?: "default" | "strong";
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
  borderStrength = "default",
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
      : surface === "elevated"
        ? "bg-[#1C1919]/[0.94] backdrop-blur-md shadow-[inset_0_1px_0_rgba(245,242,236,0.10)]"
        : surface === "scrim"
          ? "bg-[#121010]/[0.96] md:bg-[#0F0D0D]/[0.92] md:backdrop-blur-glass-heavy"
          : "bg-umbra";

  const borderClass =
    borderStrength === "strong" ? "bg-[var(--rm-rule-strong)]" : "bg-[var(--rm-rule)]";

  return (
    <Tag
      className={`min-w-0 max-w-full ${
        interactive
          ? "rm-action-card rm-action-card-surface"
          : `p-[1px] ${borderClass} transition-colors duration-300 ease-eclipse`
      } ${outerClip} ${className}`}
      style={accentBorder ? { backgroundColor: accentBorder } : undefined}
    >
      <div
        className={`${
          interactive ? "rm-action-card-inner" : `${surfaceClass} overflow-x-clip`
        } ${innerClip} h-full w-full ${interactive ? "" : innerClassName}`}
      >
        {interactive && (
          <>
            <span className="rm-action-card-curtain" aria-hidden="true" />
            <span
              className={`rm-bevel ${chamfer === "md" || chamfer === "lg" ? "rm-bevel-md" : ""}`}
              aria-hidden="true"
            />
          </>
        )}
        {interactive ? (
          <div className={`relative z-10 h-full w-full min-w-0 ${innerClassName}`}>{children}</div>
        ) : (
          children
        )}
      </div>
    </Tag>
  );
}

export interface ActionCardProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  chamfer?: "sm" | "md";
  /** "invert" uses crisp Lunar Chalk lower-right eclipse wipe (ideal for compact action cards like Public Roadmap); "surface" uses a quiet Basalt sweep. */
  variant?: "invert" | "surface";
  external?: boolean;
}

/**
 * Clickable chamfered action card (Card A + B hybrid):
 * 45-degree upper-right chamfer + vermilion corner bevel paired with the
 * curved lower-right lunar Eclipse Wipe sweep on hover.
 */
export function ActionCard({
  title,
  subtitle,
  icon,
  chamfer = "sm",
  variant = "invert",
  external = true,
  className = "",
  ...props
}: ActionCardProps) {
  const outerClip = chamfer === "md" ? "rm-chamfer-md" : "rm-chamfer-sm";
  const innerClip = chamfer === "md" ? "rm-chamfer-md-inner" : "rm-chamfer-sm-inner";
  const variantClass =
    variant === "surface" ? "rm-action-card-surface" : "rm-action-card-invert";

  return (
    <a
      className={`min-w-0 max-w-full rm-action-card ${variantClass} ${outerClip} ${className}`}
      {...props}
    >
      <div
        className={`rm-action-card-inner ${innerClip} flex items-center justify-between gap-3 px-4 py-3`}
      >
        <span className="rm-action-card-curtain" aria-hidden="true" />
        <span
          className={`rm-bevel ${chamfer === "md" ? "rm-bevel-md" : ""}`}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          {icon && <span className="rm-action-card-mark shrink-0 flex items-center">{icon}</span>}
          <div className="min-w-0">
            <p className="rm-action-card-title font-display text-xs font-semibold text-chalk truncate">
              {title}
            </p>
            {subtitle && (
              <p className="rm-action-card-sub text-xs text-chalk-quiet truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative z-10 w-4 h-4 rm-action-card-arrow shrink-0"
          aria-hidden="true"
        >
          {external ? (
            <>
              <path d="M5 11L11 5" />
              <path d="M6 5h5v5" />
            </>
          ) : (
            <>
              <path d="M3.5 8h9" />
              <path d="M8.75 4.25L12.5 8l-3.75 3.75" />
            </>
          )}
        </svg>
      </div>
    </a>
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
        <h3
          id={id}
          className="font-display text-sm font-semibold tracking-[-0.01em] text-chalk"
        >
          {title}
        </h3>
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

export interface TextActionLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  /** "primary" uses crisp Vermilion ink (#F24D47); "secondary" uses warm Lunar Chalk with a quiet arrow. */
  tone?: "primary" | "secondary";
  /** Renders a diagonal external arrow (↗) instead of a forward arrow (→). */
  external?: boolean;
  /** Force a raw <a> tag even for internal paths (default uses Next <Link> for internal routes). */
  rawAnchor?: boolean;
}

/**
 * L4 Hover-Wipe Vermilion Type action link:
 * Zero static underline at rest; crisp 1px vermilion hairline wipes left-to-right
 * on hover alongside a subtle directional arrow glide.
 */
export function TextActionLink({
  href,
  tone = "secondary",
  external = false,
  rawAnchor = false,
  className = "",
  children,
  ...props
}: TextActionLinkProps) {
  const classes = `rm-text-action ${tone === "primary" ? "rm-text-action-primary" : ""} ${className}`;
  const arrow = external ? (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-3.5 h-3.5 rm-text-action-arrow rm-text-action-arrow-ext shrink-0"
      aria-hidden="true"
    >
      <path d="M5 11L11 5" />
      <path d="M6 5h5v5" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-3.5 h-3.5 rm-text-action-arrow shrink-0"
      aria-hidden="true"
    >
      <path d="M3.5 8h9" />
      <path d="M8.75 4.25L12.5 8l-3.75 3.75" />
    </svg>
  );

  const isInternalRoute = !rawAnchor && !external && href.startsWith("/");
  if (isInternalRoute) {
    return (
      <Link href={href} className={classes} {...props}>
        <span>{children}</span>
        {arrow}
      </Link>
    );
  }

  return (
    <a href={href} className={classes} {...props}>
      <span>{children}</span>
      {arrow}
    </a>
  );
}

/**
 * Bare monochrome tech/framework specimen item — zero square icon tiles and zero
 * enclosing boxes; crisp bare glyph + inline typography.
 */
export function SpecTag({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs text-chalk-muted hover:text-chalk transition-colors duration-200 ${className}`}
    >
      <TechGlyph name={name} className="w-3.5 h-3.5 text-chalk-quiet shrink-0" />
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
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h4 className="font-display text-sm font-semibold text-chalk truncate">
              {plan.name}
            </h4>
            {plan.highlighted && (
              <span
                className="font-mono text-[10.5px] uppercase tracking-[0.06em]"
                style={{ color: accentColor }}
              >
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
