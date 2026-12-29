import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/invite/", "/studio", "/time-capsule", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
