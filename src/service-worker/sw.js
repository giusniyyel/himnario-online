/*
 * Served at /sw.js by src/app/sw.js/route.ts, which sets VERSION per deploy.
 * The whole hymnal is stored, pages are served from the cache first, and a new
 * version never takes over until the reader accepts it.
 */
const VERSION = "__VERSION__";
const PREFIX = "himnario-";
const CACHE_NAME = `${PREFIX}${VERSION}`;
const CORE_URLS = ["/", "/culto", "/hymns.json", "/offline.html", "/precache-urls.json"];
const BATCH_SIZE = 8;
/* The network counts as working for this long after it last answered. */
const NETWORK_FRESH_MS = 30_000;
const PROBE_TIMEOUT_MS = 1500;
const PAGE_DATA_TIMEOUT_MS = 1000;

let syncing = null;
let probing = null;
let networkAnsweredAt = 0;

self.addEventListener("install", (event) => {
  const isUpdate = Boolean(self.registration.active);

  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      const missingCore = await storeAll(cache, CORE_URLS);
      const missing = missingCore + (await sync());

      // An update must be complete before it may replace a working offline copy.
      if (missingCore > 0 || (isUpdate && missing > 0)) {
        throw new Error("Precache incomplete");
      }

      // One-time handover from the first worker (`himnario-v5`), which updated itself
      // without asking and cannot serve this version offline.
      if ((await caches.keys()).some((key) => /^himnario-v\d+$/.test(key))) {
        await self.skipWaiting();
      }
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (event.data?.type === "SYNC") {
    event.waitUntil(sync());
  }
});

/** Stores whatever is still missing and reports progress. Resolves to the number that failed. */
function sync() {
  syncing ??= (async () => {
    const cache = await caches.open(CACHE_NAME);
    let urls;

    try {
      const response = (await cache.match("/precache-urls.json")) ?? (await fetch("/precache-urls.json"));
      urls = await response.json();
    } catch {
      await report(0, 0, 1);
      return 1;
    }

    const failed = await storeAll(cache, urls, (done, failures) => report(done, urls.length, failures));
    await report(urls.length, urls.length, failed);
    return failed;
  })().finally(() => {
    syncing = null;
  });

  return syncing;
}

async function report(done, total, failed) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
  clients.forEach((client) => client.postMessage({ type: "STATUS", done, total, failed }));
}

/** Downloads `urls` and every build file they refer to. */
async function storeAll(cache, urls, onProgress) {
  const seen = new Set(urls);
  const assets = [];
  let failed = 0;
  let done = 0;

  async function store(url) {
    try {
      let response = await cache.match(url);

      if (!response) {
        // Build files are content-hashed, so a copy from the previous version is still good.
        response = url.startsWith("/_next/static/") ? await caches.match(url) : undefined;
        response ??= await fetch(url, { cache: "reload" });

        if (!response.ok) {
          throw new Error(`${response.status} ${url}`);
        }

        await cache.put(url, response.clone());
      }

      for (const asset of await findAssets(url, response)) {
        if (!seen.has(asset)) {
          seen.add(asset);
          assets.push(asset);
        }
      }
    } catch {
      failed += 1;
    }
  }

  for (let start = 0; start < urls.length; start += BATCH_SIZE) {
    const batch = urls.slice(start, start + BATCH_SIZE);
    await Promise.all(batch.map(store));
    done += batch.length;
    await onProgress?.(Math.min(done, urls.length - 1), failed);
  }

  while (assets.length > 0) {
    await Promise.all(assets.splice(0, BATCH_SIZE).map(store));
  }

  return failed;
}

/** Scripts, styles and fonts named by a page, a script (lazy chunks) or a stylesheet. */
async function findAssets(url, response) {
  const type = response.headers.get("content-type") ?? "";

  if (!/html|javascript|css/.test(type)) {
    return [];
  }

  const text = await response.clone().text();
  const found = new Set();

  for (const [, path] of text.matchAll(/(?:\/_next\/)?(static\/(?:chunks|media|css)\/[\w.~%/-]+\.(?:js|css|woff2))/g)) {
    found.add(`/_next/${path}`);
  }

  if (type.includes("css")) {
    for (const [, path] of text.matchAll(/url\(\s*["']?(\.\.\/[^"')\s]+)/g)) {
      found.add(new URL(path, new URL(url, self.location.origin)).pathname);
    }
  }

  return [...found];
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  // Client-side navigation data. A tap never waits to find out whether there is a
  // network: unless it answered recently, fail at once so the router loads the stored page.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) {
    if (isNetworkFresh()) {
      event.respondWith(fetchPageData(request));
    } else {
      event.respondWith(Response.error());
      event.waitUntil(probe());
    }
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(respondToNavigation(request, url));
    event.waitUntil(probe());
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, true));
    return;
  }

  event.respondWith(cacheFirst(request, false));
});

function isNetworkFresh() {
  return Date.now() - networkAnsweredAt < NETWORK_FRESH_MS;
}

/** Fetches `request`, giving up unless the whole response arrives within `timeout`. */
async function fetchWithin(request, timeout, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(request, { ...options, signal: controller.signal });
    // Headers can arrive and the body still stall, so read a copy before stopping the timer.
    await response.clone().arrayBuffer();
    networkAnsweredAt = Date.now();
    return response;
  } catch (error) {
    networkAnsweredAt = 0;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function fetchPageData(request) {
  return fetchWithin(request, PAGE_DATA_TIMEOUT_MS).catch(() => Response.error());
}

/** Checks in the background whether the network answers, unless that is already known. */
function probe() {
  if (isNetworkFresh()) {
    return Promise.resolve();
  }

  probing ??= fetchWithin("/manifest.webmanifest", PROBE_TIMEOUT_MS, { method: "HEAD", cache: "no-store" })
    .catch(() => {})
    .finally(() => {
      probing = null;
    });

  return probing;
}

async function respondToNavigation(request, url) {
  // Search moved to the home screen; mirror the server redirect when offline.
  if (url.pathname === "/buscar") {
    return Response.redirect(new URL(`/${url.search}`, url), 308);
  }

  const cache = await caches.open(CACHE_NAME);
  // `?pagina=` is an old link the server redirects; everything else ignores its query offline.
  const cached = url.searchParams.has("pagina") ? undefined : await cache.match(url.pathname);

  if (cached) {
    return cached;
  }

  try {
    return await fetch(request);
  } catch {
    return (await cache.match(url.pathname)) ?? (await cache.match("/offline.html")) ?? Response.error();
  }
}

async function cacheFirst(request, keep) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreVary: true });

  if (cached) {
    return cached;
  }

  const response = await fetch(request);

  if (keep && response.ok) {
    await cache.put(request, response.clone());
  }

  return response;
}
