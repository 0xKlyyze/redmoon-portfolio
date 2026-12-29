import type { ProductStatus } from "@/lib/seo/entities";

interface PhaseStatusProps {
  status: ProductStatus;
  className?: string;
}

const PHASE_CONFIG: Record<
  ProductStatus,
  { colorClass: string; label: string }
> = {
  Live: {
    colorClass: "text-rm-live",
    label: "Live",
  },
  Beta: {
    colorClass: "text-rm-beta",
    label: "Beta",
  },
  Sunset: {
    colorClass: "text-rm-sunset",
    label: "Sunset",
  },
};

function PhaseGlyph({ status }: { status: ProductStatus }) {
  if (status === "Live") {
    // Full illuminated lunar disc (distinct geometric ring + solid body, NOT a status dot)
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="h-3 w-3 shrink-0">
        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="7" cy="7" r="3" fill="currentColor" />
      </svg>
    );
  }

  if (status === "Beta") {
    // Waxing lunar crescent matching the Redmoon brand mark geometry
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="h-3 w-3 shrink-0">
        <path
          d="M 11.4 4.7 A 5.4 5.4 0 1 0 6.75 12.4 A 5.3 5.3 0 0 1 11.4 4.7 Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  // Sunset: hollow waning meridian ring
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="h-3 w-3 shrink-0">
      <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.4 2" />
    </svg>
  );
}

/**
 * Celestial phase indicator for product lifecycle status.
 * Replaces generic dots, glowing badges, and floating pills with bare
 * astronomical phase geometry + mineral ink typography.
 */
export function PhaseStatus({ status, className = "" }: PhaseStatusProps) {
  const { colorClass, label } = PHASE_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] ${colorClass} ${className}`}
    >
      <PhaseGlyph status={status} />
      <span>{label}</span>
    </span>
  );
}
