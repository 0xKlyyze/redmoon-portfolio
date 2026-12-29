import type { ReactNode } from "react";
import { RedmoonSyzygyMark } from "./BrandMark";

interface SectionTitleProps {
  id?: string;
  index?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  as?: "h2" | "h3";
  className?: string;
}

/**
 * Original studio section heading built on typographic scale contrast and
 * plate numerals — never uses horizontal mini-lines or uppercase noise.
 */
export function SectionTitle({
  id,
  index,
  title,
  subtitle,
  align = "center",
  as = "h2",
  className = "",
}: SectionTitleProps) {
  const HeadingTag = as;

  if (align === "left") {
    return (
      <div className={`space-y-1.5 ${className}`}>
        <div className="flex items-baseline gap-3">
          {index && (
            <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-rm-vermilion">
              {index}
            </span>
          )}
          <HeadingTag
            id={id}
            className="font-display text-lg font-semibold tracking-[-0.02em] text-rm-ink md:text-xl"
          >
            {title}
          </HeadingTag>
        </div>
        {subtitle && (
          <p className="text-sm leading-relaxed text-rm-ink-secondary">{subtitle}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`mx-auto max-w-xl text-center ${className}`}>
      {index && (
        <span className="mb-2.5 inline-block font-mono text-[11px] font-medium tracking-[0.22em] text-rm-vermilion">
          {index}
        </span>
      )}
      <HeadingTag
        id={id}
        className="font-display text-2xl font-semibold tracking-[-0.025em] text-rm-ink md:text-[1.75rem]"
      >
        {title}
      </HeadingTag>
      {subtitle && (
        <p className="mt-3 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * Editorial chapter break: a whisper-fine hairline broken cleanly at center by
 * the twin eclipsing crescents of the Redmoon mark. Use sparingly.
 */
export function EclipseSeparator({ className = "my-16 md:my-20" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-5 ${className}`}
    >
      <span className="h-px flex-1 max-w-[140px] bg-[var(--rm-rule)]" />
      <RedmoonSyzygyMark color="#DB1A1C" className="h-3.5 w-auto opacity-85" />
      <span className="h-px flex-1 max-w-[140px] bg-[var(--rm-rule)]" />
    </div>
  );
}
