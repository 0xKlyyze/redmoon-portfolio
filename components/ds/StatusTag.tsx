import type { ProductStatus } from "@/lib/seo/entities";

const STATUS_STYLES: Record<ProductStatus, string> = {
  Live: "bg-[#0F1713] border-[#4ADE80]/25 text-[#4ADE80]",
  Beta: "bg-[#17140E] border-[#F0B949]/25 text-[#F0B949]",
  Sunset: "bg-[#181210] border-[#D88366]/25 text-[#D88366]",
};

export interface StatusTagProps {
  status: ProductStatus;
  className?: string;
}

/**
 * Restrained inline status indicator. No static or pulsing dots, no glow,
 * no clunky underline or floating offset.
 */
export function StatusTag({ status, className = "" }: StatusTagProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[5px] border px-2 py-[3px] font-mono text-[11px] font-medium leading-none tracking-[0.02em] shrink-0 ${STATUS_STYLES[status]} ${className}`.trim()}
    >
      {status}
    </span>
  );
}
