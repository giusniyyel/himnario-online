import { BookOpenText, House, ListMusic } from "lucide-react";

export const navigationItems = [
  { href: "/", label: "Inicio", icon: House, matches: (path: string) => path === "/" },
  {
    href: "/coleccion/normal",
    label: "Índice",
    icon: BookOpenText,
    matches: (path: string) => path.startsWith("/coleccion") || path === "/indice"
  },
  { href: "/culto", label: "Mi culto", icon: ListMusic, matches: (path: string) => path.startsWith("/culto") }
];
