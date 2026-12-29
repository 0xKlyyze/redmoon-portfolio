import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { BrandWordmark, SocialIcon } from "@/components/ds";

/** Server-rendered footer. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/[0.08] bg-void">
      <div className="mx-auto grid max-w-3xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <BrandWordmark showTrademark={false} className="h-5 w-auto" />
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            {ORG.tagline}.
          </p>
          <address className="mt-5 text-xs not-italic leading-relaxed text-ink-muted">
            {ORG.legalName}
            <br />
            {formatAddress()}
            <br />
            Registry code {ORG.registryCode}
          </address>
        </div>

        <nav aria-label="Site" className="text-sm">
          <p className="mb-3 font-display text-xs font-semibold text-white">Site</p>
          <ul className="space-y-2 text-ink-secondary">
            <li><Link href="/" className="transition-colors hover:text-white">Home</Link></li>
            <li><Link href="/products" className="transition-colors hover:text-white">Products</Link></li>
            <li><Link href="/products/yomimaru" className="transition-colors hover:text-white">Yomimaru</Link></li>
            <li><Link href="/products/yomitabi" className="transition-colors hover:text-white">Yomitabi</Link></li>
            <li><Link href="/products/tangence" className="transition-colors hover:text-white">Tangence</Link></li>
            <li><Link href="/about" className="transition-colors hover:text-white">About and contact</Link></li>
            <li><a href="/?view=3d" className="transition-colors hover:text-white">3D experience</a></li>
            <li><Link href="/design-system" className="transition-colors hover:text-white">Design system</Link></li>
          </ul>

          <p className="mb-3 mt-7 font-display text-xs font-semibold text-white">Legal</p>
          <ul className="space-y-2 text-ink-secondary">
            {LEGAL_SLUGS.map((slug) => (
              <li key={slug}>
                <Link href={`/legal/${slug}`} className="transition-colors hover:text-white">
                  {LEGAL_TITLES[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Contact and profiles" className="text-sm">
          <p className="mb-3 font-display text-xs font-semibold text-white">Contact</p>
          <ul className="space-y-2.5 text-ink-secondary">
            <li>
              <a href={`mailto:${ORG.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <SocialIcon kind="email" className="w-3.5 h-3.5 text-ink-muted" />
                <span>{ORG.email}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${ORG.supportEmail}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <SocialIcon kind="email" className="w-3.5 h-3.5 text-ink-muted" />
                <span>{ORG.supportEmail}</span>
              </a>
            </li>
          </ul>

          <p className="mb-3 mt-7 font-display text-xs font-semibold text-white">Elsewhere</p>
          <ul className="space-y-2.5 text-ink-secondary">
            <li>
              <a href="https://x.com/redmoonsystems" rel="me noopener" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <SocialIcon kind="x" className="w-3.5 h-3.5 text-ink-muted" />
                <span>X (Twitter)</span>
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <SocialIcon kind="linkedin" className="w-3.5 h-3.5 text-ink-muted" />
                <span>LinkedIn</span>
              </a>
            </li>
            <li>
              <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <SocialIcon kind="crunchbase" className="w-3.5 h-3.5 text-ink-muted" />
                <span>Crunchbase</span>
              </a>
            </li>
            <li>
              <a href={ORG.sourceRepo} rel="noopener" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                <SocialIcon kind="github" className="w-3.5 h-3.5 text-ink-muted" />
                <span>This site on GitHub</span>
              </a>
            </li>
          </ul>

          <p className="mt-7 text-xs text-ink-muted">
            Founded by{" "}
            <Link href="/about" className="text-ink-secondary transition-colors hover:text-white">
              {FOUNDER.name}
            </Link>
            .
          </p>
        </nav>
      </div>

      <div className="border-t border-white/[0.06] py-5 text-center font-mono text-[11px] tracking-[0.12em] text-ink-muted">
        © {new Date().getFullYear()} {ORG.legalName}
      </div>
    </footer>
  );
}
