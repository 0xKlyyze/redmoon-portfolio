import Link from "next/link";
import { ORG } from "@/lib/seo/entities";
import { ActionLink, BrandWordmark } from "@/components/ds";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header used by every editorial/text page. */
export default function SiteHeader() {
  return (
    <header className="border-b border-white/[0.08] bg-void">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-5">
        <Link
          href="/"
          className="inline-flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson focus-visible:outline-offset-4 rounded-[2px]"
          aria-label={`${ORG.name} home`}
        >
          <BrandWordmark showTrademark={false} className="h-6 w-auto" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-5 sm:gap-7">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-display text-sm font-medium text-ink-secondary transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <ActionLink href="/?view=3d" variant="secondary" size="sm">
            3D studio
          </ActionLink>
        </nav>
      </div>
    </header>
  );
}
