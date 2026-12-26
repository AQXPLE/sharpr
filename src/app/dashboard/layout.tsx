import React from "react";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cognitive Dashboard",
  description:
    "View your personal 30-day Brain Score trend, daily streak, and consistency calendar on Daily Benchmark.",
  alternates: {
    canonical: "/dashboard",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `Cognitive Dashboard | ${SITE_NAME}`,
    description:
      "View your personal 30-day Brain Score trend, daily streak, and consistency calendar on Daily Benchmark.",
    url: "/dashboard",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `Cognitive Dashboard | ${SITE_NAME}`,
    description:
      "View your personal 30-day Brain Score trend, daily streak, and consistency calendar on Daily Benchmark.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
