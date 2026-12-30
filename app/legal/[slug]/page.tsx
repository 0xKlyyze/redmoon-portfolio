import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { legalGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { isLegalSlug, readLegalDoc } from "@/lib/content/legal";

export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) return {};
  return pageMetadata(`/legal/${slug}`);
}

export default async function LegalPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  const doc = await readLegalDoc(slug);

  return (
    <PageShell>
      <JsonLd graph={legalGraph(slug)} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: LEGAL_TITLES[slug], href: `/legal/${slug}` }]} />

      <header className="text-center">
        <h1 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.03em] text-chalk">
          {doc.title}
        </h1>
        <p className="mt-3 font-mono text-xs tabular-data text-chalk-quiet">
          Effective {doc.effectiveDate}
          {doc.version && <> · Version {doc.version}</>}
        </p>
      </header>

      <article className="legal-prose mt-12 max-w-2xl mx-auto break-words">
        <Markdown
          components={{
            h2: ({ children }) => {
              const id = String(children)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
              return (
                <h2
                  id={id || undefined}
                  className="mt-12 scroll-mt-10 font-display text-xl font-semibold tracking-[-0.02em] text-chalk"
                >
                  {children}
                </h2>
              );
            },
            h3: ({ children }) => (
              <h3 className="mt-7 font-display text-base font-semibold text-chalk">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="mt-4 text-sm md:text-[15px] leading-[1.72] text-chalk-muted">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
                {children}
              </ol>
            ),
            a: ({ href, children }) => (
              <a href={href} className="rm-prose-link break-words">
                {children}
              </a>
            ),
            code: ({ children }) => (
              <code className="font-mono text-[13px] text-chalk break-all">{children}</code>
            ),
            strong: ({ children }) => <strong className="font-semibold text-chalk">{children}</strong>,
          }}
        >
          {doc.body}
        </Markdown>
      </article>
    </PageShell>
  );
}
