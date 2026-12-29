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

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink md:text-4xl">
        {doc.title}
      </h1>
      <p className="mt-3 font-mono text-xs text-ink-muted">
        Effective {doc.effectiveDate}
        {doc.version && <> · Version {doc.version}</>}
      </p>

      <article className="legal-prose mt-10 max-w-2xl">
        <Markdown
          components={{
            h2: ({ children }) => (
              <h2 className="mt-10 font-display text-lg font-medium tracking-[-0.02em] text-ink">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-6 text-base font-medium text-ink">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="mt-4 text-[15px] leading-[1.7] text-ink-secondary">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-[15px] leading-[1.7] text-ink-secondary">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-[1.7] text-ink-secondary">
                {children}
              </ol>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-crimson transition-colors duration-160 ease-optical"
              >
                {children}
              </a>
            ),
            strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
          }}
        >
          {doc.body}
        </Markdown>
      </article>
    </PageShell>
  );
}
