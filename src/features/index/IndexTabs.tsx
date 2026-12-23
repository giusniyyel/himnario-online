import { OfflineAwareLink } from "@/components/navigation/OfflineAwareLink";

const tabs = [
  { id: "normal", href: "/coleccion/normal", label: "Normales" },
  { id: "special", href: "/coleccion/special", label: "Especiales" },
  { id: "alphabetical", href: "/indice", label: "A–Z" }
] as const;

export function IndexTabs({ active }: { active: (typeof tabs)[number]["id"] }) {
  return (
    <nav aria-label="Índices" className="grid grid-cols-3 gap-1 rounded-full bg-[var(--surface-low)] p-1">
      {tabs.map((tab) => (
        <OfflineAwareLink
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === active ? "page" : undefined}
          className="flex min-h-11 items-center justify-center rounded-full text-sm font-extrabold text-[var(--on-surface-variant)] aria-[current=page]:bg-[var(--accent)] aria-[current=page]:text-[var(--on-accent)]"
        >
          {tab.label}
        </OfflineAwareLink>
      ))}
    </nav>
  );
}
