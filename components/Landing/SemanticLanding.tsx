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
  PageHero,
  SectionHeading,
  CornerCard,
  ButtonLink,
  SpecList,
  SocialIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "@/components/ds";

/**
 * The server-rendered home page. This is what crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" get. The 3D scene is a
 * client-only layer mounted over it; the content below stays in the DOM.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-rm-canvas text-rm-ink">
      <SiteHeader />

      <main id="content" className="mx-auto max-w-[44rem] px-6 pb-20 pt-14 md:px-8 md:pb-24 md:pt-20">
        {/* Centered Hero: exact 1 <h1> for / */}
        <section aria-labelledby="intro">
          <PageHero
            id="intro"
            title="Redmoon"
            subtitle={ORG.tagline}
            actions={
              <>
                <ButtonLink href="/products" variant="primary" size="md">
                  <span>Explore products</span>
                  <ArrowRightIcon size={15} />
                </ButtonLink>
                <ButtonLink href="/?view=3d" variant="secondary" size="md">
                  Launch 3D view
                </ButtonLink>
              </>
            }
          />

          <div className="mt-12 space-y-4 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
            <p>
              Redmoon is an independent software studio. Legally it is {ORG.legalName}, registered in Tallinn,
              Estonia, and founded by{" "}
              <Link href="/about" className="text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson">
                {FOUNDER.name}
              </Link>
              . It makes{" "}
              <Link href="/products/yomimaru" className="text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson">
                {YOMIMARU.name}
              </Link>
              , a Japanese reading app,{" "}
              <Link href="/products/yomitabi" className="text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson">
                {YOMITABI.name}
              </Link>
              , a travel journal of Japan, and{" "}
              <Link href="/products/tangence" className="text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson">
                {TANGENCE.name}
              </Link>
              , a task manager for solo founders.
            </p>
            <p className="text-rm-ink-muted">{ORG.descriptionLong}</p>
          </div>
        </section>

        {/* Products */}
        <section aria-labelledby="products" className="mt-16">
          <SectionHeading id="products">Products</SectionHeading>

          <ul className="mt-6 space-y-4">
            {PRODUCTS.map((product) => (
              <li key={product.slug}>
                <CornerCard
                  as="article"
                  interactive
                  accentColor={product.color}
                  className="p-6 md:p-7"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-rm-ink">
                      {product.hasPage ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="transition-colors hover:text-rm-crimson-text"
                        >
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h3>
                    <StatusBadge status={product.status} />
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-rm-ink-secondary">
                    {product.tagline}
                  </p>
                  <p className="mt-3.5 text-sm leading-relaxed text-rm-ink-muted">
                    {product.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-5 text-sm font-medium">
                    <a
                      href={product.url}
                      rel="noopener"
                      className="inline-flex items-center gap-1 text-rm-crimson-text transition-colors hover:text-rm-ink"
                    >
                      <span>{ctaLabel(product)}</span>
                      <ArrowUpRightIcon size={14} />
                    </a>
                    {product.hasPage && (
                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex items-center gap-1 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                      >
                        <span>About {product.name}</span>
                        <ArrowRightIcon size={14} />
                      </Link>
                    )}
                  </div>
                </CornerCard>
              </li>
            ))}
          </ul>
        </section>

        {/* Company & Contact */}
        <section aria-labelledby="company" className="mt-16 grid gap-12 sm:grid-cols-2">
          <div>
            <SectionHeading id="company">Company</SectionHeading>
            <SpecList
              className="mt-5 sm:grid-cols-[7.5rem_1fr]"
              rows={[
                { label: "Legal name", value: ORG.legalName },
                { label: "Registry code", value: ORG.registryCode, mono: true },
                { label: "Registered", value: "13 May 2026, Estonia" },
                { label: "Address", value: formatAddress() },
                {
                  label: "Founder",
                  value: (
                    <Link href="/about" className="text-rm-ink transition-colors hover:text-rm-crimson-text">
                      {FOUNDER.name}
                    </Link>
                  ),
                },
              ]}
            />
            <p className="mt-5">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-rm-crimson-text transition-colors hover:text-rm-ink"
              >
                <span>More about Redmoon</span>
                <ArrowRightIcon size={14} />
              </Link>
            </p>
          </div>

          <div>
            <SectionHeading id="contact">Contact</SectionHeading>
            <ul className="mt-5 space-y-3 text-sm text-rm-ink-secondary">
              <li>
                <a
                  href={`mailto:${ORG.email}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-rm-ink"
                >
                  <SocialIcon platform="email" size={15} className="text-rm-ink-muted" />
                  <span>{ORG.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${ORG.supportEmail}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-rm-ink"
                >
                  <SocialIcon platform="email" size={15} className="text-rm-ink-muted" />
                  <span>{ORG.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/redmoonsystems"
                  rel="me noopener"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-rm-ink"
                >
                  <SocialIcon platform="x" size={15} className="text-rm-ink-muted" />
                  <span>@redmoonsystems</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/redmoon-systems/"
                  rel="me noopener"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-rm-ink"
                >
                  <SocialIcon platform="linkedin" size={15} className="text-rm-ink-muted" />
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
