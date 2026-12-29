import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { BrandWordmark } from "@/components/ds/BrandMark";

const footerLinkClass =
  "text-ink-secondary hover:text-ink transition-colors duration-160 ease-optical";

/** Server-rendered footer. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto grid max-w-4xl gap-10 px-6 py-14 md:grid-cols-3 md:px-8">
        <div>
          <BrandWordmark className="h-8" />
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">{ORG.tagline}.</p>
          <address className="mt-4 text-xs not-italic leading-relaxed text-ink-muted">
            {ORG.legalName}
            <br />
            {formatAddress()}
            <br />
            Registry code {ORG.registryCode}
          </address>
        </div>

        <nav aria-label="Site" className="text-sm">
          <p className="mb-3 font-display text-xs font-medium text-ink-muted">Site</p>
          <ul className="space-y-2">
            <li><Link href="/" className={footerLinkClass}>Home</Link></li>
            <li><Link href="/products" className={footerLinkClass}>Products</Link></li>
            <li><Link href="/products/yomimaru" className={footerLinkClass}>Yomimaru</Link></li>
            <li><Link href="/products/yomitabi" className={footerLinkClass}>Yomitabi</Link></li>
            <li><Link href="/products/tangence" className={footerLinkClass}>Tangence</Link></li>
            <li><Link href="/about" className={footerLinkClass}>About and contact</Link></li>
            <li><a href="/?view=3d" className={footerLinkClass}>3D experience</a></li>
          </ul>

          <p className="mb-3 mt-8 font-display text-xs font-medium text-ink-muted">Legal</p>
          <ul className="space-y-2">
            {LEGAL_SLUGS.map((slug) => (
              <li key={slug}>
                <Link href={`/legal/${slug}`} className={footerLinkClass}>
                  {LEGAL_TITLES[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Contact and profiles" className="text-sm">
          <p className="mb-3 font-display text-xs font-medium text-ink-muted">Contact</p>
          <ul className="space-y-2">
            <li><a href={`mailto:${ORG.email}`} className={footerLinkClass}>{ORG.email}</a></li>
            <li><a href={`mailto:${ORG.supportEmail}`} className={footerLinkClass}>{ORG.supportEmail}</a></li>
          </ul>

          <p className="mb-3 mt-8 font-display text-xs font-medium text-ink-muted">Elsewhere</p>
          <ul className="space-y-2">
            <li><a href="https://x.com/redmoonsystems" rel="me noopener" className={footerLinkClass}>X (Twitter)</a></li>
            <li><a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className={footerLinkClass}>LinkedIn</a></li>
            <li><a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className={footerLinkClass}>Crunchbase</a></li>
            <li><a href={ORG.sourceRepo} rel="noopener" className={footerLinkClass}>This site on GitHub</a></li>
          </ul>

          <p className="mt-8 text-xs text-ink-muted">
            Founded by <Link href="/about" className={footerLinkClass}>{FOUNDER.name}</Link>.
          </p>
        </nav>
      </div>

      <div className="mx-auto max-w-4xl px-6 pb-8 md:px-8 font-mono text-[11px] text-ink-muted">
        © {new Date().getFullYear()} {ORG.legalName}
      </div>
    </footer>
  );
}
