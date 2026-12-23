import { expect, test } from "@playwright/test";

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
