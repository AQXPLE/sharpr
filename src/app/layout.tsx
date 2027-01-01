import type { Metadata } from "next";
import {
  Archivo_Black,
  Anton,
  Barlow_Condensed,
  Instrument_Serif,
  DM_Sans,
  JetBrains_Mono,
  Michroma,
} from "next/font/google";
import "./globals.css";
import { SharpRProvider } from "@/context/SharpRContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CloudAuthModal } from "@/components/modals/CloudAuthModal";
import { buildWebsiteJsonLd, SITE_NAME, SITE_URL } from "@/lib/site";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const michroma = Michroma({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-michroma",
  display: "swap",
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-archivo-black",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Daily Benchmark — Measure Your Mind Against Yesterday",
    template: "%s | Daily Benchmark",
  },
  description:
    "Daily Benchmark: six free daily cognitive tests for reaction time, number memory, visual memory, typing speed, Stroop focus, and speed math. Track your Brain Score against yesterday.",
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Daily Benchmark — Measure Your Mind Against Yesterday",
    description:
      "Daily Benchmark: six free daily cognitive tests for reaction time, memory, typing, Stroop focus, and speed math. Measure your mind against yesterday.",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Daily Benchmark — Measure your mind against yesterday",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daily Benchmark — Measure Your Mind Against Yesterday",
    description:
      "Daily Benchmark: six free daily cognitive tests for reaction time, memory, typing, Stroop focus, and speed math.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  other: {
    "sideprojectors-verification": "7e469e959568649b348a86f82f7453b3",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildWebsiteJsonLd();

  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${michroma.variable} ${archivoBlack.variable} ${anton.variable} ${instrumentSerif.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-space font-sans text-mellow antialiased selection:bg-signal selection:text-mellow">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SharpRProvider>
          <div className="relative flex min-h-screen flex-col overflow-x-clip">
            <Navbar />
            <main className="relative z-10 flex-1">{children}</main>
            <Footer />
            <CloudAuthModal />
          </div>
        </SharpRProvider>
      </body>
    </html>
  );
}
