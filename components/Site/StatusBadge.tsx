import type { ProductStatus } from "@/lib/seo/entities";
import { StatusTag } from "@/components/ds";

export default function StatusBadge({ status }: { status: ProductStatus }) {
  return <StatusTag status={status} />;
}
