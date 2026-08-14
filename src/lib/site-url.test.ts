import { getSiteUrl, PRODUCTION_SITE_URL } from "./site-url";

describe("getSiteUrl", () => {
  it("prefers NEXT_PUBLIC_SITE_URL without a trailing slash", () => {
    expect(
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://himnario.giusniyyel.dev/",
        VERCEL_URL: "preview.vercel.app",
        VERCEL_ENV: "preview"
      })
    ).toBe(PRODUCTION_SITE_URL);
  });

  it("uses the production domain instead of VERCEL_URL in production", () => {
    expect(
      getSiteUrl({
        VERCEL_URL: "himnario-online.vercel.app",
        VERCEL_ENV: "production"
      })
    ).toBe(PRODUCTION_SITE_URL);
  });

  it("uses VERCEL_URL on preview deployments", () => {
    expect(
      getSiteUrl({
        VERCEL_URL: "himnario-online-git-seo.vercel.app",
        VERCEL_ENV: "preview"
      })
    ).toBe("https://himnario-online-git-seo.vercel.app");
  });

  it("falls back to localhost", () => {
    expect(getSiteUrl({})).toBe("http://localhost:3000");
  });
});
