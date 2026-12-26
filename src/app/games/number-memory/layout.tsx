import React from "react";
import type { Metadata } from "next";
import { buildGameJsonLd, buildGameMetadata } from "@/lib/site";

export const metadata: Metadata = buildGameMetadata("number-memory");

export default function NumberMemoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildGameJsonLd("number-memory")),
        }}
      />
      {children}
    </>
  );
}
