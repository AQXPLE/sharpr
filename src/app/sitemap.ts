import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/games/reaction-time", changeFrequency: "monthly", priority: 0.9 },
    { path: "/games/number-memory", changeFrequency: "monthly", priority: 0.9 },
    { path: "/games/visual-memory", changeFrequency: "monthly", priority: 0.9 },
    { path: "/games/typing-speed", changeFrequency: "monthly", priority: 0.9 },
    { path: "/games/color-clash", changeFrequency: "monthly", priority: 0.9 },
    { path: "/games/speed-math", changeFrequency: "monthly", priority: 0.9 },
    { path: "/research", changeFrequency: "monthly", priority: 0.7 },
  ];

  return staticRoutes.map((route) => ({
    url: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
