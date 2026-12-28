import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}`, priority: 0.8 })),
  ];
}
