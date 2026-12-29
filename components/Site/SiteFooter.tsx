import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { RedmoonWordmark, EclipseSeparator, SocialGlyph } from "@/components/ds";

/** Server-rendered footer. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mt-12 pb-14">
      <div className="mx-auto max-w-[760px] px-6 md:px-8">
        <EclipseSeparator className="mb-14 mt-4" />

        {/* Centered Brand Colophon */}
        <div className="flex flex-col items-center text-center">
          <RedmoonWordmark className="h-6 w-auto" />
          <p className="mt-3 font-editorial text-lg italic text-rm-ink-secondary">
            {ORG.tagline}.
          </p>
          <address className="mt-3 font-mono text-[11px] not-italic leading-relaxed text-rm-ink-muted">
            {ORG.legalName} · {formatAddress()} · Registry {ORG.registryCode}
          </address>
        </div>

        {/* Balanced Centered 3-Column Directory */}
        <div className="mt-14 grid gap-10 text-sm sm:grid-cols-3">
          <nav aria-label="Site">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
              Directory
            </p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/products/yomimaru" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  Yomimaru
                </Link>
              </li>
              <li>
                <Link href="/products/yomitabi" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  Yomitabi
                </Link>
              </li>
              <li>
                <Link href="/products/tangence" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  Tangence
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  About &amp; contact
                </Link>
              </li>
              <li>
                <a href="/?view=3d" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                  3D experience
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
              Legal
            </p>
            <ul className="space-y-2.5">
              {LEGAL_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link
                    href={`/legal/${slug}`}
                    className="text-rm-ink-secondary transition-colors hover:text-rm-ink"
                  >
                    {LEGAL_TITLES[slug]}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-xs leading-relaxed text-rm-ink-muted">
              Founded by{" "}
              <Link href="/about" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                {FOUNDER.name}
              </Link>
              .
            </p>
          </nav>

          <nav aria-label="Contact and profiles">
            <p className="mb-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
              Contact &amp; Elsewhere
            </p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href={`mailto:${ORG.email}`}
                  className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph platform="email" className="h-3.5 w-3.5 text-rm-ink-muted" />
                  <span>{ORG.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${ORG.supportEmail}`}
                  className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph platform="support" className="h-3.5 w-3.5 text-rm-ink-muted" />
                  <span>{ORG.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/redmoonsystems"
                  rel="me noopener"
                  className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph platform="x" className="h-3.5 w-3.5 text-rm-ink-muted" />
                  <span>X (Twitter)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/redmoon-systems/"
                  rel="me noopener"
                  className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph platform="linkedin" className="h-3.5 w-3.5 text-rm-ink-muted" />
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.crunchbase.com/organization/redmoon"
                  rel="noopener"
                  className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph platform="crunchbase" className="h-3.5 w-3.5 text-rm-ink-muted" />
                  <span>Crunchbase</span>
                </a>
              </li>
              <li>
                <a
                  href={ORG.sourceRepo}
                  rel="noopener"
                  className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph platform="github" className="h-3.5 w-3.5 text-rm-ink-muted" />
                  <span>This site on GitHub</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <p className="mt-14 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-faint">
          © {new Date().getFullYear()} {ORG.legalName}
        </p>
      </div>
    </footer>
  );
}
