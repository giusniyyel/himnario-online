import { notFound } from "next/navigation";
import { CollectionStructuredData } from "@/components/seo/CollectionStructuredData";
import { CollectionPage } from "@/features/hymnal/CollectionPage";
import { collections, getHymnsByCollection, isHymnCollection } from "@/lib/hymns/data";
import { paginateItems } from "@/lib/hymns/pagination";
import { getCollectionPageHref } from "@/lib/hymns/urls";
import { createPageMetadata } from "@/lib/site-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(collections).map((collection) => ({ collection }));
}

export async function generateMetadata({
  params,
  searchParams
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { collection } = await params;
  const { pagina } = await searchParams;

  if (!isHymnCollection(collection)) {
    return {};
  }

  const info = collections[collection];
  const paged = paginateItems(getHymnsByCollection(collection), pagina);
  const title = paged.currentPage > 1 ? `${info.label} — Página ${paged.currentPage}` : info.label;

  return createPageMetadata({
    title,
    description: `${info.description} Himnario Rayos de Esperanza.`,
    path: getCollectionPageHref(collection, paged.currentPage)
  });
}

export default async function HymnCollectionRoute({
  params,
  searchParams
}: {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { collection } = await params;
  const { pagina } = await searchParams;

  if (!isHymnCollection(collection)) {
    notFound();
  }

  const collectionHymns = getHymnsByCollection(collection);
  const info = collections[collection];
  const paged = paginateItems(collectionHymns, pagina);

  return (
    <>
      <CollectionStructuredData
        collection={info}
        hymns={paged.items}
        totalHymns={collectionHymns.length}
        startPosition={paged.startItem}
        path={getCollectionPageHref(collection, paged.currentPage)}
      />
      <CollectionPage
        collection={info}
        hymns={paged.items}
        totalHymns={collectionHymns.length}
        pagination={{
          currentPage: paged.currentPage,
          totalPages: paged.totalPages,
          startItem: paged.startItem,
          endItem: paged.endItem,
          collection
        }}
      />
    </>
  );
}
