import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { BrandWordmark, SocialIcon } from "@/components/ds";

/** Server-rendered footer aligned to the centered column. Every indexable page links from here. */
export default function SiteFooter({ width = "editorial" }: { width?: "editorial" | "wide" }) {
  const maxWidth = width === "wide" ? "max-w-[58rem]" : "max-w-[44rem]";

  return (
    <footer className="mt-16 border-t border-rm-border-subtle">
      <div className={`mx-auto ${maxWidth} px-6 py-14 md:px-8`}>
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <Link href="/" aria-label={`${ORG.name} home`} className="inline-block">
              <BrandWordmark className="h-5 w-auto" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary">
              {ORG.tagline}.
            </p>
            <address className="mt-4 text-xs not-italic leading-relaxed text-rm-ink-muted">
              {ORG.legalName}
              <br />
              {formatAddress()}
              <br />
              <span className="font-mono tabular-nums">Registry {ORG.registryCode}</span>
            </address>
          </div>

          <nav aria-label="Site" className="text-sm">
            <p className="font-display text-xs font-semibold text-rm-ink">Site</p>
            <ul className="mt-3 space-y-2 text-rm-ink-secondary">
              <li><Link href="/" className="transition-colors hover:text-rm-ink">Home</Link></li>
              <li><Link href="/products" className="transition-colors hover:text-rm-ink">Products</Link></li>
              <li><Link href="/products/yomimaru" className="transition-colors hover:text-rm-ink">Yomimaru</Link></li>
              <li><Link href="/products/yomitabi" className="transition-colors hover:text-rm-ink">Yomitabi</Link></li>
              <li><Link href="/products/tangence" className="transition-colors hover:text-rm-ink">Tangence</Link></li>
              <li><Link href="/about" className="transition-colors hover:text-rm-ink">About and contact</Link></li>
              <li><a href="/?view=3d" className="transition-colors hover:text-rm-ink">3D experience</a></li>
            </ul>

            <p className="mt-7 font-display text-xs font-semibold text-rm-ink">Legal</p>
            <ul className="mt-3 space-y-2 text-rm-ink-secondary">
              {LEGAL_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link href={`/legal/${slug}`} className="transition-colors hover:text-rm-ink">
                    {LEGAL_TITLES[slug]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Contact and profiles" className="text-sm">
            <p className="font-display text-xs font-semibold text-rm-ink">Contact</p>
            <ul className="mt-3 space-y-2.5 text-rm-ink-secondary">
              <li>
                <a href={`mailto:${ORG.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-rm-ink">
                  <SocialIcon platform="email" size={14} className="text-rm-ink-muted" />
                  <span>{ORG.email}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${ORG.supportEmail}`} className="inline-flex items-center gap-2 transition-colors hover:text-rm-ink">
                  <SocialIcon platform="email" size={14} className="text-rm-ink-muted" />
                  <span>{ORG.supportEmail}</span>
                </a>
              </li>
            </ul>

            <p className="mt-7 font-display text-xs font-semibold text-rm-ink">Elsewhere</p>
            <ul className="mt-3 space-y-2.5 text-rm-ink-secondary">
              <li>
                <a href="https://x.com/redmoonsystems" rel="me noopener" className="inline-flex items-center gap-2 transition-colors hover:text-rm-ink">
                  <SocialIcon platform="x" size={14} className="text-rm-ink-muted" />
                  <span>X</span>
                </a>
              </li>
              <li>
                <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className="inline-flex items-center gap-2 transition-colors hover:text-rm-ink">
                  <SocialIcon platform="linkedin" size={14} className="text-rm-ink-muted" />
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className="inline-flex items-center gap-2 transition-colors hover:text-rm-ink">
                  <SocialIcon platform="crunchbase" size={14} className="text-rm-ink-muted" />
                  <span>Crunchbase</span>
                </a>
              </li>
              <li>
                <a href={ORG.sourceRepo} rel="noopener" className="inline-flex items-center gap-2 transition-colors hover:text-rm-ink">
                  <SocialIcon platform="github" size={14} className="text-rm-ink-muted" />
                  <span>GitHub</span>
                </a>
              </li>
            </ul>

            <p className="mt-7 text-xs text-rm-ink-muted">
              Founded by{" "}
              <Link href="/about" className="text-rm-ink-secondary transition-colors hover:text-rm-ink">
                {FOUNDER.name}
              </Link>
              .
            </p>
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-rm-border-subtle pt-6 text-xs text-rm-ink-muted">
          <span className="tabular-nums">
            © {new Date().getFullYear()} {ORG.legalName}
          </span>
          <Link href="/design-system" className="transition-colors hover:text-rm-ink">
            Design system
          </Link>
        </div>
      </div>
    </footer>
  );
}
