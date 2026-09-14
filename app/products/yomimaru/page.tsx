import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { yomimaruProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/products/yomimaru");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/yomimaruApp": "X @yomimaruApp",
  "https://www.youtube.com/@YomimaruApp": "YouTube @YomimaruApp",
  "https://www.linkedin.com/company/yomimaru/": "LinkedIn",
  "https://www.producthunt.com/products/yomimaru": "Product Hunt",
  "https://www.crunchbase.com/organization/yomimaru": "Crunchbase",
  [YOMIMARU.wikidata]: "Wikidata Q140355695",
};

export default function YomimaruPage() {
  return (
    <PageShell>
      <JsonLd graph={yomimaruProductGraph()} />
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Products", href: "/products" },
          { name: "Yomimaru", href: "/products/yomimaru" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-orbitron text-3xl font-bold tracking-[0.1em] text-white md:text-4xl">Yomimaru</h1>
        <StatusBadge status="Live" />
      </div>
      <p className="mt-2 font-orbitron text-sm text-hud-silver/70">{YOMIMARU.tagline}</p>

      <p className="mt-6 max-w-2xl text-base leading-relaxed text-hud-silver/90 md:text-lg">{YOMIMARU.description}</p>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
        Yomimaru is made and operated by {ORG.legalName}, the company behind Redmoon, and was created by{" "}
        <Link href="/about" className="text-hud-silver hover:text-white">{FOUNDER.name}</Link>. It lives at{" "}
        <a href={YOMIMARU.url} rel="noopener" className="text-hud-silver hover:text-white">yomimaru.app</a> with its
        own account, pricing, terms and privacy policy.
      </p>

      <p className="mt-6">
        <a
          href={YOMIMARU.url}
          rel="noopener"
          className="btn-primary inline-block rounded-xl px-6 py-3 text-xs"
        >
          Open Yomimaru
        </a>
      </p>

      <section aria-labelledby="inside" className="mt-12">
        <h2 id="inside" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">INSIDE YOMIMARU</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
          Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They
          share one account and one team.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          {YOMIMARU.sections.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel="noopener" className="text-hud-silver hover:text-white">{s.name}</a>: {s.what}.
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="links" className="mt-12">
        <h2 id="links" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">KEY PAGES</h2>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          {YOMIMARU.keyPages.map((p) => (
            <li key={p.url}>
              <a href={p.url} rel="noopener" className="text-hud-silver hover:text-white">{p.name}</a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-12">
        <h2 id="profiles" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">OFFICIAL YOMIMARU PROFILES</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey">
          These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-wider">
          {YOMIMARU.sameAs.map((url) => (
            <li key={url}>
              <a href={url} rel="noopener" className="text-redmoon-crimson hover:text-white">{PROFILE_LABELS[url] ?? url}</a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
