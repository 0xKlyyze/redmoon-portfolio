import Link from "next/link";
import { ORG, FOUNDER, PRODUCTS, YOMIMARU, YOMITABI, TANGENCE, formatAddress, ctaLabel } from "@/lib/seo/entities";
import SiteHeader from "@/components/Site/SiteHeader";
import SiteFooter from "@/components/Site/SiteFooter";
import { InlineLink } from "@/components/ds/Button";
import { KeyValueList, SectionHeading } from "@/components/ds/KeyValue";
import { StatusLabel } from "@/components/ds/StatusLabel";

/**
 * The server-rendered home page. This is what crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" get. The 3D scene is a
 * client-only layer mounted over it; the content below stays in the DOM.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-ground text-ink">
      <SiteHeader />

      <main id="content" className="mx-auto max-w-4xl px-6 py-14 md:px-8 md:py-20">
        <section aria-labelledby="intro">
          <h1
            id="intro"
            className="font-display text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl"
          >
            Redmoon
          </h1>
          <p className="mt-3 text-lg text-ink-secondary md:text-xl">{ORG.tagline}.</p>
          <p className="mt-7 max-w-2xl text-[15.5px] leading-[1.7] text-ink-secondary">
            Redmoon is an independent software studio. Legally it is {ORG.legalName}, registered in Tallinn,
            Estonia, and founded by {FOUNDER.name}. It makes {YOMIMARU.name}, a Japanese reading app,{" "}
            {YOMITABI.name}, a travel journal of Japan, and {TANGENCE.name}, a task manager for solo founders.
          </p>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-muted">{ORG.descriptionLong}</p>
        </section>

        <section aria-labelledby="products" className="mt-16">
          <SectionHeading id="products">Products</SectionHeading>
          <ul className="mt-7 space-y-10">
            {PRODUCTS.map((product) => (
              <li key={product.slug}>
                <article className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-ink">
                      {product.hasPage ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="hover:text-crimson transition-colors duration-160 ease-optical"
                        >
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h3>
                    <StatusLabel status={product.status} />
                  </div>
                  <p className="mt-1.5 text-[14.5px] text-ink-secondary">{product.tagline}</p>
                  <p className="mt-3 text-[14px] leading-[1.7] text-ink-muted">{product.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-6 font-mono text-xs">
                    <InlineLink href={product.url} rel="noopener" tone="accent" arrow="up-right">
                      {ctaLabel(product)}
                    </InlineLink>
                    {product.hasPage && (
                      <InlineLink href={`/products/${product.slug}`} arrow="right">
                        About {product.name}
                      </InlineLink>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="company" className="mt-16 grid gap-12 md:grid-cols-2">
          <div>
            <SectionHeading id="company">Company</SectionHeading>
            <KeyValueList
              className="mt-5"
              items={[
                { label: "Legal name", value: ORG.legalName },
                { label: "Registry code", value: ORG.registryCode },
                { label: "Registered", value: "13 May 2026, Estonia" },
                { label: "Address", value: formatAddress() },
                {
                  label: "Founder",
                  value: (
                    <InlineLink href="/about" tone="default">
                      {FOUNDER.name}
                    </InlineLink>
                  ),
                },
              ]}
            />
            <p className="mt-5 font-mono text-xs">
              <InlineLink href="/about" tone="accent" arrow="right">
                More about Redmoon
              </InlineLink>
            </p>
          </div>

          <div>
            <SectionHeading>Contact</SectionHeading>
            <KeyValueList
              className="mt-5"
              items={[
                {
                  label: "General",
                  value: <InlineLink href={`mailto:${ORG.email}`}>{ORG.email}</InlineLink>,
                },
                {
                  label: "Support",
                  value: <InlineLink href={`mailto:${ORG.supportEmail}`}>{ORG.supportEmail}</InlineLink>,
                },
                {
                  label: "X",
                  value: (
                    <InlineLink href="https://x.com/redmoonsystems" rel="me noopener" arrow="up-right">
                      @redmoonsystems
                    </InlineLink>
                  ),
                },
                {
                  label: "LinkedIn",
                  value: (
                    <InlineLink
                      href="https://www.linkedin.com/company/redmoon-systems/"
                      rel="me noopener"
                      arrow="up-right"
                    >
                      Redmoon Systems
                    </InlineLink>
                  ),
                },
              ]}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
