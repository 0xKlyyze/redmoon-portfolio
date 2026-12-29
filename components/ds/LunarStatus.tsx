import type { ProductStatus } from "@/lib/seo/entities";

const PHASE_STYLES: Record<ProductStatus, { textClass: string; label: string }> = {
  Live: { textClass: "text-status-live", label: "Live" },
  Beta: { textClass: "text-status-beta", label: "Beta" },
  Sunset: { textClass: "text-status-sunset", label: "Sunset" },
};

/**
 * Astronomical lunar-phase status indicator — replaces dots, pulsing pips, and
 * heavy bordered pill badges with shape + mineral color + clean text:
 * - Live: Full illuminated disc
 * - Beta: Waxing crescent (echoing the Redmoon logo geometry)
 * - Sunset: Eclipsed hollow crescent ring
 */
export function LunarStatus({
  status,
  className = "",
}: {
  status: ProductStatus;
  className?: string;
}) {
  const meta = PHASE_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.02em] ${meta.textClass} ${className}`}
    >
      <svg
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-3 h-3 shrink-0"
        aria-hidden="true"
      >
        {status === "Live" && (
          <circle cx="7" cy="7" r="5.2" fill="currentColor" />
        )}
        {status === "Beta" && (
          <path
            d="M11.6 4.45A5.4 5.4 0 1 0 6.5 12.15A5.15 5.15 0 0 1 11.6 4.45Z"
            fill="currentColor"
          />
        )}
        {status === "Sunset" && (
          <>
            <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.4" />
            <path d="M4.2 9.8L9.8 4.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </>
        )}
      </svg>
      <span>{meta.label}</span>
    </span>
  );
}
