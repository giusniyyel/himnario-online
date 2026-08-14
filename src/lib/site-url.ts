export const PRODUCTION_SITE_URL = "https://himnario.giusniyyel.dev";

export type SiteUrlEnv = {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_URL?: string;
  VERCEL_ENV?: string;
};

export function getSiteUrl(env: SiteUrlEnv | NodeJS.ProcessEnv = process.env) {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");

  if (configured) {
    return configured;
  }

  if (env.VERCEL_ENV === "production") {
    return PRODUCTION_SITE_URL;
  }

  if (env.VERCEL_URL) {
    return `https://${env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}
