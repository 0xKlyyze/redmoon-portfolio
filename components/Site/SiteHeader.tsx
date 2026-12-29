import Link from "next/link";
import { ORG } from "@/lib/seo/entities";
import { BrandWordmark, ButtonLink } from "@/components/ds";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header aligned cleanly to the centered editorial column. */
export default function SiteHeader({ width = "editorial" }: { width?: "editorial" | "wide" }) {
  const maxWidth = width === "wide" ? "max-w-[58rem]" : "max-w-[44rem]";

  return (
    <header className="border-b border-rm-border-subtle">
      <div className={`mx-auto flex ${maxWidth} items-center justify-between gap-4 px-6 py-5 md:px-8`}>
        <Link
          href="/"
          className="inline-flex items-center transition-opacity duration-200 hover:opacity-85"
          aria-label={`${ORG.name} home`}
        >
          <BrandWordmark className="h-[22px] w-auto sm:h-6" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-5 md:gap-6">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-rm-ink-secondary transition-colors hover:text-rm-ink"
            >
              {item.label}
            </Link>
          ))}
          <ButtonLink href="/?view=3d" variant="secondary" size="sm">
            3D view
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
