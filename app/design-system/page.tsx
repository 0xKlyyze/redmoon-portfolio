import type { Metadata } from "next";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import DesignSystemGallery from "@/components/DesignSystem/DesignSystemGallery";
import { RedmoonMonogram } from "@/components/ds";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Umbra & Syzygy: the Redmoon design language, brand marks, color tokens, typography scale, tactile CTAs, monochrome icons, and 3D HUD specimen gallery.",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return (
    <PageShell>
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Design System", href: "/design-system" },
        ]}
      />

      <header className="text-center">
        <div className="flex justify-center mb-6">
          <RedmoonMonogram className="h-7 w-auto" />
        </div>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] text-chalk">
          Umbra &amp; Syzygy
        </h1>

        <p className="mt-4 max-w-xl mx-auto text-base md:text-lg leading-[1.68] text-chalk-muted">
          The Redmoon design language, rooted in the twin-crescent eclipse wordmark, Japanese modernist print
          restraint, and crisp optical instrument geometry.
        </p>
      </header>

      <DesignSystemGallery />
    </PageShell>
  );
}
