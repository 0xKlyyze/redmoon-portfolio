import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ORG, FOUNDER, SITE_ORIGIN } from "@/lib/seo/entities";

// Geometric precision typography derived from the Redmoon wordmark
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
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
        className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} font-sans bg-void text-ink-primary antialiased selection:bg-crimson selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
