import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { InlineLink } from "@/components/ds/Button";
import { StatusLabel } from "@/components/ds/StatusLabel";
import { productsGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, PRODUCTS, BETA_PRODUCTS, supportHref, joinAnd, ctaLabel } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "Products", href: "/products" }]} />

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink md:text-4xl">
        Products
      </h1>
      <p className="mt-5 max-w-2xl text-[15.5px] leading-[1.7] text-ink-secondary">
        Everything {ORG.legalName} makes. Yomimaru is live and commercially available. Yomitabi, a free travel
        journal of Japan, is live at yomitabi.com. {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta and, like
        Yomimaru, put the AI inside the interface, not beside it.
      </p>

      <ul className="mt-12 space-y-10">
        {PRODUCTS.map((product) => (
          <li key={product.slug} id={product.slug}>
            <article className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-ink">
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
                </h2>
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
                {supportHref(product) && (
                  <InlineLink href={supportHref(product)!}>Support</InlineLink>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
