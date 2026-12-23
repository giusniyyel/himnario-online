import { ServiceListPage } from "@/features/service-list/ServiceListPage";
import { hymns } from "@/lib/hymns/data";
import { toHymnListItems } from "@/lib/hymns/list-item";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata({
  title: "Mi culto",
  description: "Arma la lista de himnos del culto, guarda favoritos y descárgalos para proyectarlos.",
  path: "/culto",
  noIndex: true
});

export default function CultoPage() {
  return <ServiceListPage hymns={toHymnListItems(hymns)} />;
}
