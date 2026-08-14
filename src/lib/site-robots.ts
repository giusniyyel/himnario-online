import type { MetadataRoute } from "next";

export function createRobotsConfig({
  siteUrl,
  vercelEnv
}: {
  siteUrl: string;
  vercelEnv?: string;
}): MetadataRoute.Robots {
  if (vercelEnv && vercelEnv !== "production") {
    return {
      rules: {
        userAgent: "*",
        disallow: "/"
      },
      sitemap: `${siteUrl}/sitemap.xml`
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/favoritos", "/configuracion"]
    },
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
