import Link from "next/link";
import { ORG } from "@/lib/seo/entities";
import { BrandWordmark } from "@/components/ds/BrandMark";
import { Button, InlineLink } from "@/components/ds/Button";

const NAV = [
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
];

/** Server-rendered site header used by every text page. */
export default function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-5 md:px-8">
        <Link
          href="/"
          className="rm-focus inline-flex items-center opacity-95 hover:opacity-100 transition-opacity duration-160 ease-optical"
          aria-label={`${ORG.name} home`}
        >
          <BrandWordmark className="h-10 sm:h-11" priority />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-5 text-[13.5px] font-medium md:gap-7">
          {NAV.map((item) => (
            <InlineLink key={item.href} href={item.href}>
              {item.label}
            </InlineLink>
          ))}
          <Button href="/?view=3d" variant="primary" size="sm" arrow="right">
            3D view
          </Button>
        </nav>
      </div>
    </header>
  );
}
