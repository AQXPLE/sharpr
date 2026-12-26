import React from "react";
import type { Metadata } from "next";
import { buildGameJsonLd, buildGameMetadata } from "@/lib/site";

export const metadata: Metadata = buildGameMetadata("reaction-time");

export default function ReactionTimeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildGameJsonLd("reaction-time")),
        }}
      />
      {children}
    </>
  );
}
