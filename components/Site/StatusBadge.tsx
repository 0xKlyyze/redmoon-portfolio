import type { ProductStatus } from "@/lib/seo/entities";
import { PhaseStatus } from "@/components/ds/PhaseStatus";

export default function StatusBadge({ status }: { status: ProductStatus }) {
  return <PhaseStatus status={status} />;
}
