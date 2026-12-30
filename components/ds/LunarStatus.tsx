import type { ProductStatus } from "@/lib/seo/entities";

const STATUS_STYLES: Record<ProductStatus, { textClass: string; label: string }> = {
  Live: { textClass: "text-status-live", label: "Live" },
  Beta: { textClass: "text-status-beta", label: "Beta" },
  Sunset: { textClass: "text-status-sunset", label: "Sunset" },
};

/**
 * Restrained typographic mineral status label — zero dots, zero pulsing pips,
 * zero heavy bordered badges, and zero repeated moon emblems.
 */
export function LunarStatus({
  status,
  className = "",
}: {
  status: ProductStatus;
  className?: string;
}) {
  const meta = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-medium uppercase tracking-[0.08em] leading-none ${meta.textClass} ${className}`}
    >
      {meta.label}
    </span>
  );
}
