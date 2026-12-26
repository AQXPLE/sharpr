import React from "react";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to Daily Benchmark to sync your Brain Score, streaks, and personal bests across devices.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `Sign In | ${SITE_NAME}`,
    description:
      "Sign in to Daily Benchmark to sync your Brain Score, streaks, and personal bests across devices.",
    url: "/login",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `Sign In | ${SITE_NAME}`,
    description:
      "Sign in to Daily Benchmark to sync your Brain Score, streaks, and personal bests across devices.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
