import type { ReactNode } from "react";
import { CrescentMark } from "./BrandMark";

export interface PageHeroProps {
  title: ReactNode;
  subtitle?: ReactNode;
  status?: ReactNode;
  breadcrumbs?: ReactNode;
  actions?: ReactNode;
  id?: string;
}

/**
 * Centered editorial page header: centered breadcrumbs, centered h1, centered subtitle,
 * and centered action bar. Zero kickers/eyebrows above h1, zero side-lines.
 */
export function PageHero({
  title,
  subtitle,
  status,
  breadcrumbs,
  actions,
  id,
}: PageHeroProps) {
  return (
    <header className="text-center">
      {breadcrumbs && <div className="mb-7 flex justify-center">{breadcrumbs}</div>}
      <h1
        id={id}
        className="font-display text-3xl font-bold tracking-[-0.03em] text-rm-ink sm:text-4xl md:text-[2.75rem] md:leading-[1.08]"
      >
        {title}
      </h1>
      {status && <div className="mt-3 flex justify-center">{status}</div>}
      {subtitle && (
        <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-rm-ink-secondary md:text-lg">
          {subtitle}
        </p>
      )}
      {actions && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </div>
      )}
    </header>
  );
}

export interface SectionHeadingProps {
  id?: string;
  children: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

/**
 * Clean typographic section title relying on scale, weight, and vertical spacing rhythm
 * rather than horizontal mini-lines, numbers, or uppercase kickers.
 */
export function SectionHeading({
  id,
  children,
  description,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`${align === "center" ? "text-center" : ""} ${className}`.trim()}>
      <h2
        id={id}
        className="font-display text-xl font-semibold tracking-[-0.02em] text-rm-ink md:text-2xl"
      >
        {children}
      </h2>
      {description && (
        <p
          className={`mt-2.5 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px] ${
            align === "center" ? "mx-auto max-w-[54ch]" : "max-w-[64ch]"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

/**
 * Rare, restrained section mark for major narrative transitions only.
 * Never used to rule every row or card.
 */
export function EditorialBreak({ className = "my-14" }: { className?: string }) {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 ${className}`.trim()}
    >
      <span className="h-px w-10 bg-rm-border" />
      <CrescentMark size={10} tone="crimson" />
      <span className="h-px w-10 bg-rm-border" />
    </div>
  );
}

export interface FeatureListItem {
  title: ReactNode;
  description: ReactNode;
  icon?: ReactNode;
}

/**
 * Structured feature/principle list. Avoids inline em-dash rows ("01 Title — Desc")
 * and avoids unnecessary nested card boxes around every bullet.
 */
export function FeatureList({
  items,
  columns = 1,
  className = "",
}: {
  items: FeatureListItem[];
  columns?: 1 | 2;
  className?: string;
}) {
  return (
    <ul
      className={
        columns === 2
          ? `grid gap-x-8 gap-y-6 sm:grid-cols-2 ${className}`.trim()
          : `space-y-5 ${className}`.trim()
      }
    >
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-3">
          {item.icon && (
            <span className="mt-0.5 shrink-0 text-rm-ink-secondary" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <div className="min-w-0">
            <p className="font-display text-[15px] font-semibold leading-snug text-rm-ink">
              {item.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-rm-ink-secondary">
              {item.description}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export interface SpecListRow {
  label: string;
  value: ReactNode;
  mono?: boolean;
}

/** Aligned definition list for factual studio & product specifications. */
export function SpecList({
  rows,
  className = "",
}: {
  rows: SpecListRow[];
  className?: string;
}) {
  return (
    <dl className={`grid gap-x-8 gap-y-3 text-sm sm:grid-cols-[11rem_1fr] ${className}`.trim()}>
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-rm-ink-muted">{row.label}</dt>
          <dd className={`text-rm-ink-secondary ${row.mono ? "font-mono tabular-nums" : ""}`}>
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
