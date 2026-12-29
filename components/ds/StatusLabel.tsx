import type { ProductStatus } from "@/lib/seo/entities";

const STATUS_STYLES: Record<ProductStatus, string> = {
  Live: "text-status-live bg-status-live/[0.09]",
  Beta: "text-status-beta bg-status-beta/[0.09]",
  Sunset: "text-status-sunset bg-white/[0.05]",
};

interface StatusLabelProps {
  status: ProductStatus;
  className?: string;
}

/**
 * Quiet flat typographic status label — zero pulsing dots, zero neon borders,
 * zero floating underlines.
 */
export function StatusLabel({ status, className = "" }: StatusLabelProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-[3px] rounded-sm font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] leading-none shrink-0 ${STATUS_STYLES[status]} ${className}`}
    >
      {status}
    </span>
  );
}
