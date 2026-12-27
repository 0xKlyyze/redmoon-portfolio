import type { Metadata, Viewport } from "next";
import { Orbitron, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ORG, FOUNDER, SITE_ORIGIN } from "@/lib/seo/entities";

// Section 3.1: Typography Setup
const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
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

// Dark from the very first paint, before any stylesheet has loaded.
export const viewport: Viewport = { colorScheme: "dark", themeColor: "#0A0A0A" };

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
      <body className={`${orbitron.variable} ${inter.variable} ${jetbrains.variable} font-inter bg-deep-void antialiased`}>
        {children}
      </body>
    </html>
  );
}
