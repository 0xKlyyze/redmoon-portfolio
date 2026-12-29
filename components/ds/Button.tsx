import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";
type ArrowKind = "none" | "right" | "up-right";

interface BaseButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: ArrowKind;
  fullWidth?: boolean;
  className?: string;
  ariaLabel?: string;
}

interface NativeButtonProps extends BaseButtonProps {
  href?: undefined;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

interface LinkButtonProps extends BaseButtonProps {
  href: string;
  external?: boolean;
  rel?: string;
  onClick?: () => void;
}

export type ButtonProps = NativeButtonProps | LinkButtonProps;

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs gap-2",
  md: "px-[18px] py-2.5 text-[13px] gap-2.5",
  lg: "px-5 py-3 text-[13.5px] gap-3",
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "rm-cta-primary font-medium tracking-[-0.01em]",
  secondary: "rm-cta-secondary font-medium tracking-[-0.01em]",
  ghost:
    "rounded-sm text-ink-secondary hover:text-ink hover:bg-white/[0.05] transition-colors duration-160 ease-optical font-medium",
};

function OpticalArrow({ arrow }: { arrow: ArrowKind }) {
  if (arrow === "none") return null;
  const Icon = arrow === "up-right" ? ArrowUpRight : ArrowRight;
  const iconClass = "w-3.5 h-3.5 stroke-[1.75]";

  return (
    <span className="rm-glyph-slot" aria-hidden="true">
      <span className="rm-glyph-out" data-dir={arrow}>
        <Icon className={iconClass} />
      </span>
      <span className="rm-glyph-in" data-dir={arrow}>
        <Icon className={iconClass} />
      </span>
    </span>
  );
}

/**
 * Primary CTA uses the reworked C3 Angled Eclipse Sweep + Optical Arrow Conveyor.
 * Works as a native <button>, external <a>, or Next.js <Link>.
 */
export function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    arrow = "none",
    fullWidth = false,
    className = "",
    ariaLabel,
  } = props;

  const classes = [
    "group inline-flex items-center rm-focus select-none",
    fullWidth ? "w-full justify-between" : "justify-center",
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span className="relative z-10">{children}</span>
      <OpticalArrow arrow={arrow} />
    </>
  );

  if (typeof props.href === "string") {
    const isExternal = props.external ?? /^https?:\/\//.test(props.href);
    const isQuerySwitch = props.href.startsWith("/?");

    if (isExternal || isQuerySwitch) {
      return (
        <a
          href={props.href}
          target={isExternal ? "_blank" : undefined}
          rel={props.rel ?? (isExternal ? "noopener noreferrer" : undefined)}
          onClick={props.onClick}
          aria-label={ariaLabel}
          className={classes}
        >
          {content}
        </a>
      );
    }

    return (
      <Link href={props.href} onClick={props.onClick} aria-label={ariaLabel} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={ariaLabel}
      className={`${classes} disabled:opacity-40 disabled:pointer-events-none`}
    >
      {content}
    </button>
  );
}

interface InlineLinkProps {
  href: string;
  children: ReactNode;
  external?: boolean;
  rel?: string;
  tone?: "default" | "accent" | "muted";
  arrow?: ArrowKind;
  className?: string;
}

const LINK_TONES = {
  default: "text-ink-secondary hover:text-ink",
  accent: "text-ink hover:text-crimson",
  muted: "text-ink-muted hover:text-ink-secondary",
};

/**
 * Unboxed editorial text link with subtle baseline hairline draw on hover.
 */
export function InlineLink({
  href,
  children,
  external,
  rel,
  tone = "default",
  arrow = "none",
  className = "",
}: InlineLinkProps) {
  const isExternal = external ?? /^https?:\/\//.test(href);
  const isSpecial = isExternal || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("/?");
  const classes = `group rm-inline-link rm-focus ${LINK_TONES[tone]} ${className}`;

  const inner = (
    <>
      <span>{children}</span>
      {arrow === "up-right" && (
        <ArrowUpRight
          className="w-3.5 h-3.5 opacity-60 transition-transform duration-160 ease-optical group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px] group-hover:opacity-100"
          aria-hidden="true"
        />
      )}
      {arrow === "right" && (
        <ArrowRight
          className="w-3.5 h-3.5 opacity-60 transition-transform duration-160 ease-optical group-hover:translate-x-[2px] group-hover:opacity-100"
          aria-hidden="true"
        />
      )}
    </>
  );

  if (isSpecial) {
    return (
      <a
        href={href}
        target={isExternal ? "_blank" : undefined}
        rel={rel ?? (isExternal ? "noopener noreferrer" : undefined)}
        className={classes}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {inner}
    </Link>
  );
}
