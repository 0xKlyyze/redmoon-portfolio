/**
 * JSON-LD graph builders. One @graph per page, nodes cross-referenced by @id.
 *
 * Declaration policy:
 * - Redmoon Organization and WebSite: declared in full on every page (they are
 *   the site's identity and cheap).
 * - Person (founder): declared in full on /about only; minimal reference
 *   elsewhere. A minimal reference carries @type, @id, name and url so a
 *   consumer that never fetches /about still knows what the node is.
 * - Yomimaru Organization: a REFERENCE (@type, @id, name, url) plus
 *   `parentOrganization`. yomimaru.app declares that @id in full — logo,
 *   description, brand, address, contactPoint, sameAs, and now its own
 *   `parentOrganization` pointing back here — so a second partial copy of any of
 *   those fields on this domain would be one @id described two ways, the drift
 *   both sites' entity modules exist to prevent. Restating nothing is the point.
 * - Yomitabi Organization: same policy. yomitabi.com declares its #organization,
 *   with `parentOrganization` naming Redmoon, and one Blog per language edition
 *   (`<hub>#blog`). Here: the Organization stub plus a Blog reference per LIVE
 *   edition, so a French edition joins the graph the day YOMITABI.editions says so.
 * - Tangence Organization: same policy. tangence.app declares its #organization
 *   and #software nodes in full, with `parentOrganization` pointing here.
 */
import {
  ORG,
  ORG_ID,
  WEBSITE_ID,
  PERSON_ID,
  FOUNDER,
  YOMIMARU,
  YOMIMARU_ORG_ID,
  YOMIMARU_WEBAPP_ID,
  TANGENCE,
  TANGENCE_ORG_ID,
  TANGENCE_SOFTWARE_ID,
  YOMITABI,
  YOMITABI_ORG_ID,
  YOMITABI_LIVE_EDITIONS,
  yomitabiBlogId,
  PRODUCTS,
  BETA_PRODUCTS,
  SITE_ORIGIN,
  absoluteUrl,
} from "./entities";
import { canonicalFor, pageByPath, LEGAL_TITLES, LEGAL_EFFECTIVE_DATES, type LegalSlug } from "./pages";

export type JsonLdNode = Record<string, unknown>;

export function personRef(): JsonLdNode {
  return { "@type": "Person", "@id": PERSON_ID, name: FOUNDER.name, url: FOUNDER.url };
}

export function organizationSchema(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: ORG.name,
    legalName: ORG.legalName,
    alternateName: [...ORG.alternateName],
    url: SITE_ORIGIN,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(ORG.logo.path),
      width: ORG.logo.width,
      height: ORG.logo.height,
    },
    description: ORG.description,
    slogan: ORG.tagline,
    foundingDate: ORG.foundingDate,
    founder: personRef(),
    address: {
      "@type": "PostalAddress",
      streetAddress: ORG.address.streetAddress,
      addressLocality: ORG.address.addressLocality,
      addressRegion: ORG.address.addressRegion,
      postalCode: ORG.address.postalCode,
      addressCountry: ORG.address.addressCountry,
    },
    email: ORG.email,
    telephone: ORG.telephone,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: ORG.supportEmail,
        availableLanguage: ["en", "fr", "ja"],
      },
    ],
    identifier: {
      "@type": "PropertyValue",
      propertyID: "Estonian Business Register code",
      value: ORG.registryCode,
      url: ORG.registerUrl,
    },
    sameAs: [...ORG.sameAs],
    subOrganization: [{ "@id": YOMIMARU_ORG_ID }, { "@id": YOMITABI_ORG_ID }, { "@id": TANGENCE_ORG_ID }],
  };
}

export function webSiteSchema(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: ORG.name,
    url: SITE_ORIGIN,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
}

/** Yomimaru's Organization node under its own @id: a reference plus the parent link. Nothing
 *  else — see the declaration policy above. YOMIMARU.logo / YOMIMARU.sameAs stay in entities.ts
 *  for the visible product page and llms.txt, not for this node. */
export function yomimaruOrgStub(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": YOMIMARU_ORG_ID,
    name: YOMIMARU.name,
    url: YOMIMARU.url,
    parentOrganization: { "@id": ORG_ID },
  };
}

export function yomimaruWebAppRef(): JsonLdNode {
  return {
    "@type": "WebApplication",
    "@id": YOMIMARU_WEBAPP_ID,
    name: YOMIMARU.name,
    url: YOMIMARU.url,
    applicationCategory: "EducationalApplication",
    publisher: { "@id": YOMIMARU_ORG_ID },
  };
}

/** Yomitabi's Organization node under its own @id: a reference plus the parent link. */
export function yomitabiOrgStub(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": YOMITABI_ORG_ID,
    name: YOMITABI.name,
    url: `${YOMITABI.url}/`, // yomitabi.com publishes its root with the trailing slash
    parentOrganization: { "@id": ORG_ID },
  };
}

/** One Blog reference per live edition: yomitabi.com declares each in full, in its own language. */
export function yomitabiBlogRefs(): JsonLdNode[] {
  return YOMITABI_LIVE_EDITIONS.map((edition) => ({
    "@type": "Blog",
    "@id": yomitabiBlogId(edition),
    name: YOMITABI.name,
    url: edition.hub,
    inLanguage: edition.code,
    publisher: { "@id": YOMITABI_ORG_ID },
  }));
}

/** Tangence's Organization node under its own @id: a reference plus the parent link. */
export function tangenceOrgStub(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": TANGENCE_ORG_ID,
    name: TANGENCE.name,
    url: `${TANGENCE.url}/`, // tangence.app publishes its ids with the trailing slash
    parentOrganization: { "@id": ORG_ID },
  };
}

export function tangenceSoftwareRef(): JsonLdNode {
  return {
    "@type": "SoftwareApplication",
    "@id": TANGENCE_SOFTWARE_ID,
    name: TANGENCE.name,
    url: `${TANGENCE.url}/`,
    applicationCategory: "BusinessApplication",
    publisher: { "@id": TANGENCE_ORG_ID },
  };
}

export function personSchema(): JsonLdNode {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: FOUNDER.name,
    givenName: FOUNDER.givenName,
    familyName: FOUNDER.familyName,
    url: FOUNDER.url,
    jobTitle: `${FOUNDER.jobTitle}, ${ORG.legalName}`,
    description: FOUNDER.description,
    worksFor: { "@id": ORG_ID },
    alumniOf: { "@type": "EducationalOrganization", name: FOUNDER.alumniOf },
    sameAs: [...FOUNDER.sameAs],
  };
}

export function breadcrumb(items: { name: string; path: string }[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalFor(items[items.length - 1].path)}#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: canonicalFor(item.path),
    })),
  };
}

/** Google wants a full ISO 8601 DateTime in structured data, not a bare date. */
function isoDateTime(date: string): string {
  return `${date}T00:00:00+00:00`;
}

function webPageNode(path: string, extra: JsonLdNode = {}): JsonLdNode {
  const page = pageByPath(path);
  const url = canonicalFor(path);
  return {
    "@type": "WebPage",
    "@id": url,
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    dateModified: isoDateTime(page.lastUpdated),
    ...extra,
  };
}

function baseGraph(): JsonLdNode[] {
  return [organizationSchema(), webSiteSchema(), yomimaruOrgStub(), yomitabiOrgStub(), tangenceOrgStub()];
}

export function homeGraph(): JsonLdNode[] {
  return [
    ...baseGraph(),
    webPageNode("/", { about: { "@id": ORG_ID }, primaryImageOfPage: absoluteUrl(ORG.logo.path) }),
  ];
}

export function aboutGraph(): JsonLdNode[] {
  return [
    ...baseGraph(),
    personSchema(),
    {
      ...webPageNode("/about"),
      "@type": ["AboutPage", "ProfilePage"],
      about: { "@id": ORG_ID },
      mainEntity: { "@id": PERSON_ID },
    },
    breadcrumb([
      { name: "Redmoon", path: "/" },
      { name: "About", path: "/about" },
    ]),
  ];
}

export function productsGraph(): JsonLdNode[] {
  const url = canonicalFor("/products");
  // Products with their own page are referenced by their own site's @id below, not minted here.
  const betaNodes = BETA_PRODUCTS.filter((p) => !p.hasPage).map((p) => ({
    "@type": "SoftwareApplication",
    "@id": `${url}#${p.slug}`,
    name: p.name,
    url: p.url,
    description: p.description,
    applicationCategory: "WebApplication",
    creativeWorkStatus: "Beta",
    author: { "@id": ORG_ID },
  }));
  return [
    ...baseGraph(),
    yomimaruWebAppRef(),
    ...yomitabiBlogRefs(),
    tangenceSoftwareRef(),
    ...betaNodes,
    {
      ...webPageNode("/products"),
      "@type": "CollectionPage",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: PRODUCTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          url: p.hasPage ? canonicalFor(`/products/${p.slug}`) : `${url}#${p.slug}`,
        })),
      },
    },
    breadcrumb([
      { name: "Redmoon", path: "/" },
      { name: "Products", path: "/products" },
    ]),
  ];
}

export function yomimaruProductGraph(): JsonLdNode[] {
  return [
    ...baseGraph(),
    yomimaruWebAppRef(),
    webPageNode("/products/yomimaru", {
      mainEntity: { "@id": YOMIMARU_WEBAPP_ID },
      about: [{ "@id": YOMIMARU_WEBAPP_ID }, { "@id": YOMIMARU_ORG_ID }],
    }),
    breadcrumb([
      { name: "Redmoon", path: "/" },
      { name: "Products", path: "/products" },
      { name: "Yomimaru", path: "/products/yomimaru" },
    ]),
  ];
}

export function yomitabiProductGraph(): JsonLdNode[] {
  const blogs = yomitabiBlogRefs();
  return [
    ...baseGraph(),
    ...blogs,
    webPageNode("/products/yomitabi", {
      // The source language's Blog is the publication; any live edition is listed in `about`.
      mainEntity: { "@id": blogs[0]["@id"] },
      about: [...blogs.map((b) => ({ "@id": b["@id"] })), { "@id": YOMITABI_ORG_ID }],
    }),
    breadcrumb([
      { name: "Redmoon", path: "/" },
      { name: "Products", path: "/products" },
      { name: "Yomitabi", path: "/products/yomitabi" },
    ]),
  ];
}

export function tangenceProductGraph(): JsonLdNode[] {
  return [
    ...baseGraph(),
    tangenceSoftwareRef(),
    webPageNode("/products/tangence", {
      mainEntity: { "@id": TANGENCE_SOFTWARE_ID },
      about: [{ "@id": TANGENCE_SOFTWARE_ID }, { "@id": TANGENCE_ORG_ID }],
    }),
    breadcrumb([
      { name: "Redmoon", path: "/" },
      { name: "Products", path: "/products" },
      { name: "Tangence", path: "/products/tangence" },
    ]),
  ];
}

export function legalGraph(slug: LegalSlug): JsonLdNode[] {
  const path = `/legal/${slug}`;
  return [
    ...baseGraph(),
    webPageNode(path, {
      datePublished: isoDateTime(LEGAL_EFFECTIVE_DATES[slug]),
      dateModified: isoDateTime(LEGAL_EFFECTIVE_DATES[slug]),
      publisher: { "@id": ORG_ID },
    }),
    breadcrumb([
      { name: "Redmoon", path: "/" },
      { name: LEGAL_TITLES[slug], path },
    ]),
  ];
}

/** Serialises a graph safely inside a <script> element. */
export function jsonLdPayload(graph: JsonLdNode[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
