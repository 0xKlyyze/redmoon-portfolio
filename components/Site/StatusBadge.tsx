import type { ProductStatus } from "@/lib/seo/entities";
import { StatusLabel } from "@/components/ds/StatusLabel";

export default function StatusBadge({ status }: { status: ProductStatus }) {
  return <StatusLabel status={status} />;
}
