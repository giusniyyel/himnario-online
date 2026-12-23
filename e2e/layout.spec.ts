import { expect, test, type Locator, type Page } from "@playwright/test";

const HYMN = "/himno/normal/1-mas-alla-del-sol";
const ROUTES = [
  "/",
  "/?q=rey",
  HYMN,
  "/coleccion/normal",
  "/coleccion/special/2",
  "/indice",
  "/culto",
  "/exportar",
  "/configuracion",
  "/acerca",
  "/terminos",
  "/privacidad",
  "/no-existe"
];

/** An iPhone's notch and home indicator, which a headless browser does not have on its own. */
async function simulateSafeArea(page: Page, insets: Partial<Record<"top" | "right" | "bottom" | "left", number>>) {
  const session = await page.context().newCDPSession(page);
  // Newer than Playwright's protocol types.
  await session.send("Emulation.setSafeAreaInsetsOverride" as never, { insets } as never);
}

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  expect(result).not.toBeNull();
  return result!;
}

for (const route of ROUTES) {
  test(`${route} scrolls fully, without sideways scroll or content under a bar`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState("networkidle");

    const layout = await page.evaluate(() => {
      const root = document.documentElement;
      window.scrollTo(0, root.scrollHeight);

      const bar = [...document.querySelectorAll<HTMLElement>(".bottom-nav-bar")].find((el) => el.offsetHeight > 0);
      const leaves = [...document.querySelectorAll<HTMLElement>("main *")].filter(
        (el) => !el.children.length && el.getBoundingClientRect().height > 1 && !el.closest(".sr-only, dialog, nav.bottom-nav-bar")
      );

      return {
        gutter: parseFloat(getComputedStyle(document.querySelector("main")!).paddingLeft),
        sideways: root.scrollWidth - root.clientWidth,
        covered: bar
          ? Math.max(...leaves.map((el) => el.getBoundingClientRect().bottom)) - bar.getBoundingClientRect().top
          : 0
      };
    });

    expect(layout.gutter).toBeGreaterThanOrEqual(20);
    expect(layout.sideways).toBe(0);
    expect(layout.covered).toBeLessThanOrEqual(0);
  });
}

test("the reader bar sits on the bottom edge of the screen", async ({ page }) => {
  await page.goto(HYMN);
  const bar = await box(page.getByRole("navigation", { name: "Cambiar de himno" }));

  expect(bar.y + bar.height).toBe(page.viewportSize()!.height);
});

test("the reader's search panel starts below the notch", async ({ page }) => {
  await simulateSafeArea(page, { top: 59, bottom: 34 });
  await page.goto(HYMN);
  await page.getByRole("button", { name: "Buscar", exact: true }).click();

  expect((await box(page.getByRole("button", { name: "Cerrar" }))).y).toBeGreaterThanOrEqual(59);
});

test("jumping to a letter leaves its heading below the top bar", async ({ page }) => {
  await simulateSafeArea(page, { top: 59, bottom: 34 });
  await page.goto("/indice");
  await page.locator('a[href="#letra-M"]').click();

  await expect
    .poll(async () => {
      const bar = await box(page.locator("header.top-app-bar"));
      return (await box(page.locator("#letra-M h2"))).y - (bar.y + bar.height);
    })
    .toBeGreaterThanOrEqual(0);
});

for (const width of [667, 844]) {
  test(`stays clear of the notch in landscape at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 390 });
    await simulateSafeArea(page, { left: 59, right: 59, bottom: 21 });
    await page.goto(HYMN);

    const controls = [
      page.locator("article > div.rounded-2xl"),
      page.locator("header.top-app-bar a").first(),
      page.getByRole("link", { name: "Configuración" }),
      page.locator(".reader-bar a, .reader-bar button").first(),
      page.locator(".reader-bar a, .reader-bar button").last()
    ];

    for (const control of controls) {
      const { x, width: controlWidth } = await box(control);
      expect(x).toBeGreaterThanOrEqual(59);
      expect(x + controlWidth).toBeLessThanOrEqual(width - 59);
    }
  });
}
