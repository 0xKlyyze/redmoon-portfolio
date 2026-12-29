import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { EclipseRule, RedmoonWordmark, SocialGlyph } from "@/components/ds";

/** Server-rendered footer colophon. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mx-auto max-w-3xl px-6 pb-14 pt-6 md:px-8">
      <EclipseRule className="mt-8 mb-14" />

      <div className="grid gap-10 md:grid-cols-3">
        <div>
          <Link href="/" aria-label={`${ORG.name} home`} className="inline-flex">
            <RedmoonWordmark className="h-5 w-auto" showTrademark={false} />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-chalk-muted">{ORG.tagline}.</p>
          <address className="mt-4 text-xs not-italic leading-relaxed text-chalk-quiet">
            {ORG.legalName}
            <br />
            {formatAddress()}
            <br />
            <span className="font-mono tabular-data">Registry code {ORG.registryCode}</span>
          </address>
        </div>

        <nav aria-label="Site" className="text-sm">
          <p className="font-display text-xs font-semibold text-chalk mb-3">Site</p>
          <ul className="space-y-2 text-chalk-muted">
            <li><Link href="/" className="hover:text-chalk transition-colors">Home</Link></li>
            <li><Link href="/products" className="hover:text-chalk transition-colors">Products</Link></li>
            <li><Link href="/products/yomimaru" className="hover:text-chalk transition-colors">Yomimaru</Link></li>
            <li><Link href="/products/yomitabi" className="hover:text-chalk transition-colors">Yomitabi</Link></li>
            <li><Link href="/products/tangence" className="hover:text-chalk transition-colors">Tangence</Link></li>
            <li><Link href="/about" className="hover:text-chalk transition-colors">About and contact</Link></li>
            <li><Link href="/design-system" className="hover:text-chalk transition-colors">Design system</Link></li>
            <li><a href="/?view=3d" className="hover:text-chalk transition-colors">3D experience</a></li>
          </ul>

          <p className="font-display text-xs font-semibold text-chalk mt-7 mb-3">Legal</p>
          <ul className="space-y-2 text-chalk-muted">
            {LEGAL_SLUGS.map((slug) => (
              <li key={slug}>
                <Link href={`/legal/${slug}`} className="hover:text-chalk transition-colors">
                  {LEGAL_TITLES[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Contact and profiles" className="text-sm">
          <p className="font-display text-xs font-semibold text-chalk mb-3">Contact</p>
          <ul className="space-y-2.5 text-chalk-muted">
            <li>
              <a
                href={`mailto:${ORG.email}`}
                className="inline-flex items-center gap-2 hover:text-chalk transition-colors"
              >
                <SocialGlyph platform="email" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>{ORG.email}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${ORG.supportEmail}`}
                className="inline-flex items-center gap-2 hover:text-chalk transition-colors"
              >
                <SocialGlyph platform="email" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>{ORG.supportEmail}</span>
              </a>
            </li>
          </ul>

          <p className="font-display text-xs font-semibold text-chalk mt-7 mb-3">Redmoon elsewhere</p>
          <ul className="space-y-2.5 text-chalk-muted">
            <li>
              <a
                href="https://x.com/redmoonsystems"
                rel="me noopener"
                className="inline-flex items-center gap-2 hover:text-chalk transition-colors"
              >
                <SocialGlyph platform="x" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>X (Twitter)</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/company/redmoon-systems/"
                rel="me noopener"
                className="inline-flex items-center gap-2 hover:text-chalk transition-colors"
              >
                <SocialGlyph platform="linkedin" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>LinkedIn</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.crunchbase.com/organization/redmoon"
                rel="noopener"
                className="inline-flex items-center gap-2 hover:text-chalk transition-colors"
              >
                <SocialGlyph platform="crunchbase" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>Crunchbase</span>
              </a>
            </li>
            <li>
              <a
                href={ORG.sourceRepo}
                rel="noopener"
                className="inline-flex items-center gap-2 hover:text-chalk transition-colors"
              >
                <SocialGlyph platform="github" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>This site on GitHub</span>
              </a>
            </li>
          </ul>

          <p className="mt-7 text-xs text-chalk-quiet">
            Founded by{" "}
            <Link href="/about" className="text-chalk-muted hover:text-chalk transition-colors">
              {FOUNDER.name}
            </Link>
            .
          </p>
        </nav>
      </div>

      <div className="mt-12 pt-6 border-t border-[var(--rm-rule-subtle)] text-center font-mono text-xs tabular-data text-chalk-quiet">
        © {new Date().getFullYear()} {ORG.legalName}
      </div>
    </footer>
  );
}
