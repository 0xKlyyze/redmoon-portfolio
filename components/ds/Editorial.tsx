import type { ReactNode } from "react";

export interface EditorialHeroProps {
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Centered Linear-inspired editorial hero header for marketing and SEO pages.
 * Always produces a balanced centered title, subtitle, and optional CTA row.
 */
export function EditorialHero({
  title,
  subtitle,
  meta,
  actions,
  className = "",
}: EditorialHeroProps) {
  return (
    <header className={`mx-auto max-w-2xl text-center ${className}`.trim()}>
      {meta && <div className="mb-4 flex items-center justify-center gap-2.5">{meta}</div>}
      <h1 className="text-[32px] font-medium leading-[1.08] tracking-[-0.035em] text-ink-primary sm:text-[40px] md:text-[46px]">
        {title}
      </h1>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.65] text-ink-secondary sm:text-[17px]">
          {subtitle}
        </p>
      )}
      {actions && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{actions}</div>
      )}
    </header>
  );
}

export interface SectionHeaderProps {
  id?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}

/**
 * Clean section heading without horizontal mini-lines or uppercase noise.
 */
export function SectionHeader({
  id,
  title,
  description,
  align = "left",
  className = "",
}: SectionHeaderProps) {
  return (
    <div
      className={`${align === "center" ? "mx-auto max-w-xl text-center" : ""} ${className}`.trim()}
    >
      <h2
        id={id}
        className="text-[20px] font-medium leading-[1.2] tracking-[-0.025em] text-ink-primary sm:text-[22px]"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-secondary sm:text-[15px]">
          {description}
        </p>
      )}
    </div>
  );
}

export interface FeatureItemProps {
  title: ReactNode;
  description: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/**
 * Structured two-line feature block (title above, description below) with optional
 * bare monochrome icon — never inline em-dash rows, never square tinted icon tiles.
 */
export function FeatureItem({ title, description, icon, className = "" }: FeatureItemProps) {
  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      <div className="flex items-center gap-2 text-ink-primary">
        {icon && <span className="text-ink-secondary">{icon}</span>}
        <h3 className="text-[14px] font-medium leading-snug tracking-[-0.01em] text-ink-primary">
          {title}
        </h3>
      </div>
      <p className="text-[13.5px] leading-[1.6] text-ink-secondary">{description}</p>
    </div>
  );
}

export interface KeyValueItem {
  label: string;
  value: ReactNode;
}

/**
 * Quiet tonal key-value table using breathing room and alignment instead of
 * drawing horizontal rules beneath every row.
 */
export function KeyValueList({
  items,
  className = "",
}: {
  items: KeyValueItem[];
  className?: string;
}) {
  return (
    <dl
      className={`grid gap-x-8 gap-y-3.5 rounded-xl border border-white/[0.06] bg-plane p-5 text-[13.5px] sm:grid-cols-[160px_1fr] sm:p-6 ${className}`.trim()}
    >
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-ink-tertiary">{item.label}</dt>
          <dd className="text-ink-primary/90 leading-relaxed">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Crisp Linear-style keyboard shortcut keycap. */
export function Kbd({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-white/[0.12] bg-elevated px-1 font-mono text-[10px] font-medium leading-none text-ink-tertiary ${className}`.trim()}
    >
      {children}
    </kbd>
  );
}

/** Whisper-quiet structural hairline for rare major section separations. */
export function Hairline({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-white/[0.06] ${className}`.trim()} />;
}
