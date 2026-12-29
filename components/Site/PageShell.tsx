import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/** Centered editorial layout for every non-3D page. */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-void text-ink-primary">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-[740px] px-6 py-14 md:py-20">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
