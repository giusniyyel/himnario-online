import { WebApplicationStructuredData } from "@/components/seo/WebApplicationStructuredData";
import { LibraryHome } from "@/features/hymnal/LibraryHome";
import { hymns } from "@/lib/hymns/data";
import { toHymnListItems } from "@/lib/hymns/list-item";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata({
  title: "Inicio",
  description: "Explora los himnos normales y especiales del Himnario Rayos de Esperanza.",
  path: "/",
  absoluteTitle: true
});

export default function HomePage() {
  return (
    <>
      <WebApplicationStructuredData />
      <LibraryHome hymns={toHymnListItems(hymns)} />
    </>
  );
}
