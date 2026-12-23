import { AlphabeticalPage } from "@/features/index/AlphabeticalPage";
import { hymns } from "@/lib/hymns/data";
import { toHymnListItems } from "@/lib/hymns/list-item";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata({
  title: "Índice alfabético",
  description: "Todos los himnos del Himnario Rayos de Esperanza ordenados por título, de la A a la Z.",
  path: "/indice"
});

export default function IndicePage() {
  return <AlphabeticalPage hymns={toHymnListItems(hymns)} />;
}
