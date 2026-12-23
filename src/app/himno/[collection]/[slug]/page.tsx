import { notFound } from "next/navigation";
import { HymnStructuredData } from "@/components/seo/HymnStructuredData";
import { ReaderPage } from "@/features/reader/ReaderPage";
import { collections, getHymn, getHymnsByCollection, hymns } from "@/lib/hymns/data";
import { getAdjacentHymns, HYMNS_PER_PAGE } from "@/lib/hymns/pagination";
import { getCollectionPageHref, getHymnPath } from "@/lib/hymns/urls";
import { createHymnMetadata } from "@/lib/site-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return hymns.map((hymn) => ({
    collection: hymn.collection,
    slug: hymn.slug
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ collection: string; slug: string }> }) {
  const { collection, slug } = await params;
  const hymn = getHymn(collection, slug);

  if (!hymn) {
    return {};
  }

  const collectionLabel = collections[hymn.collection]?.label ?? "Himnario";
  const excerpt = hymn.plainText.slice(0, 140).replace(/\s+/g, " ").trim();

  return createHymnMetadata({
    hymnTitle: `${hymn.number}${hymn.suffix} ${hymn.displayTitle}`,
    collectionLabel,
    excerpt,
    path: getHymnPath(hymn)
  });
}

export default async function HymnRoute({ params }: { params: Promise<{ collection: string; slug: string }> }) {
  const { collection, slug } = await params;
  const hymn = getHymn(collection, slug);

  if (!hymn) {
    notFound();
  }

  const collectionLabel = collections[hymn.collection]?.label ?? "Himnario";
  const siblings = getHymnsByCollection(hymn.collection);
  const { previous, next } = getAdjacentHymns(siblings, hymn.id);
  // Opened directly, "back" goes to the index page that lists this hymn.
  const returnTarget = {
    href: getCollectionPageHref(hymn.collection, Math.floor(siblings.indexOf(hymn) / HYMNS_PER_PAGE) + 1),
    label: collectionLabel,
    source: "collection" as const,
    preferHistory: false
  };

  return (
    <>
      <HymnStructuredData hymn={hymn} collectionLabel={collectionLabel} />
      <ReaderPage hymn={hymn} returnTarget={returnTarget} previous={previous} next={next} />
    </>
  );
}
