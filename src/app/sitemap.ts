import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["", "/mentions-legales", "/confidentialite", "/cgu"].map((p) => ({
    url: SITE_URL + p, lastModified: now, changeFrequency: p ? "yearly" : "weekly", priority: p ? 0.3 : 1,
  }));
}
