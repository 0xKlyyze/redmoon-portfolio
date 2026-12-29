import Link from "next/link";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";

export type ActionVariant = "primary" | "secondary" | "inverse";
export type ActionSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ActionVariant, string> = {
  primary: "rm-cta rm-cta-primary",
  secondary: "rm-cta rm-cta-secondary",
  inverse: "rm-cta rm-cta-inverse",
};

const SIZE_CLASSES: Record<ActionSize, string> = {
  sm: "px-3.5 py-2 text-xs",
  md: "px-5 py-3 text-[13px]",
  lg: "px-7 py-3.5 text-sm",
};

function buildActionClass(
  variant: ActionVariant,
  size: ActionSize,
  fullWidth: boolean,
  className?: string,
) {
  return [
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionVariant;
  size?: ActionSize;
  fullWidth?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

/** High-contrast CTA button with bottom-right lunar occultation hover sweep. */
export function ActionButton({
  variant = "primary",
  size = "md",
  fullWidth = false,
  iconLeft,
  iconRight,
  className,
  children,
  type = "button",
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={buildActionClass(variant, size, fullWidth, className)}
      {...props}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {iconLeft}
        <span>{children}</span>
        {iconRight}
      </span>
    </button>
  );
}

export interface ActionLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ActionVariant;
  size?: ActionSize;
  fullWidth?: boolean;
  external?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

/** High-contrast CTA link sharing the exact bottom-right occultation hover sweep. */
export function ActionLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  external,
  iconLeft,
  iconRight,
  className,
  children,
  rel,
  target,
  ...props
}: ActionLinkProps) {
  const isExternal =
    external ??
    (href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.includes("?view="));

  const classes = buildActionClass(variant, size, fullWidth, className);
  const content = (
    <span className="inline-flex items-center justify-center gap-2">
      {iconLeft}
      <span>{children}</span>
      {iconRight}
    </span>
  );

  if (isExternal) {
    const resolvedRel = rel ?? (target === "_blank" ? "noopener noreferrer" : undefined);
    return (
      <a href={href} className={classes} target={target} rel={resolvedRel} {...props}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {content}
    </Link>
  );
}
