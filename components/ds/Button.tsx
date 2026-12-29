import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

export type ButtonVariant = "primary" | "solid" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "rm-cta rm-cta-primary",
  solid: "rm-cta rm-cta-solid",
  secondary: "rm-cta rm-cta-secondary",
  ghost: "rm-cta rm-cta-ghost",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-[7px]",
  md: "h-10 px-4 text-[13px] rounded-lg",
  lg: "h-11 px-5 text-sm rounded-[9px]",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = "",
): string {
  return `${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

/** Tactile button with Redmoon's bottom-right lunar occultation hover transition. */
export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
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

/** Link button sharing the exact bottom-right occultation hover geometry as `Button`. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  external = false,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  const classes = buttonClasses(variant, size, className);
  const isInternal = !external && href.startsWith("/") && !href.includes("view=");

  if (isInternal) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  const { target, rel, ...rest } = props;

  return (
    <a
      href={href}
      className={classes}
      {...rest}
      target={external ? "_blank" : target}
      rel={external ? "noopener noreferrer" : rel}
    >
      {children}
    </a>
  );
}
