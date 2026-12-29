import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { RedmoonWordmark, SocialIcon } from "@/components/ds";

/** Server-rendered footer. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/[0.06]">
      <div className="mx-auto grid max-w-[820px] gap-10 px-6 py-14 md:grid-cols-[1.2fr_1fr_1fr] md:px-8">
        <div>
          <Link href="/" aria-label={`${ORG.name} home`} className="inline-flex items-center">
            <RedmoonWordmark className="h-5 w-auto" />
          </Link>
          <p className="mt-3.5 text-[13.5px] leading-relaxed text-ink-secondary">{ORG.tagline}.</p>
          <address className="mt-4 text-[12px] not-italic leading-relaxed text-ink-tertiary">
            {ORG.legalName}
            <br />
            {formatAddress()}
            <br />
            <span className="font-mono">Registry code {ORG.registryCode}</span>
          </address>
        </div>

        <nav aria-label="Site" className="text-[13px]">
          <p className="mb-3 text-[12px] font-medium text-ink-tertiary">Site</p>
          <ul className="space-y-2">
            <li>
              <Link href="/" className="text-ink-secondary transition-colors hover:text-ink-primary">
                Home
              </Link>
            </li>
            <li>
              <Link href="/products" className="text-ink-secondary transition-colors hover:text-ink-primary">
                Products
              </Link>
            </li>
            <li>
              <Link href="/products/yomimaru" className="text-ink-secondary transition-colors hover:text-ink-primary">
                Yomimaru
              </Link>
            </li>
            <li>
              <Link href="/products/yomitabi" className="text-ink-secondary transition-colors hover:text-ink-primary">
                Yomitabi
              </Link>
            </li>
            <li>
              <Link href="/products/tangence" className="text-ink-secondary transition-colors hover:text-ink-primary">
                Tangence
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-ink-secondary transition-colors hover:text-ink-primary">
                About and contact
              </Link>
            </li>
            <li>
              <a href="/?view=3d" className="text-ink-secondary transition-colors hover:text-ink-primary">
                3D experience
              </a>
            </li>
          </ul>

          <p className="mb-3 mt-7 text-[12px] font-medium text-ink-tertiary">Legal</p>
          <ul className="space-y-2">
            {LEGAL_SLUGS.map((slug) => (
              <li key={slug}>
                <Link href={`/legal/${slug}`} className="text-ink-secondary transition-colors hover:text-ink-primary">
                  {LEGAL_TITLES[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Contact and profiles" className="text-[13px]">
          <p className="mb-3 text-[12px] font-medium text-ink-tertiary">Contact</p>
          <ul className="space-y-2.5">
            <li>
              <a
                href={`mailto:${ORG.email}`}
                className="inline-flex items-center gap-2 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                <span>{ORG.email}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${ORG.supportEmail}`}
                className="inline-flex items-center gap-2 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                <span>{ORG.supportEmail}</span>
              </a>
            </li>
          </ul>

          <p className="mb-3 mt-7 text-[12px] font-medium text-ink-tertiary">Elsewhere</p>
          <ul className="space-y-2.5">
            <li>
              <a
                href="https://x.com/redmoonsystems"
                rel="me noopener"
                className="inline-flex items-center gap-2 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <SocialIcon kind="x" size={14} className="text-ink-tertiary" />
                <span>X (Twitter)</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/company/redmoon-systems/"
                rel="me noopener"
                className="inline-flex items-center gap-2 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <SocialIcon kind="linkedin" size={14} className="text-ink-tertiary" />
                <span>LinkedIn</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.crunchbase.com/organization/redmoon"
                rel="noopener"
                className="inline-flex items-center gap-2 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <SocialIcon kind="crunchbase" size={14} className="text-ink-tertiary" />
                <span>Crunchbase</span>
              </a>
            </li>
            <li>
              <a
                href={ORG.sourceRepo}
                rel="noopener"
                className="inline-flex items-center gap-2 text-ink-secondary transition-colors hover:text-ink-primary"
              >
                <SocialIcon kind="github" size={14} className="text-ink-tertiary" />
                <span>This site on GitHub</span>
              </a>
            </li>
          </ul>

          <p className="mt-7 text-[12px] text-ink-tertiary">
            Founded by{" "}
            <Link href="/about" className="text-ink-secondary transition-colors hover:text-ink-primary">
              {FOUNDER.name}
            </Link>
            .
          </p>
        </nav>
      </div>

      <div className="border-t border-white/[0.05] py-5 text-center font-mono text-[11px] text-ink-faint">
        © {new Date().getFullYear()} {ORG.legalName}
      </div>
    </footer>
  );
}
