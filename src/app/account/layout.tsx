import React from "react";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Account & Sync",
  description:
    "Manage your Daily Benchmark account, cloud sync status, and personal best benchmarks.",
  alternates: {
    canonical: "/account",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `Account & Sync | ${SITE_NAME}`,
    description:
      "Manage your Daily Benchmark account, cloud sync status, and personal best benchmarks.",
    url: "/account",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `Account & Sync | ${SITE_NAME}`,
    description:
      "Manage your Daily Benchmark account, cloud sync status, and personal best benchmarks.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
