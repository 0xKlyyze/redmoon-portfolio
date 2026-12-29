import Link from "next/link";
import { ORG } from "@/lib/seo/entities";
import { ButtonLink, RedmoonWordmark } from "@/components/ds";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header used by every editorial page. */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ground/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[820px] items-center justify-between gap-4 px-6 md:px-8">
        <Link
          href="/"
          className="inline-flex items-center transition-opacity hover:opacity-85"
          aria-label={`${ORG.name} home`}
        >
          <RedmoonWordmark className="h-[22px] w-auto sm:h-6" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-1.5 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-plane hover:text-ink-primary"
            >
              {item.label}
            </Link>
          ))}
          <ButtonLink href="/?view=3d" variant="secondary" size="sm" className="ml-1">
            3D view
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
