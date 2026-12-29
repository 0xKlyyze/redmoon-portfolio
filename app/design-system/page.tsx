import type { Metadata } from "next";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { EditorialHero } from "@/components/ds";
import DesignSystemShowcase from "@/components/ds/DesignSystemShowcase";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Redmoon Instrument — Linear-inspired monochrome surface craft paired with Redmoon's flat vermilion crescent geometry.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  return (
    <PageShell maxWidth="wide">
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Design System", href: "/design-system" },
        ]}
      />

      <EditorialHero
        title="Redmoon Instrument"
        subtitle="Optical precision, quiet monochrome surfaces, and tactile bottom-right lunar occultation mechanics drawn directly from the Redmoon mark."
        className="mb-12"
      />

      <DesignSystemShowcase />
    </PageShell>
  );
}
