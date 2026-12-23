import { ExportPage } from "@/features/export/ExportPage";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata({
  title: "Proyectar los himnos",
  description:
    "Descarga los himnos en formato OpenSong, OpenLyrics o texto para OpenLP, Quelea, OpenSong, EasyWorship, ProPresenter y Holyrics.",
  path: "/exportar"
});

export default function ExportarPage() {
  return <ExportPage />;
}
