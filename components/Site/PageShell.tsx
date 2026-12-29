import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/** Layout for every ordinary (non-3D) page. */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ground text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-4xl px-6 py-12 md:px-8 md:py-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
