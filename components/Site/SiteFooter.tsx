import Link from "next/link";
import { ORG, FOUNDER, formatAddress } from "@/lib/seo/entities";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";

/** Server-rendered footer. Every indexable page links from here. */
export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/10">
      <div className="mx-auto grid max-w-4xl gap-10 px-6 py-12 md:grid-cols-3 md:px-8">
        <div>
          <p className="font-orbitron text-sm font-bold tracking-[0.2em] text-white">REDMOON</p>
          <p className="mt-3 text-sm leading-relaxed text-orbital-grey">{ORG.tagline}.</p>
          <address className="mt-4 text-xs not-italic leading-relaxed text-orbital-grey/80">
            {ORG.legalName}
            <br />
            {formatAddress()}
            <br />
            Registry code {ORG.registryCode}
          </address>
        </div>

        <nav aria-label="Site" className="text-sm">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-orbital-grey/60">Site</p>
          <ul className="space-y-2">
            <li><Link href="/" className="text-hud-silver/80 hover:text-white">Home</Link></li>
            <li><Link href="/products" className="text-hud-silver/80 hover:text-white">Products</Link></li>
            <li><Link href="/products/yomimaru" className="text-hud-silver/80 hover:text-white">Yomimaru</Link></li>
            <li><Link href="/products/yomitabi" className="text-hud-silver/80 hover:text-white">Yomitabi</Link></li>
            <li><Link href="/products/tangence" className="text-hud-silver/80 hover:text-white">Tangence</Link></li>
            <li><Link href="/about" className="text-hud-silver/80 hover:text-white">About and contact</Link></li>
            <li><a href="/?view=3d" className="text-hud-silver/80 hover:text-white">3D experience</a></li>
          </ul>
          <p className="mb-3 mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-orbital-grey/60">Legal</p>
          <ul className="space-y-2">
            {LEGAL_SLUGS.map((slug) => (
              <li key={slug}>
                <Link href={`/legal/${slug}`} className="text-hud-silver/80 hover:text-white">
                  {LEGAL_TITLES[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Contact and profiles" className="text-sm">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-orbital-grey/60">Contact</p>
          <ul className="space-y-2">
            <li><a href={`mailto:${ORG.email}`} className="text-hud-silver/80 hover:text-white">{ORG.email}</a></li>
            <li><a href={`mailto:${ORG.supportEmail}`} className="text-hud-silver/80 hover:text-white">{ORG.supportEmail}</a></li>
          </ul>
          <p className="mb-3 mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-orbital-grey/60">Redmoon elsewhere</p>
          <ul className="space-y-2">
            <li><a href="https://x.com/redmoonsystems" rel="me noopener" className="text-hud-silver/80 hover:text-white">X (Twitter)</a></li>
            <li><a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className="text-hud-silver/80 hover:text-white">LinkedIn</a></li>
            <li><a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className="text-hud-silver/80 hover:text-white">Crunchbase</a></li>
            <li><a href={ORG.sourceRepo} rel="noopener" className="text-hud-silver/80 hover:text-white">This site on GitHub</a></li>
          </ul>
          <p className="mt-6 text-xs text-orbital-grey/70">
            Founded by <Link href="/about" className="text-hud-silver/80 hover:text-white">{FOUNDER.name}</Link>.
          </p>
        </nav>
      </div>
      <div className="border-t border-white/5 py-4 text-center font-mono text-[10px] tracking-wider text-orbital-grey/50">
        © {new Date().getFullYear()} {ORG.legalName}
      </div>
    </footer>
  );
}
