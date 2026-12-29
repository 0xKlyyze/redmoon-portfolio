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
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-6 md:px-8">
        <Link
          href="/"
          className="inline-flex items-center transition-opacity duration-200 hover:opacity-85"
          aria-label={`${ORG.name} home`}
        >
          <RedmoonWordmark className="h-6 md:h-7 w-auto" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-5 md:gap-7">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-chalk-muted transition-colors duration-200 hover:text-chalk"
            >
              {item.label}
            </Link>
          ))}

          <ActionLink href="/?view=3d" variant="secondary" size="sm" trailingArrow={false}>
            3D experience
          </ActionLink>
        </nav>
      </div>
    </header>
  );
}
