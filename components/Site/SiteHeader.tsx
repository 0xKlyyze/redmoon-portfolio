import Link from "next/link";
import { ORG } from "@/lib/seo/entities";
import { ActionLink, RedmoonWordmark } from "@/components/ds";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header shared by every editorial page. */
export default function SiteHeader() {
  return (
    <header className="border-b border-[var(--rm-rule-subtle)]">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-6 md:px-8">
        <Link
          href="/"
          className="inline-flex items-center shrink-0 transition-opacity duration-200 hover:opacity-85"
          aria-label={`${ORG.name} home`}
        >
          <RedmoonWordmark className="h-5 sm:h-6 md:h-7 w-auto max-w-[116px] sm:max-w-none" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-3.5 sm:gap-6 md:gap-7 shrink-0">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] sm:text-sm font-medium text-chalk-muted transition-colors duration-200 hover:text-chalk whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}

          <ActionLink
            href="/?view=3d"
            variant="secondary"
            size="sm"
            trailingArrow={false}
            className="!px-3 sm:!px-4 whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">3D view</span>
            <span className="hidden sm:inline">3D experience</span>
          </ActionLink>
        </nav>
      </div>
    </header>
  );
}
