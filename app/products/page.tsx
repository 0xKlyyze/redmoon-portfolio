import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { productsGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, PRODUCTS, BETA_PRODUCTS, supportHref, joinAnd, ctaLabel } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "Products", href: "/products" }]} />

      <h1 className="font-orbitron text-3xl font-bold tracking-[0.1em] text-white md:text-4xl">Products</h1>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-hud-silver/90 md:text-lg">
        Everything {ORG.legalName} makes. Yomimaru is live and commercially available. Yomitabi, a free travel
        journal of Japan, is live at yomitabi.com. {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta and, like
        Yomimaru, put the AI inside the interface, not beside it.
      </p>

      <ul className="mt-10 grid gap-5">
        {PRODUCTS.map((product) => (
          <li key={product.slug} id={product.slug}>
            <article className="glass-panel rounded-lg border-l-4 border-l-white/20 p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-orbitron text-xl font-bold text-white">
                  {product.hasPage ? (
                    <Link href={`/products/${product.slug}`} className="hover:text-redmoon-crimson">{product.name}</Link>
                  ) : (
                    product.name
                  )}
                </h2>
                <StatusBadge status={product.status} />
              </div>
              <p className="mt-1 font-orbitron text-sm text-hud-silver/70">{product.tagline}</p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey">{product.description}</p>
              <p className="mt-4 flex flex-wrap gap-4 font-mono text-xs uppercase tracking-wider">
                <a href={product.url} rel="noopener" className="text-redmoon-crimson hover:text-white">{ctaLabel(product)}</a>
                {product.hasPage && (
                  <Link href={`/products/${product.slug}`} className="text-hud-silver/70 hover:text-white">About {product.name}</Link>
                )}
                {supportHref(product) && (
                  <a href={supportHref(product)} className="text-hud-silver/70 hover:text-white">Support</a>
                )}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
