import React from "react";
import type { Metadata } from "next";
import { buildGameJsonLd, buildGameMetadata } from "@/lib/site";

export const metadata: Metadata = buildGameMetadata("color-clash");

export default function ColorClashLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildGameJsonLd("color-clash")),
        }}
      />
      {children}
    </>
  );
}
