import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { productsGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, PRODUCTS, BETA_PRODUCTS, supportHref, joinAnd, ctaLabel } from "@/lib/seo/entities";
import { ActionLink, CornerCard, PageHeader, SocialIcon } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "Products", href: "/products" }]} />

      <PageHeader
        title="Products"
        subtitle={`Everything ${ORG.legalName} builds — software where AI works inside the interface, not beside it.`}
      />

      <p className="mt-10 text-base leading-relaxed text-ink-secondary text-center max-w-2xl mx-auto">
        Yomimaru is live and commercially available. Yomitabi, a free travel journal of Japan, is
        live at yomitabi.com. {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta and, like
        Yomimaru, put the AI inside the interface, not beside it.
      </p>

      <ul className="mt-12 space-y-5">
        {PRODUCTS.map((product) => {
          const support = supportHref(product);
          return (
            <li key={product.slug} id={product.slug}>
              <CornerCard as="article" interactive className="p-6 md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-white">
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
                  </h2>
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
                  {support && (
                    <a
                      href={support}
                      className="ml-auto inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-white"
                    >
                      <SocialIcon kind={support.startsWith("mailto:") ? "email" : "web"} className="w-3.5 h-3.5" />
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
