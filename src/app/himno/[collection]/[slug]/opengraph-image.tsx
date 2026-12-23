import { ImageResponse } from "next/og";
import { collections, getHymn } from "@/lib/hymns/data";
import { OgCard, ogImageSize } from "@/lib/og/OgCard";
import { site } from "@/lib/site-metadata";

export const size = ogImageSize;
export const contentType = "image/png";

type HymnOgParams = { collection: string; slug: string };

export async function generateImageMetadata({ params }: { params: Promise<HymnOgParams> }) {
  const { collection, slug } = await params;
  const hymn = getHymn(collection, slug);
  const alt = hymn ? `${hymn.number}${hymn.suffix} ${hymn.displayTitle} — ${site.name}` : site.name;

  return [
    {
      id: "og",
      alt,
      size: ogImageSize,
      contentType: "image/png"
    }
  ];
}

export default async function HymnOpenGraphImage({ params }: { params: Promise<HymnOgParams> }) {
  const { collection, slug } = await params;
  const hymn = getHymn(collection, slug);
  const collectionLabel = hymn ? collections[hymn.collection]?.label : "Himnario";
  const title = hymn?.displayTitle ?? site.name;
  const numberLabel = hymn ? `${hymn.number}${hymn.suffix}` : "";
  const kickerColor = hymn?.collection === "special" ? "#adc7f7" : "#ffc250";
  const titleSize = title.length > 36 ? 48 : 64;

  return new ImageResponse(
    (
      <OgCard
        kicker={collectionLabel}
        kickerColor={kickerColor}
        title={title}
        subtitle={numberLabel}
        footer={site.name}
        titleSize={titleSize}
      />
    ),
    size
  );
}
