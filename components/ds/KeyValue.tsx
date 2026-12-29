import type { ReactNode } from "react";

interface SectionHeadingProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Clean editorial section heading — zero horizontal mini-line kickers.
 */
export function SectionHeading({ id, children, className = "" }: SectionHeadingProps) {
  return (
    <h2
      id={id}
      className={`font-display text-lg font-medium tracking-[-0.02em] text-ink md:text-[1.25rem] ${className}`}
    >
      {children}
    </h2>
  );
}

export interface KeyValueItem {
  label: string;
  value: ReactNode;
}

interface KeyValueListProps {
  items: KeyValueItem[];
  className?: string;
}

/**
 * Clean two-column metadata list without card wrappers or per-row borders.
 */
export function KeyValueList({ items, className = "" }: KeyValueListProps) {
  return (
    <dl className={`grid gap-x-8 gap-y-2.5 text-sm md:grid-cols-[max-content_1fr] ${className}`}>
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-ink-muted">{item.label}</dt>
          <dd className="text-ink-secondary">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
