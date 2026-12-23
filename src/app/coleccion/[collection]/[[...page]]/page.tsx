import { notFound } from "next/navigation";
import { CollectionStructuredData } from "@/components/seo/CollectionStructuredData";
import { CollectionPage } from "@/features/index/CollectionPage";
import { collections, getHymnsByCollection, hymns, isHymnCollection } from "@/lib/hymns/data";
import { toHymnListItems } from "@/lib/hymns/list-item";
import { buildCollectionStaticParams, HYMNS_PER_PAGE, paginateItems, resolveCollectionPageParam } from "@/lib/hymns/pagination";
import { getCollectionPageHref } from "@/lib/hymns/urls";
import { createPageMetadata } from "@/lib/site-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return buildCollectionStaticParams(hymns);
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ collection: string; page?: string[] }>;
}) {
  const { collection, page } = await params;
  const pageNumber = resolveCollectionPageParam(page);

  if (!isHymnCollection(collection) || pageNumber === null) {
    return {};
  }

  const info = collections[collection];
  const paged = paginateItems(getHymnsByCollection(collection), String(pageNumber));

  if (paged.currentPage !== pageNumber) {
    return {};
  }

  const title = paged.currentPage > 1 ? `${info.label} — Página ${paged.currentPage}` : info.label;

  return createPageMetadata({
    title,
    description: `${info.description} Himnario Rayos de Esperanza.`,
    path: getCollectionPageHref(collection, paged.currentPage)
  });
}

export default async function HymnCollectionRoute({
  params
}: {
  params: Promise<{ collection: string; page?: string[] }>;
}) {
  const { collection, page } = await params;
  const pageNumber = resolveCollectionPageParam(page);

  if (!isHymnCollection(collection) || pageNumber === null) {
    notFound();
  }

  const collectionHymns = getHymnsByCollection(collection);
  const info = collections[collection];
  const paged = paginateItems(collectionHymns, String(pageNumber));

  if (paged.currentPage !== pageNumber) {
    notFound();
  }

  const listItems = toHymnListItems(paged.items);

  return (
    <>
      <CollectionStructuredData
        collection={info}
        hymns={listItems}
        totalHymns={collectionHymns.length}
        startPosition={paged.startItem}
        path={getCollectionPageHref(collection, paged.currentPage)}
      />
      <CollectionPage
        collection={info}
        hymns={listItems}
        currentPage={paged.currentPage}
        ranges={Array.from({ length: paged.totalPages }, (_, index) => {
          const items = collectionHymns.slice(index * HYMNS_PER_PAGE, (index + 1) * HYMNS_PER_PAGE);
          return `${items[0].number}–${items[items.length - 1].number}`;
        })}
      />
    </>
  );
}
