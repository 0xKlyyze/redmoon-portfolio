import type { HTMLAttributes, ReactNode } from "react";

export interface CornerCardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "section";
  accent?: boolean;
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Selective architectural card with restrained bottom-right corner geometry
 * echoing the bottom-right CTA occultation origin. Use intentionally — never
 * nest cards inside cards.
 */
export function CornerCard({
  as = "div",
  accent = false,
  interactive = false,
  className = "",
  children,
  ...props
}: CornerCardProps) {
  const classes = [
    "rm-corner-card",
    accent ? "rm-corner-card-accent" : "",
    interactive ? "rm-corner-card-interactive" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (as === "article") {
    return (
      <article className={classes} {...props}>
        {children}
      </article>
    );
  }

  if (as === "section") {
    return (
      <section className={classes} {...props}>
        {children}
      </section>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
