import type { MetadataRoute } from "next";
import { hymns } from "@/lib/hymns/data";
import { buildSitemapEntries } from "@/lib/hymns/sitemap-entries";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries({
    siteUrl: getSiteUrl(),
    hymns
  });
}
