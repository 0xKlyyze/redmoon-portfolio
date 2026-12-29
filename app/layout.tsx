import type { Metadata } from "next";
import { Space_Grotesk, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ORG, FOUNDER, SITE_ORIGIN } from "@/lib/seo/entities";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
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
    apple: [
      { url: "/favicon/apple-touch-icon.png", sizes: "180x180" },
    ],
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
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${spaceGrotesk.variable} ${manrope.variable} ${ibmPlexMono.variable} font-sans bg-ground text-ink antialiased selection:bg-crimson/30 selection:text-ink`}
      >
        {children}
      </body>
    </html>
  );
}
