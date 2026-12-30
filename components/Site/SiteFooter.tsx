import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { EclipseRule, RedmoonWordmark, SocialGlyph } from "@/components/ds";

/** Server-rendered centered 3-column footer colophon. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mt-12 pb-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 md:px-8">
        <EclipseRule className="mb-14 mt-4" />

        {/* Centered Brand Colophon */}
        <div className="flex flex-col items-center text-center">
          <Link href="/" aria-label={`${ORG.name} home`} className="inline-flex">
            <RedmoonWordmark className="h-6 w-auto" />
          </Link>
          <p className="mt-3 text-base font-medium text-chalk-muted">
            {ORG.tagline}.
          </p>
          <address className="mt-3 font-mono text-[11px] tabular-data not-italic leading-relaxed text-chalk-quiet break-words max-w-full">
            {ORG.legalName} · {formatAddress()} · Registry {ORG.registryCode}
          </address>
        </div>

        {/* Balanced Centered 3-Column Directory */}
        <div className="mt-14 grid grid-cols-1 gap-10 text-sm sm:grid-cols-3">
          <nav aria-label="Site" className="min-w-0">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-quiet">
              Directory
            </p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/" className="text-chalk-muted transition-colors hover:text-chalk">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-chalk-muted transition-colors hover:text-chalk">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/products/yomimaru" className="text-chalk-muted transition-colors hover:text-chalk">
                  Yomimaru
                </Link>
              </li>
              <li>
                <Link href="/products/yomitabi" className="text-chalk-muted transition-colors hover:text-chalk">
                  Yomitabi
                </Link>
              </li>
              <li>
                <Link href="/products/tangence" className="text-chalk-muted transition-colors hover:text-chalk">
                  Tangence
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-chalk-muted transition-colors hover:text-chalk">
                  About &amp; contact
                </Link>
              </li>
              <li>
                <Link href="/design-system" className="text-chalk-muted transition-colors hover:text-chalk">
                  Design system
                </Link>
              </li>
              <li>
                <a href="/?view=3d" className="text-chalk-muted transition-colors hover:text-chalk">
                  3D experience
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Legal" className="min-w-0">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-quiet">
              Legal
            </p>
            <ul className="space-y-2.5">
              {LEGAL_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/legal/${slug}`}
                    className="text-chalk-muted transition-colors hover:text-chalk"
                  >
                    {LEGAL_TITLES[slug]}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-xs leading-relaxed text-chalk-quiet">
              Founded by{" "}
              <Link href="/about" className="text-chalk-muted transition-colors hover:text-chalk">
                {FOUNDER.name}
              </Link>
              .
            </p>
          </nav>

          <nav aria-label="Contact and profiles" className="min-w-0">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-chalk-quiet">
              Contact &amp; Elsewhere
            </p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href={`mailto:${ORG.email}`}
                  className="inline-flex items-center gap-2 text-chalk-muted transition-colors hover:text-chalk"
                >
                  <SocialGlyph platform="email" className="h-3.5 w-3.5 text-chalk-quiet" />
                  <span>{ORG.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${ORG.supportEmail}`}
                  className="inline-flex items-center gap-2 text-chalk-muted transition-colors hover:text-chalk"
                >
                  <SocialGlyph platform="email" className="h-3.5 w-3.5 text-chalk-quiet" />
                  <span>{ORG.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/redmoonsystems"
                  rel="me noopener"
                  className="inline-flex items-center gap-2 text-chalk-muted transition-colors hover:text-chalk"
                >
                  <SocialGlyph platform="x" className="h-3.5 w-3.5 text-chalk-quiet" />
                  <span>X (Twitter)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/redmoon-systems/"
                  rel="me noopener"
                  className="inline-flex items-center gap-2 text-chalk-muted transition-colors hover:text-chalk"
                >
                  <SocialGlyph platform="linkedin" className="h-3.5 w-3.5 text-chalk-quiet" />
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.crunchbase.com/organization/redmoon"
                  rel="noopener"
                  className="inline-flex items-center gap-2 text-chalk-muted transition-colors hover:text-chalk"
                >
                  <SocialGlyph platform="crunchbase" className="h-3.5 w-3.5 text-chalk-quiet" />
                  <span>Crunchbase</span>
                </a>
              </li>
              <li>
                <a
                  href={ORG.sourceRepo}
                  rel="noopener"
                  className="inline-flex items-center gap-2 text-chalk-muted transition-colors hover:text-chalk"
                >
                  <SocialGlyph platform="github" className="h-3.5 w-3.5 text-chalk-quiet" />
                  <span>This site on GitHub</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <p className="mt-14 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-chalk-quiet/80">
          © {new Date().getFullYear()} {ORG.legalName}
        </p>
      </div>
    </footer>
  );
}
