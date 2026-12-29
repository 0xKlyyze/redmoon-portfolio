import type { ProductStatus } from "@/lib/seo/entities";
import { LunarStatus } from "@/components/ds";

export default function StatusBadge({ status }: { status: ProductStatus }) {
  return <LunarStatus status={status} />;
}
