import type { ProductStatus } from "@/lib/seo/entities";

const STYLES: Record<ProductStatus, string> = {
  Live: "border-neon-green/60 text-neon-green",
  Beta: "border-solar-yellow/60 text-solar-yellow",
  Sunset: "border-sunset-orange/60 text-sunset-orange",
};

export default function StatusBadge({ status }: { status: ProductStatus }) {
  return <span className={`badge-status ${STYLES[status]}`}>{status}</span>;
}
