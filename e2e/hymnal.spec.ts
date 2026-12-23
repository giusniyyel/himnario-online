import { expect, test, type Page } from "@playwright/test";

const searchbox = (page: Page) => page.getByRole("searchbox", { name: "Buscar himnos" });
const results = (page: Page) => page.locator("[data-hymn-row]");

test("opens a hymn by typing its number and pressing Enter", async ({ page }) => {
  await page.goto("/");
  await searchbox(page).fill("2");
  await expect(results(page).first()).toContainText("No Quiero Estar Ligado");
  await searchbox(page).press("Enter");

  await expect(page).toHaveURL("/himno/normal/2-no-quiero-estar-ligado");
  await expect(page.getByRole("link", { name: "Volver a Buscar" })).toHaveAttribute("href", "/?q=2");
});

test("shows the book cover, which gives way to results while searching", async ({ page }) => {
  await page.goto("/");
  const title = page.getByRole("heading", { level: 1, name: "Himnario Rayos de Esperanza" });
  await expect(title).toBeInViewport({ ratio: 1 });

  await searchbox(page).fill("rey");
  await expect(title.locator("..")).toHaveClass("sr-only");
  await expect(searchbox(page)).toBeFocused();
});

test("lists every suffixed hymn that shares a number", async ({ page }) => {
  await page.goto("/");
  await searchbox(page).fill("133");

  await expect(results(page)).toHaveCount(3);
});

test("searches the lyrics while typing, and clearing brings the home screen back", async ({ page }) => {
  await page.goto("/");
  await searchbox(page).pressSequentially("mansion");

  await expect(page.locator("mark", { hasText: /mansión/i }).first()).toBeVisible();
  await expect(page).toHaveURL("/?q=mansion");

  await page.getByRole("button", { name: "Limpiar búsqueda" }).click();
  await expect(page).toHaveURL("/");
  await expect(results(page)).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Índice del himnario" })).toBeVisible();
});

test("old search links land on the home search", async ({ page }) => {
  await page.goto("/buscar?q=mas+alla");

  await expect(page).toHaveURL(/\/\?q=mas(\+|%20)alla/);
  await expect(page.getByRole("link", { name: /Más Allá Del Sol/i })).toBeVisible();
});

test("opens a hymn and persists favorite locally", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");
  await expect(page.getByRole("heading", { name: /Más Allá Del Sol/i })).toBeVisible();

  const favoriteButton = page.getByRole("button", { name: /Favorito/ });
  await favoriteButton.click();
  await expect(favoriteButton).toHaveAttribute("aria-pressed", "true");
  await page.goto("/culto?ver=favoritos");

  await expect(page.getByRole("link", { name: /Más Allá Del Sol/i })).toBeVisible();
});

test("reader back link returns to favorites when opened from favorites", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");

  const favoriteButton = page.getByRole("button", { name: /Favorito/ });
  await favoriteButton.click();
  await expect(favoriteButton).toHaveAttribute("aria-pressed", "true");

  await page.goto("/culto?ver=favoritos");
  await page.getByRole("link", { name: /Más Allá Del Sol/i }).click();

  await expect(page).toHaveURL("/himno/normal/1-mas-alla-del-sol");
  await expect(page.getByRole("link", { name: "Volver a Favoritos" })).toHaveAttribute("href", "/culto?ver=favoritos");
});

test("reader return goes back to the same search results position", async ({ page }) => {
  await page.goto("/?q=rey");
  const result = page.locator("[data-hymn-row]").nth(20);
  await result.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(40);

  await result.click();
  await expect(page).not.toHaveURL(/from=/);
  await expect(page.getByRole("link", { name: "Volver a Buscar" })).toHaveAttribute("href", "/?q=rey");

  await page.getByRole("link", { name: "Volver a Buscar" }).click();

  await expect(page).toHaveURL(/\/\?q=rey/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(40);
});

test("reader return restores the paginated catalog page and scroll", async ({ page }) => {
  await page.goto("/coleccion/normal/2");
  const result = page.locator("[data-hymn-row]").nth(12);
  await result.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

  await result.click();
  await expect(page).not.toHaveURL(/from=/);
  await expect(page.getByRole("link", { name: "Volver a Himnos Normales" })).toHaveAttribute(
    "href",
    "/coleccion/normal/2"
  );

  await page.getByRole("link", { name: "Volver a Himnos Normales" }).click();

  await expect(page).toHaveURL(/\/coleccion\/normal\/2/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
});

test("direct hymn pages fall back to the hymn collection", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");

  await expect(page.getByRole("link", { name: "Volver a Himnos Normales" })).toHaveAttribute("href", "/coleccion/normal");
});

const readerState = () => ({
  scale: document.documentElement.style.getPropertyValue("--reader-scale"),
  align: document.documentElement.style.getPropertyValue("--reader-align"),
  theme: document.documentElement.dataset.theme
});

test("reading settings apply on every screen and survive reloads", async ({ page }) => {
  await page.goto("/configuracion");
  await page.getByRole("button", { name: "Aumentar texto" }).click();
  await page.getByRole("button", { name: "Centro" }).click();
  await page.getByRole("button", { name: "Oscuro" }).click();

  for (const path of ["/", "/indice", "/himno/normal/2-no-quiero-estar-ligado"]) {
    await page.goto(path);
    await expect.poll(() => page.evaluate(readerState)).toEqual({ scale: "1.1", align: "center", theme: "dark" });
  }

  await page.getByRole("button", { name: "Letra" }).click();
  await page.getByRole("button", { name: "Restablecer tamaño de texto" }).click();
  await expect.poll(() => page.evaluate(readerState)).toMatchObject({ scale: "1" });
});

test("the chorus can be shown as it is sung", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");
  const chorus = page.getByRole("heading", { name: "Coro" });
  await expect(chorus).toHaveCount(1);

  await page.getByRole("button", { name: "Letra" }).click();
  await page.getByRole("button", { name: "Como se canta" }).click();

  await expect(chorus).toHaveCount(3);
});

test("turning pages keeps back pointing at where the reader came from", async ({ page }) => {
  await page.goto("/coleccion/normal");
  await page.getByRole("link", { name: /Más Allá Del Sol/i }).click();
  await expect(page).toHaveURL("/himno/normal/1-mas-alla-del-sol");
  await page.getByRole("link", { name: /Siguiente/ }).click();
  await expect(page).toHaveURL("/himno/normal/2-no-quiero-estar-ligado");

  await page.goBack();
  await expect(page).toHaveURL("/coleccion/normal");
});

test("searches for another hymn from the reader", async ({ page }) => {
  await page.goto("/coleccion/normal");
  await page.getByRole("link", { name: /Más Allá Del Sol/i }).click();
  await expect(page).toHaveURL("/himno/normal/1-mas-alla-del-sol");

  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  const box = page.getByRole("dialog", { name: "Buscar himno" }).getByRole("searchbox");
  await expect(box).toBeFocused();
  await box.fill("3");
  await box.press("Enter");
  await expect(page).toHaveURL("/himno/normal/3-veremos-al-rey");

  // The jump replaced the page, so back still leaves the reader.
  await page.goBack();
  await expect(page).toHaveURL("/coleccion/normal");
});

test("builds a service list and downloads it", async ({ page }) => {
  for (const slug of ["1-mas-alla-del-sol", "2-no-quiero-estar-ligado"]) {
    await page.goto(`/himno/normal/${slug}`);
    await page.getByRole("button", { name: "Mi culto" }).click();
  }

  await page.goto("/culto");
  const items = page.getByRole("list", { name: "Lista del culto" }).getByRole("listitem");
  await expect(items).toHaveCount(2);
  await page.getByRole("button", { name: "Subir No Quiero Estar Ligado" }).click();
  await expect(items.first()).toContainText("No Quiero Estar Ligado");

  await page.getByRole("button", { name: "Descargar para proyectar" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /^OpenSong/ }).click();
  expect((await download).suggestedFilename()).toBe("Lista del culto - OpenSong.zip");
});

test("downloads a single hymn as a text file", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");
  await page.getByRole("button", { name: "Bajar" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /^Texto/ }).click();

  expect((await download).suggestedFilename()).toBe("001 Más Allá Del Sol.txt");
});

test("old favorites links land on the favorites tab", async ({ page }) => {
  await page.goto("/favoritos");

  await expect(page).toHaveURL("/culto?ver=favoritos");
  await expect(page.getByRole("button", { name: "Favoritos" })).toHaveAttribute("aria-pressed", "true");
});

test("configuration shows info link rows", async ({ page }) => {
  await page.goto("/configuracion");

  await expect(page.getByRole("link", { name: "Acerca de" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Términos de uso" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Política de privacidad" })).toBeVisible();

  await page.getByRole("link", { name: "Acerca de" }).click();
  await expect(page).toHaveURL("/acerca");

  await page.goto("/configuracion");
  await page.getByRole("link", { name: "Política de privacidad" }).click();
  await expect(page.getByRole("heading", { name: "Política de privacidad" })).toBeVisible();

  await page.goto("/configuracion");
  await page.getByRole("link", { name: "Términos de uso" }).click();
  await expect(page.getByRole("heading", { name: "Términos de uso" })).toBeVisible();
});

test("about page shows project details", async ({ page }) => {
  await page.goto("/acerca");

  await expect(page.getByText("Cantad a Jehová cántico nuevo")).toBeVisible();
  await expect(page.getByText("— Salmo 149:1")).toBeVisible();
  await expect(page.getByRole("main").getByText("Iglesia de Dios en México", { exact: true })).toBeVisible();
  await expect(page.getByText("Versión 0.1.0")).toBeVisible();
  await expect(page.getByText("406 himnos")).toBeVisible();
  await expect(page.getByText("Diseñado por y para la iglesia.")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: /Daniel Campos/ })).toHaveAttribute(
    "href",
    "https://www.giusniyyel.dev/"
  );
});

test("home page HTML does not embed full hymn lyrics", async ({ request }) => {
  const response = await request.get("/");
  const html = await response.text();

  expect(html).not.toContain("Hasta el día en que lleguemos");
  expect(html).not.toContain("Requires JavaScript");
});

test("hymn pages expose a clean canonical, unique og image, and next hymn link", async ({ page, request }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/himno\/normal\/1-mas-alla-del-sol$/
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /\/himno\/normal\/1-mas-alla-del-sol\/opengraph-image/
  );
  await expect(page.getByRole("link", { name: /Siguiente/ })).toHaveAttribute(
    "href",
    "/himno/normal/2-no-quiero-estar-ligado"
  );

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ogImage).toBeTruthy();
  // Its absolute URL points at the configured site, so ask this server for the same path.
  const imageResponse = await request.get(new URL(ogImage!).pathname);
  expect(imageResponse.status()).toBe(200);
  expect(imageResponse.headers()["content-type"]).toContain("image/png");

  const html = await page.content();
  expect(html).not.toContain("Requires JavaScript");
});

test("the alphabetical index links to individual hymns", async ({ page }) => {
  await page.goto("/indice");

  await expect(page.getByRole("link", { name: /Más Allá Del Sol/i })).toHaveAttribute(
    "href",
    "/himno/normal/1-mas-alla-del-sol"
  );
});

test("sitemap includes hymns and collection pagination", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  const body = await response.text();

  expect(response.status()).toBe(200);
  expect(body).toContain("/himno/normal/1-mas-alla-del-sol");
  expect(body).toContain("/coleccion/normal/2");
  expect(body).toContain("/indice");
  expect(body).not.toContain("/culto");
  expect(body).not.toContain("/buscar");
  expect(body).not.toContain("pagina=");
});

test("out-of-range collection pages are not found", async ({ request }) => {
  const response = await request.get("/coleccion/normal/99");

  expect(response.status()).toBe(404);
});

test("legacy collection query pagination redirects to the path URL", async ({ request }) => {
  const response = await request.get("/coleccion/normal?pagina=2");

  expect(response.status()).toBe(200);
  expect(response.url()).toMatch(/\/coleccion\/normal\/2$/);
});

test("tracking query params redirect to the clean hymn URL", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol?from=catalog&pagina=2");

  await expect(page).toHaveURL("/himno/normal/1-mas-alla-del-sol");
});

test.describe("without javascript", () => {
  test.use({ javaScriptEnabled: false });

  test("collection page 2 lists hymns 25+ in the HTML", async ({ page }) => {
    await page.goto("/coleccion/normal/2");

    await expect(page.getByRole("link", { name: /Me Liberto/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Más Allá Del Sol/i })).toHaveCount(0);
  });
});

test("the end of a hymn scrolls clear of the reader bar", async ({ page }) => {
  await page.goto("/himno/normal/1-mas-alla-del-sol");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  const lyrics = await page.locator("article > div.rounded-2xl").boundingBox();
  const bar = await page.getByRole("navigation", { name: "Cambiar de himno" }).boundingBox();

  expect(lyrics!.y + lyrics!.height).toBeLessThanOrEqual(bar!.y);
});
