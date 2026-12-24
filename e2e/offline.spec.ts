import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("works with no internet after the first visit", async ({ page, context }) => {
  test.setTimeout(180_000);
  await page.goto("/");
  await expect(page.getByText("Listo para usar sin internet")).toBeVisible({ timeout: 150_000 });

  await context.setOffline(true);

  // A hymn that was never opened.
  await page.getByRole("searchbox", { name: "Buscar himnos" }).fill("9");
  await page.getByRole("searchbox", { name: "Buscar himnos" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Excelso Don" })).toBeVisible();

  // Searching from the reader needs the hymn data.
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  const box = page.getByRole("dialog").getByRole("searchbox");
  await box.fill("3");
  await box.press("Enter");
  await expect(page.getByRole("heading", { name: "Veremos Al Rey" })).toBeVisible();

  await page.goto("/buscar?q=mansion");
  await expect(page.locator("mark").first()).toBeVisible();

  // The ZIP code is loaded on demand, so it has to be stored too.
  await page.goto("/exportar");
  await page.getByRole("button", { name: "Descargar el himnario completo" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /^OpenLyrics/ }).click();
  expect((await download).suggestedFilename()).toMatch(/\.zip$/);

  for (const path of ["/indice", "/coleccion/special/2", "/culto", "/configuracion"]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

/** Taps a bottom tab and waits until its page is showing. */
async function openTab(page: Page, name: string, path: string, within: number) {
  const tabs = page.getByRole("navigation", { name: "Navegación principal" });
  await tabs.getByRole("link", { name }).click({ noWaitAfter: true });
  await expect(tabs.locator(`a[href="${path}"][aria-current="page"]`)).toBeVisible({ timeout: within });
}

test("tabs stay fast whether or not the network answers", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "The bottom tabs only exist on small screens.");
  test.setTimeout(180_000);

  let answering = true;
  // A stalled request is never answered, while the device still reports being online.
  await context.route("**/*", (route) => (answering ? route.continue() : undefined));
  await page.goto("/");
  await expect(page.getByText("Listo para usar sin internet")).toBeVisible({ timeout: 150_000 });

  await test.step("good network: switches without reloading", async () => {
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => Object.assign(window, { sameDocument: true }));
    await openTab(page, "Mi culto", "/culto", 2000);
    expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
  });

  await test.step("signal drops: one slow tap at most", async () => {
    answering = false;
    await openTab(page, "Índice", "/coleccion/normal", 2500);
    await openTab(page, "Inicio", "/", 1500);
  });

  await test.step("opened with no working network", async () => {
    await page.reload();
    await openTab(page, "Índice", "/coleccion/normal", 1500);
    await openTab(page, "Mi culto", "/culto", 1500);
    await openTab(page, "Inicio", "/", 1500);
    await page.goBack();
    await expect(page).toHaveURL(/\/culto$/);
    await expect(page.locator("main h1")).toBeVisible();
  });
});
