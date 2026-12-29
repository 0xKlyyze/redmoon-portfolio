import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ArrowRightGlyph, ArrowUpRightGlyph } from "./MonochromeIcons";

export type ActionVariant = "primary" | "vermilion" | "secondary" | "link";
export type ActionSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ActionVariant, string> = {
  primary: "rm-cta rm-cta-primary",
  vermilion: "rm-cta rm-cta-vermilion",
  secondary: "rm-cta rm-cta-secondary",
  link: "rm-cta-link",
};

const SIZE_CLASSES: Record<ActionSize, string> = {
  sm: "px-3.5 py-2 text-xs",
  md: "px-5 py-2.5 text-[13px]",
  lg: "px-7 py-3.5 text-sm",
};

const LINK_SIZE_CLASSES: Record<ActionSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-[15px]",
};

function SlotArrow({ external }: { external?: boolean }) {
  const Icon = external ? ArrowUpRightGlyph : ArrowRightGlyph;
  return (
    <span
      className={`rm-arrow-aperture ${external ? "rm-arrow-aperture-diag" : ""}`}
      aria-hidden="true"
    >
      <span className="rm-arrow-primary">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="rm-arrow-echo">
        <Icon className="h-3.5 w-3.5" />
      </span>
    </span>
  );
}

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionVariant;
  size?: ActionSize;
  showArrow?: boolean;
  external?: boolean;
  children: ReactNode;
}

/**
 * Tactile solid-fill CTA button featuring the Syzygy Eclipse Wipe curtain
 * and twin-glyph slot-sliding arrow choreography.
 */
export function ActionButton({
  variant = "primary",
  size = "md",
  showArrow = true,
  external = false,
  className = "",
  children,
  type = "button",
  ...rest
}: ActionButtonProps) {
  const sizeClass = variant === "link" ? LINK_SIZE_CLASSES[size] : SIZE_CLASSES[size];

  return (
    <button
      type={type}
      className={`${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`}
      {...rest}
    >
      <span>{children}</span>
      {showArrow && <SlotArrow external={external} />}
    </button>
  );
}

interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ActionVariant;
  size?: ActionSize;
  showArrow?: boolean;
  external?: boolean;
  internal?: boolean;
  children: ReactNode;
}

/**
 * Tactile solid-fill CTA link (Next.js Link when `internal` or relative non-query route,
 * native `<a>` for external URLs or `/?view=...` mode switches).
 */
export function ActionLink({
  href,
  variant = "primary",
  size = "md",
  showArrow = true,
  external = false,
  internal,
  className = "",
  children,
  rel,
  target,
  ...rest
}: ActionLinkProps) {
  const sizeClass = variant === "link" ? LINK_SIZE_CLASSES[size] : SIZE_CLASSES[size];
  const classes = `${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`;
  const isInternalRoute =
    internal ?? (href.startsWith("/") && !href.includes("?view="));

  if (isInternalRoute && !external) {
    return (
      <Link href={href} className={classes} {...rest}>
        <span>{children}</span>
        {showArrow && <SlotArrow external={false} />}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={classes}
      target={target ?? (external ? "_blank" : undefined)}
      rel={rel ?? (external ? "noopener noreferrer" : undefined)}
      {...rest}
    >
      <span>{children}</span>
      {showArrow && <SlotArrow external={external} />}
    </a>
  );
}
