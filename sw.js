// BEGIN GENERATED PRECACHE
const RELEASE = "03d2a135764cedcf38b0";
const ASSET_INTEGRITY = {
  "./index.html": "sha256-MvHNadqakaIbtcZxhdCieTV8Kh69iDLVKjqvPuCli+U=",
  "./manifest.webmanifest": "sha256-Kyxddwer0p79wPQeY+tondPZ1OOHMbvVP65u531qqXA=",
  "./icons/icon-192.png": "sha256-8ggwe6aP5N+WoLPiu94xfOuLpsDeYyzsCWVqLrRohKw=",
  "./icons/icon-512.png": "sha256-q36HmsrEAWcAI1UQrqW7Bp39PttJ/Z9W/XqF/w4FlvA="
};
// END GENERATED PRECACHE

const APP_SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `seimyaku-pwa:${encodeURIComponent(APP_SCOPE.href)}:`;
const CACHE_NAME = `${CACHE_PREFIX}${RELEASE}`;
const ENTRY_URL = new URL("./index.html", APP_SCOPE);
const ENTRY_PATHS = new Set([APP_SCOPE.pathname, ENTRY_URL.pathname]);
const PRECACHE = new Map(Object.entries(ASSET_INTEGRITY).map(([path, integrity]) => [
  new URL(path, APP_SCOPE).href,
  integrity,
]));

function verifiedRequest(url, integrity) {
  return new Request(url, { cache: "reload", integrity, redirect: "error" });
}

self.addEventListener("install", (event) => {
  if (!PRECACHE.has(ENTRY_URL.href)) {
    event.waitUntil(Promise.reject(new Error("Run tools/refresh-pwa.py before publishing.")));
    return;
  }

  // addAll commits the batch only after every response passes its integrity check.
  const requests = Array.from(PRECACHE, ([url, integrity]) => verifiedRequest(url, integrity));
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(requests)));
});

self.addEventListener("activate", (event) => {
  // Cache names are returned in creation order. A newer install may be staging its own cache.
  event.waitUntil(caches.keys().then((names) => {
    const currentIndex = names.indexOf(CACHE_NAME);
    if (currentIndex === -1) return;

    const oldNames = names.slice(0, currentIndex).filter((name) => name.startsWith(CACHE_PREFIX));
    return Promise.all(oldNames.map((name) => caches.delete(name)));
  }));
});

async function loadAsset(url, integrity) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(url);
  if (cached) return cached;

  // Recover a missing entry only if the server still has this release's bytes.
  const response = await fetch(verifiedRequest(url, integrity));
  if (response.ok) {
    try {
      await cache.put(url, response.clone());
    } catch (error) {
      // A full storage quota can prevent caching while the verified response can still be used.
      console.warn("Failed to restore a cached Seimyaku resource.", error);
    }
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== APP_SCOPE.origin || request.headers.has("range")) return;

  const isGameNavigation = request.mode === "navigate" && ENTRY_PATHS.has(url.pathname);
  const assetUrl = isGameNavigation ? ENTRY_URL.href : url.href;
  const integrity = PRECACHE.get(assetUrl);
  if (integrity) event.respondWith(loadAsset(assetUrl, integrity));
});
