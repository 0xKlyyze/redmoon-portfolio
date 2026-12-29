import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/** Centered Linear-style editorial shell for every server-rendered page. */
export default function PageShell({
  children,
  maxWidth = "editorial",
}: {
  children: ReactNode;
  maxWidth?: "editorial" | "wide";
}) {
  const widthClass = maxWidth === "wide" ? "max-w-[960px]" : "max-w-[740px]";

  return (
    <div className="min-h-screen bg-ground text-ink-primary">
      <SiteHeader />
      <main id="content" className={`mx-auto ${widthClass} px-6 pt-12 pb-20 md:px-8 md:pt-16 md:pb-24`}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
