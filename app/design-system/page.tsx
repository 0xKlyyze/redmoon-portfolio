import type { Metadata } from "next";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { PageHero } from "@/components/ds";
import DesignSystemShowcase from "./DesignSystemShowcase";

export const metadata: Metadata = {
  title: "Design system",
  description:
    "Redmoon design system specification: brand geometry, tokens, typography, occultation CTAs, switchers, cards, monochrome icons, and 3D HUD tags.",
  robots: { index: false, follow: true },
};

export default function DesignSystemPage() {
  return (
    <PageShell width="wide">
      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: "Design system", href: "/design-system" },
            ]}
          />
        }
        title="Redmoon Design System"
        subtitle="Umbra & Vermilion — a disciplined, flat architectural language anchored in the lower-right lunar occultation geometry of the Redmoon mark."
      />

      <DesignSystemShowcase />
    </PageShell>
  );
}
