import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site-metadata";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: absoluteUrl("/"),
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "browser"],
    background_color: site.backgroundColor,
    shortcuts: [
      { name: "Buscar", url: "/buscar" },
      { name: "Mi culto", url: "/culto" }
    ],
    theme_color: site.themeColor,
    lang: site.language,
    dir: "ltr",
    categories: ["music", "books", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }
    ]
  };
}
