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
  CornerCard,
  PageHeader,
  Rule,
  SectionHeading,
  SocialIcon,
  TwinCrescentMark,
} from "@/components/ds";

/**
 * The server-rendered home page. This is what crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" get. The 3D scene is a
 * client-only layer mounted over it; the content below stays in the DOM.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-void text-ink-primary">
      <SiteHeader />
      <main id="content" className="mx-auto max-w-[740px] px-6 py-14 md:py-20">
        <section aria-labelledby="intro">
          <div className="mb-5 flex justify-center">
            <TwinCrescentMark className="h-5 w-auto" />
          </div>

          <PageHeader
            title="Redmoon"
            titleId="intro"
            subtitle={ORG.tagline}
            actions={
              <>
                <ActionLink href="/products" variant="primary" size="md">
                  Explore products
                </ActionLink>
                <ActionLink href="/?view=3d" variant="secondary" size="md">
                  Open 3D studio
                </ActionLink>
              </>
            }
          />

          <div className="mt-12 space-y-4 text-base leading-relaxed text-ink-secondary">
            <p className="text-ink-primary/90">
              Redmoon is an independent software studio. Legally it is {ORG.legalName}, registered
              in Tallinn, Estonia, and founded by {FOUNDER.name}. It makes {YOMIMARU.name}, a
              Japanese reading app, {YOMITABI.name}, a travel journal of Japan, and{" "}
              {TANGENCE.name}, a task manager for solo founders.
            </p>
            <p>{ORG.descriptionLong}</p>
          </div>
        </section>

        <Rule className="my-16" />

        <section aria-labelledby="products">
          <SectionHeading
            id="products"
            title="Products"
            description="Focused software where intelligence lives inside the workflow."
            centered
          />

          <ul className="mt-10 space-y-5">
            {PRODUCTS.map((product) => (
              <li key={product.slug}>
                <CornerCard as="article" interactive className="p-6 md:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-white">
                      {product.hasPage ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="transition-colors hover:text-crimson"
                        >
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h3>
                    <StatusBadge status={product.status} />
                  </div>

                  <p className="mt-1.5 font-display text-sm text-ink-primary/80">
                    {product.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {product.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ActionLink href={product.url} variant="primary" size="sm" external rel="noopener">
                      {ctaLabel(product)}
                    </ActionLink>
                    {product.hasPage && (
                      <ActionLink href={`/products/${product.slug}`} variant="secondary" size="sm">
                        About {product.name}
                      </ActionLink>
                    )}
                  </div>
                </CornerCard>
              </li>
            ))}
          </ul>
        </section>

        <Rule className="my-16" />

        <section aria-labelledby="company" className="grid gap-12 md:grid-cols-2">
          <div>
            <SectionHeading id="company" title="Company" />
            <dl className="mt-5 space-y-2.5 text-sm text-ink-secondary">
              <div>
                <dt className="inline text-ink-muted">Legal name: </dt>
                <dd className="inline text-ink-primary">{ORG.legalName}</dd>
              </div>
              <div>
                <dt className="inline text-ink-muted">Registry code: </dt>
                <dd className="inline font-mono text-ink-primary">{ORG.registryCode}</dd>
              </div>
              <div>
                <dt className="inline text-ink-muted">Registered: </dt>
                <dd className="inline text-ink-primary">13 May 2026, Estonia</dd>
              </div>
              <div>
                <dt className="inline text-ink-muted">Address: </dt>
                <dd className="inline">{formatAddress()}</dd>
              </div>
              <div>
                <dt className="inline text-ink-muted">Founder: </dt>
                <dd className="inline">
                  <Link href="/about" className="text-ink-primary underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-crimson">
                    {FOUNDER.name}
                  </Link>
                </dd>
              </div>
            </dl>
            <div className="mt-6">
              <ActionLink href="/about" variant="secondary" size="sm">
                More about Redmoon
              </ActionLink>
            </div>
          </div>

          <div>
            <SectionHeading title="Contact" />
            <ul className="mt-5 space-y-3 text-sm text-ink-secondary">
              <li>
                <a
                  href={`mailto:${ORG.email}`}
                  className="inline-flex items-center gap-2.5 text-ink-primary transition-colors hover:text-crimson"
                >
                  <SocialIcon kind="email" className="w-4 h-4 text-ink-muted" />
                  <span>{ORG.email}</span>
                </a>
                <span className="ml-2 font-mono text-[11px] text-ink-muted">General</span>
              </li>
              <li>
                <a
                  href={`mailto:${ORG.supportEmail}`}
                  className="inline-flex items-center gap-2.5 text-ink-primary transition-colors hover:text-crimson"
                >
                  <SocialIcon kind="email" className="w-4 h-4 text-ink-muted" />
                  <span>{ORG.supportEmail}</span>
                </a>
                <span className="ml-2 font-mono text-[11px] text-ink-muted">Support</span>
              </li>
              <li>
                <a
                  href="https://x.com/redmoonsystems"
                  rel="me noopener"
                  className="inline-flex items-center gap-2.5 text-ink-primary transition-colors hover:text-crimson"
                >
                  <SocialIcon kind="x" className="w-4 h-4 text-ink-muted" />
                  <span>@redmoonsystems</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/redmoon-systems/"
                  rel="me noopener"
                  className="inline-flex items-center gap-2.5 text-ink-primary transition-colors hover:text-crimson"
                >
                  <SocialIcon kind="linkedin" className="w-4 h-4 text-ink-muted" />
                  <span>Redmoon Systems</span>
                </a>
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
