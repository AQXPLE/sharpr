import type { Metadata } from "next";
import {
  Anton,
  Instrument_Serif,
  DM_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { SharpRProvider } from "@/context/SharpRContext";
import { MeshBackground } from "@/components/ui/MeshBackground";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { UpgradeModal } from "@/components/modals/UpgradeModal";
import { CloudAuthModal } from "@/components/modals/CloudAuthModal";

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
  title: "SharpR. — Cognitive Benchmarks Against Yesterday's You",
  description:
    "Daily reflex, digit span, and spatial memory benchmarks built around your own trajectory over time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${instrumentSerif.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-onyx text-chalk">
        <SharpRProvider>
          <MeshBackground />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <UpgradeModal />
          <CloudAuthModal />
        </SharpRProvider>
      </body>
    </html>
  );
}
