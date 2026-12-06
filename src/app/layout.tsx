import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { profile } from "@/lib/content";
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

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const title = `${profile.name} — ${profile.role}`;

export const metadata: Metadata = {
  title,
  description:
    "A one-page voyage through the work of Bibash Poudel — creative developer. Scroll the ship past each world: origin, projects, trajectory, systems, and how to reach me.",
  keywords: [
    profile.name,
    "creative developer",
    "full-stack developer",
    "Next.js",
    "TypeScript",
    "WordPress",
    "Nepal",
  ],
  authors: [{ name: profile.name }],
  openGraph: {
    title,
    description:
      "One page, one flight: scroll past the worlds and meet the work, the path, and the person.",
    locale: "en_US",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#04050e",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: 'document.documentElement.dataset.js="on"',
          }}
        />
        {children}
      </body>
    </html>
  );
}
