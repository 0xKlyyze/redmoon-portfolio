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
  ActionLink,
  EclipseSeparator,
  SyzygyPlate,
  SocialGlyph,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Products", href: "/products" },
        ]}
      />

      {/* Centered Title & Subtitle */}
      <header className="text-center">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-rm-ink md:text-5xl">
          Products
        </h1>
        <p className="mx-auto mt-3.5 max-w-lg font-editorial text-2xl italic text-rm-ink-secondary">
          Built where intelligence lives inside the interface.
        </p>
        <p className="mx-auto mt-6 max-w-[600px] text-sm leading-[1.8] text-rm-ink-secondary md:text-base">
          Everything {ORG.legalName} makes. Yomimaru is live and commercially
          available. Yomitabi, a free travel journal of Japan, is live at
          yomitabi.com. {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta
          and, like Yomimaru, put the AI inside the interface, not beside it.
        </p>
      </header>

      <EclipseSeparator className="my-14" />

      <ul className="space-y-5">
        {PRODUCTS.map((product) => {
          const support = supportHref(product);
          return (
            <li key={product.slug} id={product.slug}>
              <SyzygyPlate
                as="article"
                accentColor={product.color}
                interactive
                eclipseWatermark
                className="p-6 md:p-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-rm-ink">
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
                  </h2>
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

                  {support && (
                    <a
                      href={support}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted transition-colors hover:text-rm-ink"
                    >
                      <SocialGlyph platform="support" className="h-3.5 w-3.5" />
                      <span>Support</span>
                    </a>
                  )}
                </div>
              </SyzygyPlate>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
