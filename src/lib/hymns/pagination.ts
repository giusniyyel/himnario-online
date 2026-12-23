import type { HymnCollection } from "./types";

export const HYMNS_PER_PAGE = 24;

export function parsePage(rawPage: string | string[] | undefined, totalPages: number) {
  const value = Array.isArray(rawPage) ? rawPage[0] : rawPage;
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }

  return Math.min(totalPages, Math.trunc(parsed));
}

export function getCollectionPageCount(totalHymns: number) {
  return Math.max(1, Math.ceil(totalHymns / HYMNS_PER_PAGE));
}

export function paginateItems<T>(items: T[], rawPage: string | string[] | undefined, pageSize = HYMNS_PER_PAGE) {
  const totalPages = getCollectionPageCount(items.length);
  const currentPage = parsePage(rawPage, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = items.slice(startIndex, startIndex + pageSize);

  return {
    items: pageItems,
    currentPage,
    totalPages,
    startItem: items.length === 0 ? 0 : startIndex + 1,
    endItem: Math.min(startIndex + pageItems.length, items.length)
  };
}

export function resolveCollectionPageParam(page: string[] | undefined) {
  if (!page || page.length === 0) {
    return 1;
  }

  if (page.length !== 1) {
    return null;
  }

  const [segment] = page;

  if (!/^[1-9]\d*$/.test(segment) || segment === "1") {
    return null;
  }

  return Number(segment);
}

export function buildCollectionStaticParams(hymns: Array<{ collection: HymnCollection }>) {
  const collections = ["normal", "special"] as const;

  return collections.flatMap((collection) => {
    const totalPages = getCollectionPageCount(hymns.filter((hymn) => hymn.collection === collection).length);

    return [
      { collection, page: [] as string[] },
      ...Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({
        collection,
        page: [String(index + 2)]
      }))
    ];
  });
}

export function getAdjacentHymns<T extends { id: string }>(hymns: T[], currentId: string) {
  const index = hymns.findIndex((hymn) => hymn.id === currentId);

  if (index < 0) {
    return { previous: null, next: null };
  }

  return {
    previous: index > 0 ? hymns[index - 1] : null,
    next: index < hymns.length - 1 ? hymns[index + 1] : null
  };
}
