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
  ActionLink,
  FolioPlate,
  RedmoonMonogram,
  SectionHeading,
  SocialGlyph,
  TextActionLink,
} from "@/components/ds";

/**
 * The server-rendered home page. This is what crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" get. The 3D scene is a
 * client-only layer mounted over it; the content below stays in the DOM.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-obsidian text-chalk overflow-x-clip">
      <SiteHeader />

      <main id="content" className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-14 md:px-8 md:py-22">
        {/* Centered Editorial Hero */}
        <section aria-labelledby="intro" className="text-center">
          <div className="flex justify-center mb-6">
            <RedmoonMonogram className="h-7 w-auto" />
          </div>

          <h1
            id="intro"
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] text-chalk"
          >
            Redmoon
          </h1>

          <p className="mt-4 text-lg md:text-xl font-medium text-chalk-muted max-w-xl mx-auto">
            {ORG.tagline}
          </p>

          <div className="mt-9 max-w-2xl mx-auto space-y-4 text-left text-base leading-[1.72] text-chalk-muted">
            <p className="text-chalk/95">
              Redmoon is an independent software studio. Legally it is {ORG.legalName}, registered in Tallinn,
              Estonia, and founded by {FOUNDER.name}. It makes {YOMIMARU.name}, a Japanese reading app,{" "}
              {YOMITABI.name}, a travel journal of Japan, and {TANGENCE.name}, a task manager for solo founders.
            </p>
            <p>{ORG.descriptionLong}</p>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <ActionLink href="/products" variant="primary" size="md" trailingArrow>
              Explore products
            </ActionLink>
            <ActionLink href="/about" variant="secondary" size="md" trailingArrow={false}>
              About the studio
            </ActionLink>
          </div>
        </section>

        {/* Centered Products Folio */}
        <section aria-labelledby="products" className="mt-24">
          <SectionHeading id="products" title="Products" />

          <ul className="mt-10 grid grid-cols-1 gap-5">
            {PRODUCTS.map((product) => (
              <li key={product.slug} className="min-w-0">
                <FolioPlate
                  as="article"
                  chamfer="md"
                  surface="umbra"
                  interactive
                  innerClassName="p-5 sm:p-6 md:p-8"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl md:text-2xl font-semibold tracking-[-0.02em] text-chalk">
                      {product.hasPage ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="hover:text-vermilion-ink transition-colors"
                        >
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h3>
                    <StatusBadge status={product.status} />
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-chalk-muted">{product.tagline}</p>
                  <p className="mt-4 max-w-2xl text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
                    {product.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                    <TextActionLink href={product.url} rel="noopener" tone="primary" external>
                      {ctaLabel(product)}
                    </TextActionLink>
                    {product.hasPage && (
                      <TextActionLink href={`/products/${product.slug}`} tone="secondary">
                        About {product.name}
                      </TextActionLink>
                    )}
                  </div>
                </FolioPlate>
              </li>
            ))}
          </ul>
        </section>

        {/* Centered Studio & Contact Ledger */}
        <section aria-labelledby="company" className="mt-24">
          <SectionHeading id="company" title="Studio and contact" />

          <FolioPlate
            chamfer="md"
            surface="umbra"
            className="mt-10"
            innerClassName="p-5 sm:p-6 md:p-8 grid grid-cols-1 gap-10 md:grid-cols-2"
          >
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-chalk">Company</h3>
              <dl className="mt-4 space-y-2.5 text-sm text-chalk-muted">
                <div>
                  <dt className="inline text-chalk-quiet">Legal name: </dt>
                  <dd className="inline text-chalk">{ORG.legalName}</dd>
                </div>
                <div>
                  <dt className="inline text-chalk-quiet">Registry code: </dt>
                  <dd className="inline font-mono tabular-data text-chalk">{ORG.registryCode}</dd>
                </div>
                <div>
                  <dt className="inline text-chalk-quiet">Registered: </dt>
                  <dd className="inline">13 May 2026, Estonia</dd>
                </div>
                <div>
                  <dt className="inline text-chalk-quiet">Address: </dt>
                  <dd className="inline">{formatAddress()}</dd>
                </div>
                <div>
                  <dt className="inline text-chalk-quiet">Founder: </dt>
                  <dd className="inline">
                    <Link href="/about" className="rm-prose-link">
                      {FOUNDER.name}
                    </Link>
                  </dd>
                </div>
              </dl>
              <p className="mt-5 text-sm">
                <TextActionLink href="/about" tone="primary">
                  More about Redmoon
                </TextActionLink>
              </p>
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-chalk">Contact</h3>
              <ul className="mt-4 space-y-3 text-sm text-chalk-muted">
                <li className="flex items-center gap-2.5 min-w-0">
                  <SocialGlyph platform="email" className="w-4 h-4 text-chalk-quiet" />
                  <span className="min-w-0 break-words">
                    General:{" "}
                    <a
                      href={`mailto:${ORG.email}`}
                      className="text-chalk hover:text-vermilion-ink transition-colors"
                    >
                      {ORG.email}
                    </a>
                  </span>
                </li>
                <li className="flex items-center gap-2.5 min-w-0">
                  <SocialGlyph platform="email" className="w-4 h-4 text-chalk-quiet" />
                  <span className="min-w-0 break-words">
                    Support:{" "}
                    <a
                      href={`mailto:${ORG.supportEmail}`}
                      className="text-chalk hover:text-vermilion-ink transition-colors"
                    >
                      {ORG.supportEmail}
                    </a>
                  </span>
                </li>
                <li className="flex items-center gap-2.5 min-w-0">
                  <SocialGlyph platform="x" className="w-4 h-4 text-chalk-quiet" />
                  <a
                    href="https://x.com/redmoonsystems"
                    rel="me noopener"
                    className="text-chalk hover:text-vermilion-ink transition-colors"
                  >
                    @redmoonsystems
                  </a>
                </li>
                <li className="flex items-center gap-2.5 min-w-0">
                  <SocialGlyph platform="linkedin" className="w-4 h-4 text-chalk-quiet" />
                  <a
                    href="https://www.linkedin.com/company/redmoon-systems/"
                    rel="me noopener"
                    className="text-chalk hover:text-vermilion-ink transition-colors"
                  >
                    Redmoon Systems
                  </a>
                </li>
              </ul>
            </div>
          </FolioPlate>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
