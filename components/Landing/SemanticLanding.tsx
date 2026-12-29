import Link from "next/link";
import {
  ORG,
  FOUNDER,
  PRODUCTS,
  YOMIMARU,
  YOMITABI,
  TANGENCE,
  formatAddress,
  ctaLabel,
} from "@/lib/seo/entities";
import SiteHeader from "@/components/Site/SiteHeader";
import SiteFooter from "@/components/Site/SiteFooter";
import StatusBadge from "@/components/Site/StatusBadge";
import {
  RedmoonSyzygyMark,
  ActionLink,
  SectionTitle,
  EclipseSeparator,
  SyzygyPlate,
  SocialGlyph,
} from "@/components/ds";

/**
 * The server-rendered home page. Built around a centered title, centered
 * subtitle, and centered monograph column. Crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" see this surface.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-rm-void text-rm-ink">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-[760px] px-6 py-12 md:px-8 md:py-20">
        {/* Centered Studio Masthead */}
        <section aria-labelledby="intro" className="text-center">
          <RedmoonSyzygyMark className="mx-auto mb-6 h-5 w-auto" />
          <h1
            id="intro"
            className="font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink sm:text-5xl md:text-[3.75rem] md:leading-[1.04]"
          >
            Redmoon
          </h1>
          <p className="mx-auto mt-4 max-w-lg font-editorial text-2xl italic leading-snug text-rm-ink-secondary md:text-[1.75rem]">
            {ORG.tagline}
          </p>

          <p className="mx-auto mt-8 max-w-[600px] text-base leading-[1.75] text-rm-ink-secondary md:text-[17px]">
            Redmoon is an independent software studio. Legally it is {ORG.legalName},
            registered in Tallinn, Estonia, and founded by {FOUNDER.name}. It makes{" "}
            {YOMIMARU.name}, a Japanese reading app, {YOMITABI.name}, a travel journal of
            Japan, and {TANGENCE.name}, a task manager for solo founders.
          </p>
          <p className="mx-auto mt-4 max-w-[600px] text-sm leading-[1.75] text-rm-ink-muted md:text-[15px]">
            {ORG.descriptionLong}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <ActionLink href="/?view=3d" variant="primary" size="md">
              Enter 3D Observatory
            </ActionLink>
            <ActionLink href="/products" variant="secondary" size="md">
              Browse Products
            </ActionLink>
          </div>
        </section>

        <EclipseSeparator />

        {/* Centered Products Monograph Index */}
        <section aria-labelledby="products">
          <SectionTitle
            id="products"
            index="01"
            title="Products"
            subtitle="Software crafted around embedded intelligence, focused utility, and quiet visual clarity."
          />

          <ul className="mt-10 space-y-5">
            {PRODUCTS.map((product) => (
              <li key={product.slug}>
                <SyzygyPlate
                  as="article"
                  accentColor={product.color}
                  interactive
                  eclipseWatermark
                  className="p-6 md:p-8"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-rm-ink">
                      {product.hasPage ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="transition-colors hover:text-rm-vermilion"
                        >
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h3>
                    <StatusBadge status={product.status} />
                  </div>

                  <p className="mt-1.5 font-editorial text-lg italic text-rm-ink-secondary">
                    {product.tagline}
                  </p>
                  <p className="mt-4 text-sm leading-[1.75] text-rm-ink-muted md:text-[15px]">
                    {product.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <ActionLink
                      href={product.url}
                      variant="primary"
                      size="sm"
                      external
                      rel="noopener"
                    >
                      {ctaLabel(product)}
                    </ActionLink>
                    {product.hasPage && (
                      <ActionLink
                        href={`/products/${product.slug}`}
                        variant="link"
                        size="sm"
                      >
                        About {product.name}
                      </ActionLink>
                    )}
                  </div>
                </SyzygyPlate>
              </li>
            ))}
          </ul>
        </section>

        <EclipseSeparator />

        {/* Centered Studio Registry & Direct Contact */}
        <section aria-labelledby="company">
          <SectionTitle
            id="company"
            index="02"
            title="Studio & Contact"
            subtitle="Registered in Estonia, built from Tokyo."
          />

          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-rm-ink-muted">
                Company Ledger
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="text-rm-ink-muted">Legal name:</dt>
                  <dd className="text-rm-ink">{ORG.legalName}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="text-rm-ink-muted">Registry code:</dt>
                  <dd className="font-mono text-xs leading-5 text-rm-ink-secondary">
                    {ORG.registryCode}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="text-rm-ink-muted">Registered:</dt>
                  <dd className="text-rm-ink-secondary">13 May 2026, Estonia</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="text-rm-ink-muted">Address:</dt>
                  <dd className="text-rm-ink-secondary">{formatAddress()}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="text-rm-ink-muted">Founder:</dt>
                  <dd>
                    <Link
                      href="/about"
                      className="text-rm-ink transition-colors hover:text-rm-vermilion"
                    >
                      {FOUNDER.name}
                    </Link>
                  </dd>
                </div>
              </dl>
              <div className="mt-6">
                <ActionLink href="/about" variant="link" size="sm">
                  More about Redmoon
                </ActionLink>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-rm-ink-muted">
                Direct Channels
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href={`mailto:${ORG.email}`}
                    className="group inline-flex items-center gap-2.5 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                  >
                    <SocialGlyph
                      platform="email"
                      className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                    />
                    <span>General: {ORG.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${ORG.supportEmail}`}
                    className="group inline-flex items-center gap-2.5 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                  >
                    <SocialGlyph
                      platform="support"
                      className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                    />
                    <span>Support: {ORG.supportEmail}</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/redmoonsystems"
                    rel="me noopener"
                    className="group inline-flex items-center gap-2.5 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                  >
                    <SocialGlyph
                      platform="x"
                      className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                    />
                    <span>@redmoonsystems</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/company/redmoon-systems/"
                    rel="me noopener"
                    className="group inline-flex items-center gap-2.5 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                  >
                    <SocialGlyph
                      platform="linkedin"
                      className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                    />
                    <span>Redmoon Systems</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
