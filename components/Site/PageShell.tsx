import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/** Centered editorial layout for every server-rendered (non-3D) page. */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-obsidian text-chalk overflow-x-clip">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-12 md:px-8 md:py-20">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
