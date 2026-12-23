import { WebApplicationStructuredData } from "@/components/seo/WebApplicationStructuredData";
import { HomePage } from "@/features/home/HomePage";
import { hymns } from "@/lib/hymns/data";
import { toHymnListItems } from "@/lib/hymns/list-item";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata({
  title: "Himnario Rayos de Esperanza",
  description:
    "Himnario digital de la Iglesia de Dios en México: abre un himno por su número, busca por letra y úsalo sin internet.",
  path: "/",
  absoluteTitle: true
});

export default function Page() {
  return (
    <>
      <WebApplicationStructuredData />
      <HomePage hymns={toHymnListItems(hymns)} />
    </>
  );
}
