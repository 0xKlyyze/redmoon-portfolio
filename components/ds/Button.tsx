import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "neutral";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "rm-cta rm-cta-primary",
  secondary: "rm-cta rm-cta-secondary",
  neutral: "rm-cta rm-cta-neutral",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs leading-none min-h-[36px]",
  md: "px-5 py-2.5 text-sm leading-none min-h-[42px]",
  lg: "px-6 py-3.5 text-sm leading-none min-h-[48px]",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = "",
): string {
  return `${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${className}`.trim();
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

/** Primary & secondary CTA button with unified bottom-right occultation hover sweep. */
export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
  children: ReactNode;
}

/** Anchor or Next.js Link styled identically to Button with bottom-right occultation hover. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  external,
  className = "",
  children,
  rel,
  target,
  ...rest
}: ButtonLinkProps) {
  const isExternal = external ?? /^https?:\/\/|^mailto:|^tel:/.test(href);
  const classes = buttonClasses(variant, size, className);

  if (isExternal || href.includes("?view=")) {
    return (
      <a
        href={href}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : isExternal ? "noopener" : undefined)}
        className={classes}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}
