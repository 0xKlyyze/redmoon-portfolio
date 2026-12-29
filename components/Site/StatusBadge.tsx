import type { ProductStatus } from "@/lib/seo/entities";
import { StatusIndicator } from "@/components/ds";

export default function StatusBadge({ status }: { status: ProductStatus }) {
  return <StatusIndicator status={status} />;
}
