import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, Anonymous_Pro } from "next/font/google";
import { BackToTop } from "@/components/back-to-top";
import { PageEffects } from "@/components/effects";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VoyageHud } from "@/components/voyage-hud";
import { profile } from "@/lib/content";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const mono = Anonymous_Pro({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-anonymous",
  display: "swap",
});

const title = `${profile.name} — ${profile.role} in Nepal`;

export const metadata: Metadata = {
  // Makes every relative URL below — canonical, OG image — resolve absolutely.
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    // Any future page gets the name appended without repeating it by hand.
    template: `%s — ${profile.name}`,
  },
  description: site.description,
  keywords: [...site.keywords],
  applicationName: profile.name,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  publisher: profile.name,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: site.name,
    title,
    description: site.longDescription,
    locale: site.locale,
    firstName: "Bibash",
    lastName: "Poudel",
    username: "beebus-builds",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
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
  formatDetection: {
    email: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080b12",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: 'document.documentElement.dataset.js="on"',
          }}
        />
        {/* Every page carries the same frame: skip link, header, footer. That
            shared chrome is what makes these routes read as one site rather
            than a handful of separate documents. */}
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <PageEffects />
        <SiteHeader />
        {children}
        <SiteFooter />
        <FloatingWhatsApp />
        <BackToTop />
        <VoyageHud />
      </body>
    </html>
  );
}
