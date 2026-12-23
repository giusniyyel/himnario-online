import type { MetadataRoute } from "next";
import { getCollectionPageCount } from "./pagination";
import type { Hymn, HymnCollection } from "./types";
import { getCollectionPageHref, getHymnPath } from "./urls";

const collections: HymnCollection[] = ["normal", "special"];

export function buildSitemapEntries({
  siteUrl,
  hymns
}: {
  siteUrl: string;
  hymns: Array<Pick<Hymn, "collection" | "slug">>;
}): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/indice`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/exportar`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/acerca`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/privacidad`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteUrl}/terminos`, changeFrequency: "monthly", priority: 0.3 }
  ];

  const collectionRoutes: MetadataRoute.Sitemap = collections.flatMap((collection) => {
    const totalPages = getCollectionPageCount(hymns.filter((hymn) => hymn.collection === collection).length);

    return Array.from({ length: totalPages }, (_, index) => ({
      url: `${siteUrl}${getCollectionPageHref(collection, index + 1)}`,
      changeFrequency: "weekly" as const,
      priority: index === 0 ? 0.9 : 0.6
    }));
  });

  const hymnRoutes: MetadataRoute.Sitemap = hymns.map((hymn) => ({
    url: `${siteUrl}${getHymnPath(hymn)}`,
    changeFrequency: "monthly",
    priority: 0.7
  }));

  return [...staticRoutes, ...collectionRoutes, ...hymnRoutes];
}
