import type { ProductStatus } from "@/lib/seo/entities";
import { CRESCENT_UNIT_PATH } from "./BrandMark";

interface StatusMeta {
  label: string;
  colorClass: string;
}

const STATUS_META: Record<ProductStatus, StatusMeta> = {
  Live: { label: "Live", colorClass: "text-rm-live" },
  Beta: { label: "Beta", colorClass: "text-rm-beta" },
  Sunset: { label: "Sunset", colorClass: "text-rm-sunset" },
};

export interface StatusIndicatorProps {
  status: ProductStatus;
  className?: string;
}

/**
 * Calm, typographic product status indicator using crisp lunar-phase geometry.
 * Replaces clunky bordered pills and static/pulsing dots.
 */
export function StatusIndicator({ status, className = "" }: StatusIndicatorProps) {
  const meta = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans text-xs font-medium tracking-tight ${meta.colorClass} ${className}`.trim()}
    >
      {status === "Live" && (
        <svg width="11" height="11" viewBox="0 0 100 100" fill="none" aria-hidden="true" className="shrink-0">
          <path d={CRESCENT_UNIT_PATH} fill="currentColor" />
        </svg>
      )}
      {status === "Beta" && (
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="19 8" />
        </svg>
      )}
      {status === "Sunset" && (
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
          <path d="M3 10.5 A 5 5 0 0 1 13 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M2 12.5 H14" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      )}
      <span>{meta.label}</span>
    </span>
  );
}
