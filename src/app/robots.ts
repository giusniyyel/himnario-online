import type { MetadataRoute } from "next";
import { createRobotsConfig } from "@/lib/site-robots";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return createRobotsConfig({
    siteUrl: getSiteUrl(),
    vercelEnv: process.env.VERCEL_ENV
  });
}
