import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/** Centered editorial shell for every server-rendered (non-3D) page. */
export default function PageShell({
  children,
  width = "editorial",
}: {
  children: ReactNode;
  width?: "editorial" | "wide";
}) {
  const maxWidth = width === "wide" ? "max-w-[58rem]" : "max-w-[44rem]";

  return (
    <div className="min-h-screen bg-rm-canvas text-rm-ink">
      <SiteHeader width={width} />
      <main id="content" className={`mx-auto ${maxWidth} px-6 pb-20 pt-12 md:px-8 md:pb-24 md:pt-16`}>
        {children}
      </main>
      <SiteFooter width={width} />
    </div>
  );
}
