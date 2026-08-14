import {
  canUseReturnHistory,
  readReturnNavigationIntent,
  writeReturnNavigationIntent
} from "./return-navigation";

describe("return navigation", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("matches the hymn pathname even if the stored target had query params", () => {
    writeReturnNavigationIntent({
      source: "catalog",
      sourceHref: "/coleccion/normal?pagina=2",
      targetHref: "/himno/normal/25-me-liberto?from=catalog&pagina=2"
    });

    expect(canUseReturnHistory("/himno/normal/25-me-liberto", "catalog")).toBe(true);
  });

  it("keeps a fresh catalog intent when the user opens an adjacent hymn", () => {
    writeReturnNavigationIntent({
      source: "catalog",
      sourceHref: "/coleccion/normal?pagina=2",
      targetHref: "/himno/normal/25-me-liberto"
    });

    expect(canUseReturnHistory("/himno/normal/26-cristo-te-llama", "catalog")).toBe(false);
    expect(readReturnNavigationIntent()?.sourceHref).toBe("/coleccion/normal?pagina=2");
  });
});
