import type { MetadataRoute } from "next";
import { siteInfo } from "@/lib/site-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: siteInfo.url, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${siteInfo.url}/galerie`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteInfo.url}/contact`, lastModified, changeFrequency: "yearly", priority: 0.7 },
    { url: `${siteInfo.url}/mentions-legales`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}
