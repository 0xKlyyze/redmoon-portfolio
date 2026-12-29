import type { ProductStatus } from "@/lib/seo/entities";

const STATUS_STYLES: Record<ProductStatus, string> = {
  Live: "border-status-live/50 text-status-live",
  Beta: "border-status-beta/50 text-status-beta",
  Sunset: "border-status-sunset/50 text-status-sunset",
};

/**
 * Clean, restrained inline architectural status tag.
 * Zero dots (static or pulsing), zero neon glow, zero floating offsets.
 */
export function StatusTag({
  status,
  className = "",
}: {
  status: ProductStatus;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-[2px] border bg-void font-mono text-[10px] font-medium uppercase tracking-[0.14em] leading-none ${STATUS_STYLES[status]} ${className}`}
    >
      {status}
    </span>
  );
}
