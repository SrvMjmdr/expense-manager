import { precacheAndRoute, cleanupOutdatedCaches } from "workbox-precaching";

const SHARE_CACHE = "expense-share-target-v1";
const SHARED_IMAGE_KEY = "/_shared-receipt";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Intercept Android Web Share Target image uploads
  if (event.request.method === "POST" && url.pathname === "/share-target") {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const file = formData.get("receipt");

          if (file && file.size > 0) {
            const cache = await caches.open(SHARE_CACHE);
            const headers = new Headers({
              "Content-Type": file.type || "image/jpeg",
              "X-Shared-Filename": encodeURIComponent(file.name || "receipt.jpg"),
            });
            await cache.put(SHARED_IMAGE_KEY, new Response(file, { headers }));
          }
        } catch (err) {
          console.error("Failed to store shared receipt:", err);
        }

        // 303 redirect forces a clean GET request to open the AI Entry tab
        return Response.redirect("/?tab=entry&shared=1", 303);
      })()
    );
    return;
  }
});

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST, {
  ignoreURLParametersMatching: [/.*/],
});