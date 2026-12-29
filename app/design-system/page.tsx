import type { Metadata } from "next";
import SiteHeader from "@/components/Site/SiteHeader";
import SiteFooter from "@/components/Site/SiteFooter";
import DesignSystemGallery from "@/components/DesignSystem/DesignSystemGallery";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Syzygy — Redmoon studio design system monograph: tokens, vector logo marks, typography, kinetic CTAs, switchers, monochrome icons, and 3D asteroid label specimens.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-rm-void text-rm-ink">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-[820px] px-6 py-12 md:px-8 md:py-16">
        <DesignSystemGallery />
      </main>
      <SiteFooter />
    </div>
  );
}
