import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
  ButtonLink,
  CornerCard,
  EditorialHero,
  KeyValueList,
  SectionHeader,
  SocialIcon,
} from "@/components/ds";

/**
 * The server-rendered home page. This is what crawlers, reduced-motion users,
 * no-WebGL browsers and anyone who picks "Read as text" get. The 3D scene is a
 * client-only layer mounted over it; the content below stays in the DOM.
 */
export default function SemanticLanding() {
  return (
    <div className="min-h-screen bg-ground text-ink-primary">
      <SiteHeader />

      <main id="content" className="mx-auto max-w-[740px] px-6 pt-14 pb-20 md:px-8 md:pt-20 md:pb-24">
        {/* Centered Linear-style editorial hero (holds the sole <h1> on `/`) */}
        <section aria-labelledby="intro">
          <EditorialHero
            title={
              <span id="intro" className="block">
                Redmoon
              </span>
            }
            subtitle={ORG.tagline}
            actions={
              <>
                <ButtonLink href="/?view=3d" variant="primary" size="md">
                  Open 3D view
                </ButtonLink>
                <ButtonLink href="/products" variant="secondary" size="md">
                  Browse products
                </ButtonLink>
              </>
            }
          />

          <div className="mx-auto mt-10 max-w-2xl space-y-4 text-center text-[15px] leading-[1.7] text-ink-secondary sm:text-[16px]">
            <p>
              Redmoon is an independent software studio. Legally it is {ORG.legalName}, registered in
              Tallinn, Estonia, and founded by {FOUNDER.name}. It makes {YOMIMARU.name}, a Japanese
              reading app, {YOMITABI.name}, a travel journal of Japan, and {TANGENCE.name}, a task
              manager for solo founders.
            </p>
            <p className="text-[14.5px] text-ink-tertiary sm:text-[15px]">{ORG.descriptionLong}</p>
          </div>
        </section>

        {/* Centered product catalog */}
        <section aria-labelledby="products" className="mt-20">
          <SectionHeader
            id="products"
            title="Products"
            description="Independent software built around interfaces where AI works inside the craft."
            align="center"
          />

          <ul className="mt-9 grid gap-4">
            {PRODUCTS.map((product) => (
              <li key={product.slug}>
                <CornerCard as="article" className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[18px] font-medium tracking-[-0.02em] text-ink-primary">
                        {product.hasPage ? (
                          <Link
                            href={`/products/${product.slug}`}
                            className="transition-colors hover:text-vermilion-bright"
                          >
                            {product.name}
                          </Link>
                        ) : (
                          product.name
                        )}
                      </h3>
                      <StatusBadge status={product.status} />
                    </div>

                    <a
                      href={product.url}
                      rel="noopener"
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-primary transition-colors hover:text-vermilion-bright"
                    >
                      <span>{ctaLabel(product)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <p className="mt-1 text-[13.5px] text-ink-secondary">{product.tagline}</p>
                  <p className="mt-3.5 text-[14px] leading-[1.68] text-ink-tertiary">
                    {product.description}
                  </p>

                  {product.hasPage && (
                    <div className="mt-4">
                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-secondary transition-colors hover:text-ink-primary"
                      >
                        <span>About {product.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </CornerCard>
              </li>
            ))}
          </ul>
        </section>

        {/* Company & Contact */}
        <section aria-labelledby="company" className="mt-20 space-y-8">
          <SectionHeader
            id="company"
            title="Company and contact"
            description="Registered details and direct ways to reach the studio."
            align="center"
          />

          <KeyValueList
            items={[
              { label: "Legal name", value: ORG.legalName },
              {
                label: "Registry code",
                value: <span className="font-mono tabular-nums">{ORG.registryCode}</span>,
              },
              { label: "Registered", value: "13 May 2026, Estonia" },
              { label: "Address", value: formatAddress() },
              {
                label: "Founder",
                value: (
                  <Link href="/about" className="text-ink-primary underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white">
                    {FOUNDER.name}
                  </Link>
                ),
              },
              {
                label: "General",
                value: (
                  <a
                    href={`mailto:${ORG.email}`}
                    className="inline-flex items-center gap-1.5 text-ink-primary transition-colors hover:text-vermilion-bright"
                  >
                    <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                    <span>{ORG.email}</span>
                  </a>
                ),
              },
              {
                label: "Support",
                value: (
                  <a
                    href={`mailto:${ORG.supportEmail}`}
                    className="inline-flex items-center gap-1.5 text-ink-primary transition-colors hover:text-vermilion-bright"
                  >
                    <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                    <span>{ORG.supportEmail}</span>
                  </a>
                ),
              },
              {
                label: "Profiles",
                value: (
                  <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <a
                      href="https://x.com/redmoonsystems"
                      rel="me noopener"
                      className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <SocialIcon kind="x" size={14} />
                      <span>@redmoonsystems</span>
                    </a>
                    <a
                      href="https://www.linkedin.com/company/redmoon-systems/"
                      rel="me noopener"
                      className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <SocialIcon kind="linkedin" size={14} />
                      <span>Redmoon Systems</span>
                    </a>
                  </span>
                ),
              },
            ]}
          />

          <div className="flex justify-center">
            <ButtonLink href="/about" variant="secondary" size="md">
              More about Redmoon
            </ButtonLink>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
