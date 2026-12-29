import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { EclipseSeparator } from "@/components/ds";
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
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: LEGAL_TITLES[slug], href: `/legal/${slug}` },
        ]}
      />

      {/* Centered Document Header */}
      <header className="text-center">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-rm-ink md:text-5xl">
          {doc.title}
        </h1>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-rm-ink-muted">
          Effective {doc.effectiveDate}
          {doc.version && <> · Version {doc.version}</>}
        </p>
      </header>

      <EclipseSeparator className="my-12" />

      {/* Centered Monograph Reading Column */}
      <article className="legal-prose mx-auto max-w-[660px]">
        <Markdown
          components={{
            h2: ({ children }) => (
              <h2 className="mt-12 font-display text-xl font-semibold tracking-[-0.02em] text-rm-ink">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-7 font-display text-base font-semibold text-rm-ink">
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="mt-4 text-sm leading-[1.8] text-rm-ink-secondary md:text-[15px]">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-sm leading-[1.75] text-rm-ink-secondary md:text-[15px]">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm leading-[1.75] text-rm-ink-secondary md:text-[15px]">
                {children}
              </ol>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                className="text-rm-ink underline decoration-rm-vermilion/60 underline-offset-4 transition-colors hover:text-rm-vermilion"
              >
                {children}
              </a>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-rm-ink">{children}</strong>
            ),
          }}
        >
          {doc.body}
        </Markdown>
      </article>
    </PageShell>
  );
}
