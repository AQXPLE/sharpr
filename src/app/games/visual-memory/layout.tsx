import React from "react";
import type { Metadata } from "next";
import { buildGameJsonLd, buildGameMetadata } from "@/lib/site";

export const metadata: Metadata = buildGameMetadata("visual-memory");

export default function VisualMemoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildGameJsonLd("visual-memory")),
        }}
      />
      {children}
    </>
  );
}
