import { ImageResponse } from "next/og";
import { OgCard, ogImageSize } from "@/lib/og/OgCard";
import { site } from "@/lib/site-metadata";

export const alt = site.name;
export const size = ogImageSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <OgCard title={site.name} subtitle={site.organization} footer={site.description} />
    ),
    size
  );
}
