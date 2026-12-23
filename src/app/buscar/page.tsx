import { Suspense } from "react";
import { SearchPage } from "@/features/search/SearchPage";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata({
  title: "Buscar",
  description: "Busca himnos por título, número o letra en el Himnario Rayos de Esperanza.",
  path: "/buscar",
  noIndex: true
});

export default function BuscarPage() {
  return (
    <Suspense fallback={<p className="py-16 text-center">Cargando búsqueda…</p>}>
      <SearchPage />
    </Suspense>
  );
}
