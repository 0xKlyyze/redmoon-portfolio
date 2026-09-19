import Link from "next/link";
import { ORG, FOUNDER, PRODUCTS, YOMIMARU, YOMITABI, TANGENCE, formatAddress, ctaLabel } from "@/lib/seo/entities";
import SiteHeader from "@/components/Site/SiteHeader";
import SiteFooter from "@/components/Site/SiteFooter";
import StatusBadge from "@/components/Site/StatusBadge";

/**
 * The server-rendered home page. This is what crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" get. The 3D scene is a
 * client-only layer mounted over it; the content below stays in the DOM.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-deep-void text-hud-silver">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-4xl px-6 py-12 md:px-8 md:py-16">
        <section aria-labelledby="intro">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-redmoon-crimson">{ORG.tagline}</p>
          <h1 id="intro" className="mt-3 font-orbitron text-4xl font-bold tracking-[0.15em] text-white md:text-5xl">
            REDMOON
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-hud-silver/90 md:text-lg">
            Redmoon is an independent software studio. Legally it is {ORG.legalName}, registered in Tallinn,
            Estonia, and founded by {FOUNDER.name}. It makes {YOMIMARU.name}, a Japanese reading app,{" "}
            {YOMITABI.name}, a travel journal of Japan, and {TANGENCE.name}, a task manager for solo founders.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">{ORG.descriptionLong}</p>
        </section>

        <section aria-labelledby="products" className="mt-14">
          <h2 id="products" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">
            PRODUCTS
          </h2>
          <ul className="mt-6 grid gap-5">
            {PRODUCTS.map((product) => (
              <li key={product.slug}>
                <article className="glass-panel rounded-lg border-l-4 border-l-white/20 p-6 transition-colors hover:border-l-redmoon-crimson md:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-orbitron text-xl font-bold text-white">
                      {product.hasPage ? (
                        <Link href={`/products/${product.slug}`} className="hover:text-redmoon-crimson">
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h3>
                    <StatusBadge status={product.status} />
                  </div>
                  <p className="mt-1 font-orbitron text-sm text-hud-silver/70">{product.tagline}</p>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey">{product.description}</p>
                  <p className="mt-4 flex flex-wrap gap-4 font-mono text-xs uppercase tracking-wider">
                    <a href={product.url} rel="noopener" className="text-redmoon-crimson hover:text-white">
                      {ctaLabel(product)}
                    </a>
                    {product.hasPage && (
                      <Link href={`/products/${product.slug}`} className="text-hud-silver/70 hover:text-white">
                        About {product.name}
                      </Link>
                    )}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="company" className="mt-14 grid gap-8 md:grid-cols-2">
          <div>
            <h2 id="company" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">
              COMPANY
            </h2>
            <dl className="mt-4 space-y-2 text-sm text-orbital-grey">
              <div><dt className="inline text-hud-silver/60">Legal name: </dt><dd className="inline">{ORG.legalName}</dd></div>
              <div><dt className="inline text-hud-silver/60">Registry code: </dt><dd className="inline">{ORG.registryCode}</dd></div>
              <div><dt className="inline text-hud-silver/60">Registered: </dt><dd className="inline">13 May 2026, Estonia</dd></div>
              <div><dt className="inline text-hud-silver/60">Address: </dt><dd className="inline">{formatAddress()}</dd></div>
              <div><dt className="inline text-hud-silver/60">Founder: </dt><dd className="inline"><Link href="/about" className="text-hud-silver hover:text-white">{FOUNDER.name}</Link></dd></div>
            </dl>
            <p className="mt-4 text-sm">
              <Link href="/about" className="font-mono text-xs uppercase tracking-wider text-redmoon-crimson hover:text-white">
                More about Redmoon
              </Link>
            </p>
          </div>
          <div>
            <h2 className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">CONTACT</h2>
            <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
              <li>General: <a href={`mailto:${ORG.email}`} className="text-hud-silver hover:text-white">{ORG.email}</a></li>
              <li>Support: <a href={`mailto:${ORG.supportEmail}`} className="text-hud-silver hover:text-white">{ORG.supportEmail}</a></li>
              <li>X: <a href="https://x.com/redmoonsystems" rel="me noopener" className="text-hud-silver hover:text-white">@redmoonsystems</a></li>
              <li>LinkedIn: <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className="text-hud-silver hover:text-white">Redmoon Systems</a></li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
