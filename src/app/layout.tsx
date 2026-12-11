import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SharpRProvider } from "@/context/SharpRContext";
import { MeshBackground } from "@/components/ui/MeshBackground";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { UpgradeModal } from "@/components/modals/UpgradeModal";
import { CloudAuthModal } from "@/components/modals/CloudAuthModal";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SharpR — Get Sharper Every Day",
  description:
    "High-energy daily brain training focused on YOUR cognitive progress over time. Reaction Time, Number Memory, Visual Memory, and your daily composite Brain Score.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable}`}
    >
      <body className="flex min-h-screen flex-col">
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
