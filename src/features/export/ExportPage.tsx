import { DownloadButton } from "@/components/export/DownloadButton";

const guides = [
  {
    name: "OpenLP",
    format: "OpenLyrics (XML) u OpenSong",
    steps: [
      "Descarga el archivo y, si es un ZIP, descomprímelo.",
      "En OpenLP abre Archivo ‣ Importar ‣ Canción (File ‣ Import ‣ Song).",
      "Elige OpenLyrics u OpenSong, agrega los archivos y finaliza."
    ]
  },
  {
    name: "Quelea",
    format: "OpenLyrics (XML) u OpenSong",
    steps: [
      "Descarga el archivo.",
      "En Quelea abre Base de datos ‣ Importar (Database ‣ Import) y elige el formato.",
      "Selecciona el archivo descargado. Si no lo acepta, prueba con el otro formato."
    ]
  },
  {
    name: "OpenSong",
    format: "OpenSong",
    steps: [
      "Descarga el archivo y, si es un ZIP, descomprímelo.",
      "Copia los archivos (no llevan extensión) a la carpeta Songs de OpenSong.",
      "Si tu navegador agrega una extensión como .xml, quítala del nombre."
    ]
  },
  {
    name: "EasyWorship",
    format: "Texto (.txt)",
    steps: [
      "Descarga el archivo y, si es un ZIP, descomprímelo.",
      "Crea una canción nueva y usa el botón Importar del editor, junto al de la impresora.",
      "Revisa las diapositivas: cada bloque separado por una línea en blanco es una. Ctrl+Enter crea una nueva."
    ]
  },
  {
    name: "ProPresenter y Holyrics",
    format: "Texto (.txt)",
    steps: [
      "Descarga el archivo.",
      "Usa la opción de importar texto de tu programa.",
      "Si tu versión no la tiene, abre el .txt, copia la letra y pégala en una canción nueva."
    ]
  }
];

export function ExportPage() {
  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      <h1 className="lyric-font text-3xl font-bold text-[var(--accent)]">Proyectar los himnos</h1>
      <p className="text-sm text-[var(--on-surface-variant)]">
        Descarga un himno desde su página, la lista del culto desde “Mi culto”, o el himnario completo aquí.
      </p>

      <DownloadButton ids={null} name="Himnario Rayos de Esperanza" label="Descargar el himnario completo" />

      {guides.map((guide) => (
        <section
          key={guide.name}
          className="space-y-2 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-lowest)] p-5"
        >
          <h2 className="lyric-font text-xl font-bold">{guide.name}</h2>
          <p className="text-sm font-bold text-[var(--secondary)]">Formato: {guide.format}</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-6">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
