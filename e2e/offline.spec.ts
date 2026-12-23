import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("works with no internet after the first visit", async ({ page, context }) => {
  test.setTimeout(180_000);
  await page.goto("/");
  await expect(page.getByText("Listo para usar sin internet")).toBeVisible({ timeout: 150_000 });

  await context.setOffline(true);

  // A hymn that was never opened.
  await page.getByRole("button", { name: "9", exact: true }).click();
  await page.getByRole("button", { name: "Abrir" }).click();
  await expect(page.getByRole("heading", { name: "Excelso Don" })).toBeVisible();

  // The jump keypad needs hymn data.
  await page.getByRole("button", { name: "Ir a" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "3", exact: true }).click();
  await dialog.getByRole("button", { name: "Abrir" }).click();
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
