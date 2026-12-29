import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/** Centered editorial monograph layout for every non-3D page. */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-rm-void text-rm-ink">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-[760px] px-6 py-10 md:px-8 md:py-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
