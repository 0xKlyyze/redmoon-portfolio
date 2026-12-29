import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";
import { ORG, FOUNDER, SITE_ORIGIN } from "@/lib/seo/entities";

// Syzygy Monograph Typography — French-Japanese Neo-Grotesque + Editorial Serif + Precision Mono
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: "Redmoon | Design-led software studio",
    template: "%s | Redmoon",
  },
  description: ORG.description,
  applicationName: ORG.name,
  openGraph: {
    type: "website",
    siteName: ORG.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: ORG.twitterHandle,
    creator: FOUNDER.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon/favicon-96x96.png", type: "image/png", sizes: "96x96" },
    ],
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/favicon/site.webmanifest",
};

/*
 * Note on suppressHydrationWarning below: PRE_PAINT_SCRIPT in app/page.tsx sets
 * data-experience="3d" on <html> synchronously before React hydrates, so the
 * client's attributes deliberately differ from the server-rendered HTML. The
 * suppression is one level deep, which is exactly the element that script
 * touches -- children still hydrate normally.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${instrumentSerif.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-body bg-rm-void text-rm-ink antialiased selection:bg-rm-vermilion selection:text-rm-ink">
        {children}
      </body>
    </html>
  );
}
