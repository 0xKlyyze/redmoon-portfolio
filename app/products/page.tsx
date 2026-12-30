import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { productsGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, PRODUCTS, BETA_PRODUCTS, supportHref, joinAnd, ctaLabel } from "@/lib/seo/entities";
import { ActionLink, FolioPlate, SocialGlyph, TextActionLink } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "Products", href: "/products" }]} />

      <header className="text-center">
        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-[-0.03em] text-chalk">
          Products
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-base md:text-lg leading-[1.68] text-chalk-muted">
          Everything {ORG.legalName} makes. Yomimaru is live and commercially available. Yomitabi, a free travel
          journal of Japan, is live at yomitabi.com. {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta and,
          like Yomimaru, put the AI inside the interface, not beside it.
        </p>
      </header>

      <ul className="mt-14 grid grid-cols-1 gap-5">
        {PRODUCTS.map((product) => {
          const support = supportHref(product);
          return (
            <li key={product.slug} id={product.slug} className="min-w-0">
              <FolioPlate
                as="article"
                chamfer="md"
                surface="umbra"
                interactive
                innerClassName="p-5 sm:p-6 md:p-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-display text-xl md:text-2xl font-semibold tracking-[-0.02em] text-chalk">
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
                  </h2>
                  <StatusBadge status={product.status} />
                </div>

                <p className="mt-1.5 text-sm font-medium text-chalk-muted">{product.tagline}</p>
                <p className="mt-4 max-w-2xl text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
                  {product.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                  <ActionLink
                    href={product.url}
                    rel="noopener"
                    variant="secondary"
                    size="sm"
                    external
                    trailingArrow
                  >
                    {ctaLabel(product)}
                  </ActionLink>

                  {product.hasPage && (
                    <TextActionLink href={`/products/${product.slug}`} tone="secondary">
                      About {product.name}
                    </TextActionLink>
                  )}

                  {support && (
                    <a
                      href={support}
                      className="inline-flex items-center gap-1.5 text-chalk-muted hover:text-chalk transition-colors py-1"
                    >
                      <SocialGlyph
                        platform={support.startsWith("mailto:") ? "email" : "globe"}
                        className="w-3.5 h-3.5 text-chalk-quiet"
                      />
                      <span>Support</span>
                    </a>
                  )}
                </div>
              </FolioPlate>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
