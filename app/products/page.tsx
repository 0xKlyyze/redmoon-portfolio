import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { productsGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  ORG,
  PRODUCTS,
  BETA_PRODUCTS,
  supportHref,
  joinAnd,
  ctaLabel,
} from "@/lib/seo/entities";
import {
  PageHero,
  CornerCard,
  ArrowRightIcon,
  ArrowUpRightIcon,
  SocialIcon,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />

      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: "Products", href: "/products" },
            ]}
          />
        }
        title="Products"
        subtitle={`Everything ${ORG.legalName} makes — products where AI works inside the interface, not beside it.`}
      />

      <p className="mt-10 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
        Yomimaru is live and commercially available. Yomitabi, a free travel journal of Japan, is live at
        yomitabi.com. {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta and, like Yomimaru, put
        the AI inside the interface, not beside it.
      </p>

      <ul className="mt-10 space-y-4">
        {PRODUCTS.map((product) => {
          const support = supportHref(product);
          return (
            <li key={product.slug} id={product.slug}>
              <CornerCard
                as="article"
                interactive
                accentColor={product.color}
                className="p-6 md:p-7"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-rm-ink">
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
                  </h2>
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
                  {support && (
                    <a
                      href={support}
                      className="inline-flex items-center gap-1.5 text-rm-ink-muted transition-colors hover:text-rm-ink"
                    >
                      <SocialIcon platform={support.startsWith("mailto:") ? "email" : "globe"} size={14} />
                      <span>Support</span>
                    </a>
                  )}
                </div>
              </CornerCard>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
