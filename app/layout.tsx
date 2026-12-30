import type { Metadata, Viewport } from "next";
import { Syne, Schibsted_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ORG, FOUNDER, SITE_ORIGIN } from "@/lib/seo/entities";

// Dark from the very first paint, before any stylesheet has loaded.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#0B0A0A",
};

// Expressive Parisian-modernist display voice paired with Nordic editorial grotesk
// and technical monospace reserved strictly for measurements, dates, and telemetry.
const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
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
      { url: '/favicon/favicon.ico', sizes: 'any' },
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
    ],
    apple: [
      { url: '/favicon/apple-touch-icon.png', sizes: '180x180' },
    ],
  },
  manifest: '/favicon/site.webmanifest',
};

/*
 * Note on suppressHydrationWarning below: the pre-paint script in app/page.tsx sets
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
        className={`${syne.variable} ${schibsted.variable} ${ibmPlexMono.variable} font-sans bg-obsidian text-chalk antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
