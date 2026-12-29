import Link from "next/link";
import { ORG } from "@/lib/seo/entities";
import { RedmoonWordmark, ActionLink } from "@/components/ds";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header used by every editorial/text page. */
export default function SiteHeader() {
  return (
    <header className="w-full">
      <div className="mx-auto flex max-w-[780px] items-center justify-between gap-4 px-6 py-6 md:px-8 md:py-8">
        <Link
          href="/"
          className="flex items-center transition-opacity duration-200 hover:opacity-85"
          aria-label={`${ORG.name} home`}
        >
          <RedmoonWordmark className="h-6 w-auto md:h-[26px]" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-5 md:gap-7">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-display text-sm font-medium text-rm-ink-secondary transition-colors duration-200 hover:text-rm-ink"
            >
              {item.label}
            </Link>
          ))}
          <ActionLink href="/?view=3d" variant="primary" size="sm">
            3D Observatory
          </ActionLink>
        </nav>
      </div>
    </header>
  );
}
