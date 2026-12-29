import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { productsGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, PRODUCTS, BETA_PRODUCTS, supportHref, joinAnd, ctaLabel } from "@/lib/seo/entities";
import { CornerCard, EditorialHero, SocialIcon, socialKindFromUrl } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products");

export default function ProductsPage() {
  return (
    <PageShell>
      <JsonLd graph={productsGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "Products", href: "/products" }]} />

      <EditorialHero
        title="Products"
        subtitle={
          <>
            Everything {ORG.legalName} makes. Yomimaru is live and commercially available. Yomitabi,
            a free travel journal of Japan, is live at yomitabi.com.{" "}
            {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta and, like Yomimaru, put the AI
            inside the interface, not beside it.
          </>
        }
      />

      <ul className="mt-14 grid gap-4">
        {PRODUCTS.map((product) => {
          const support = supportHref(product);
          return (
            <li key={product.slug} id={product.slug}>
              <CornerCard as="article" className="p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-[20px] font-medium tracking-[-0.02em] text-ink-primary">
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
                    </h2>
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

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                  {product.hasPage && (
                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      <span>About {product.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {support && (
                    <a
                      href={support}
                      className="inline-flex items-center gap-1.5 text-ink-tertiary transition-colors hover:text-ink-primary"
                    >
                      <SocialIcon kind={socialKindFromUrl(support)} size={13} />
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
