import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-static";

/** A new version string is what tells browsers there is a new deploy to download. */
export async function GET() {
  const source = await readFile(path.join(process.cwd(), "src/service-worker/sw.js"), "utf8");
  const version = process.env.VERCEL_GIT_COMMIT_SHA ?? Date.now().toString(36);

  return new Response(source.replace("__VERSION__", version), {
    headers: { "Content-Type": "application/javascript; charset=utf-8" }
  });
}
