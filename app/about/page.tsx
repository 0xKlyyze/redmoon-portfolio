import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { aboutGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU, YOMITABI, YOMITABI_AUTHOR_PAGE, TANGENCE, BETA_PRODUCTS, formatAddress, WIKIDATA_ITEM, joinAnd } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/about");

const FOUNDER_PROFILES = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/maxime-pitaval-1a298a390" },
  { label: "GitHub", url: "https://github.com/0xKlyyze" },
  { label: "X (Twitter)", url: "https://x.com/maximeptvl" },
  { label: "About page on yomimaru.app", url: "https://yomimaru.app/about" },
  { label: "Author page on yomitabi.com", url: YOMITABI_AUTHOR_PAGE },
];

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "About", href: "/about" }]} />

      <h1 className="font-orbitron text-3xl font-bold tracking-[0.1em] text-white md:text-4xl">About Redmoon</h1>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-hud-silver/90 md:text-lg">
        Redmoon is an independent software studio. Its legal entity is {ORG.legalName}, a private limited company
        registered in Tallinn, Estonia. It was founded by {FOUNDER.name}, who started building the first products in{" "}
        {ORG.buildingSince} and incorporated the company in May 2026.
      </p>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">{ORG.descriptionLong}</p>

      <section aria-labelledby="what-we-make" className="mt-12">
        <h2 id="what-we-make" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">WHAT WE MAKE</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
          <Link href="/products/yomimaru" className="text-hud-silver hover:text-white">{YOMIMARU.name}</Link> is
          Redmoon&apos;s commercial product: a Japanese reading app at{" "}
          <a href={YOMIMARU.url} rel="noopener" className="text-hud-silver hover:text-white">yomimaru.app</a>.{" "}
          <Link href="/products/yomitabi" className="text-hud-silver hover:text-white">{YOMITABI.name}</Link> is its
          free travel journal of Japan, written by the founder, at{" "}
          <a href={YOMITABI.url} rel="noopener" className="text-hud-silver hover:text-white">yomitabi.com</a>.{" "}
          <Link href="/products/tangence" className="text-hud-silver hover:text-white">{TANGENCE.name}</Link>{" "}
          (formerly {TANGENCE.formerName}) is a task manager for solo founders who build with AI coding agents, at{" "}
          <a href={TANGENCE.url} rel="noopener" className="text-hud-silver hover:text-white">tangence.app</a>.{" "}
          {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta. See{" "}
          <Link href="/products" className="text-hud-silver hover:text-white">all products</Link>.
        </p>
      </section>

      <section aria-labelledby="founder" className="mt-12">
        <h2 id="founder" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">FOUNDER</h2>
        <h3 id="maxime-pitaval" className="mt-4 text-xl font-semibold text-white">{FOUNDER.name}</h3>
        <p className="mt-1 font-mono text-xs uppercase tracking-wider text-orbital-grey/80">
          {FOUNDER.jobTitle}, {ORG.legalName}
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">{FOUNDER.description}</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-wider">
          {FOUNDER_PROFILES.map((p) => (
            <li key={p.url}>
              <a href={p.url} rel="me noopener" className="text-redmoon-crimson hover:text-white">{p.label}</a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="company-details" className="mt-12">
        <h2 id="company-details" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">COMPANY DETAILS</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm text-orbital-grey md:grid-cols-[max-content_1fr]">
          <dt className="text-hud-silver/60">Brand name</dt><dd>{ORG.name}</dd>
          <dt className="text-hud-silver/60">Legal name</dt><dd>{ORG.legalName}</dd>
          <dt className="text-hud-silver/60">Legal form</dt><dd>{ORG.legalForm}</dd>
          <dt className="text-hud-silver/60">Registry code</dt>
          <dd>
            {ORG.registryCode} (
            <a href={ORG.registerUrl} rel="noopener" className="text-hud-silver hover:text-white">Estonian e-Business Register</a>)
          </dd>
          <dt className="text-hud-silver/60">EUID</dt><dd>{ORG.euid}</dd>
          <dt className="text-hud-silver/60">Registered</dt><dd>13 May 2026</dd>
          <dt className="text-hud-silver/60">Registered address</dt><dd>{formatAddress()}</dd>
          <dt className="text-hud-silver/60">VAT</dt><dd>Not liable to VAT</dd>
        </dl>
      </section>

      <section aria-labelledby="contact" className="mt-12">
        <h2 id="contact" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">CONTACT</h2>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          <li>General enquiries: <a href={`mailto:${ORG.email}`} className="text-hud-silver hover:text-white">{ORG.email}</a></li>
          <li>Support: <a href={`mailto:${ORG.supportEmail}`} className="text-hud-silver hover:text-white">{ORG.supportEmail}</a></li>
          <li>Phone: <a href={`tel:${ORG.telephone}`} className="text-hud-silver hover:text-white">{ORG.telephone}</a></li>
          <li>Post: {ORG.legalName}, {formatAddress()}</li>
        </ul>
        <p className="mt-4 text-sm text-orbital-grey">
          Official Redmoon profiles:{" "}
          <a href="https://x.com/redmoonsystems" rel="me noopener" className="text-hud-silver hover:text-white">X @redmoonsystems</a>
          {", "}
          <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className="text-hud-silver hover:text-white">LinkedIn</a>
          {" and "}
          <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className="text-hud-silver hover:text-white">Crunchbase</a>;
          the company&apos;s{" "}
          <a href={WIKIDATA_ITEM} rel="noopener" className="text-hud-silver hover:text-white">Wikidata item</a>{" "}
          is Q141451530.
          Any other account using the Redmoon name is not us.
        </p>
      </section>
    </PageShell>
  );
}
