import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

  return [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/map`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/blessings`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/gallery`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/announcements`,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/story`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/design-system`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
