import { createRobotsConfig } from "./site-robots";

describe("createRobotsConfig", () => {
  it("allows indexing in production except personal routes", () => {
    expect(createRobotsConfig({ siteUrl: "https://himnario.giusniyyel.dev", vercelEnv: "production" })).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/favoritos", "/configuracion"]
      },
      sitemap: "https://himnario.giusniyyel.dev/sitemap.xml"
    });
  });

  it("blocks indexing on preview deployments", () => {
    expect(createRobotsConfig({ siteUrl: "https://preview.vercel.app", vercelEnv: "preview" })).toEqual({
      rules: {
        userAgent: "*",
        disallow: "/"
      },
      sitemap: "https://preview.vercel.app/sitemap.xml"
    });
  });
});
