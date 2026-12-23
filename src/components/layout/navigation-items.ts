import { BookOpenText, Hash, ListMusic, Search } from "lucide-react";

export const navigationItems = [
  { href: "/", label: "Inicio", icon: Hash, matches: (path: string) => path === "/" },
  {
    href: "/coleccion/normal",
    label: "Índice",
    icon: BookOpenText,
    matches: (path: string) => path.startsWith("/coleccion") || path === "/indice"
  },
  { href: "/buscar", label: "Buscar", icon: Search, matches: (path: string) => path.startsWith("/buscar") },
  { href: "/culto", label: "Mi culto", icon: ListMusic, matches: (path: string) => path.startsWith("/culto") }
];
