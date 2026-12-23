import { absoluteUrl, site } from "@/lib/site-metadata";
import type { HymnCollection, HymnListItem } from "@/lib/hymns/types";
import { getHymnPath } from "@/lib/hymns/urls";

export function CollectionStructuredData({
  collection,
  hymns,
  totalHymns,
  startPosition,
  path
}: {
  collection: { id: HymnCollection; label: string; description: string };
  hymns: HymnListItem[];
  totalHymns: number;
  startPosition: number;
  path: string;
}) {
  const url = absoluteUrl(path);

  const collectionPage = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.label,
    description: collection.description,
    inLanguage: site.language,
    url,
    isPartOf: {
      "@type": "WebSite",
      name: site.name,
      url: absoluteUrl("/")
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: totalHymns,
      itemListElement: hymns.map((hymn, index) => ({
        "@type": "ListItem",
        position: startPosition + index,
        url: absoluteUrl(getHymnPath(hymn)),
        name: `${hymn.number}${hymn.suffix} ${hymn.displayTitle}`
      }))
    }
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: absoluteUrl("/")
      },
      {
        "@type": "ListItem",
        position: 2,
        name: collection.label,
        item: url
      }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPage) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
