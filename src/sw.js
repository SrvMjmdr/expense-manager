import { clientsClaim } from "workbox-core";
import { cleanupOutdatedCaches, precacheAndRoute } from "workbox-precaching";

const SHARE_CACHE = "expense-ai-share-cache";
const SHARED_IMAGE_KEY = "/shared-receipt-image";

// Register Share Target handler FIRST (before Workbox precaching routes)
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === "POST" && url.pathname === "/share-target") {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();

          // Check "receipt" first, then fall back to any shared file/blob entry
          let imageFile = formData
            .getAll("receipt")
            .find((f) => f && typeof f !== "string" && f.size > 0);

          if (!imageFile) {
            for (const [, value] of formData.entries()) {
              if (value && typeof value !== "string" && value.size > 0) {
                imageFile = value;
                break;
              }
            }
          }

          if (imageFile) {
            // Read raw bytes fully into memory before caching (fixes Android Chrome stream drop)
            const buffer = await imageFile.arrayBuffer();
            const mimeType =
              imageFile.type && imageFile.type.startsWith("image/")
                ? imageFile.type
                : "image/jpeg";

            const cache = await caches.open(SHARE_CACHE);
            const cacheUrl = new URL(SHARED_IMAGE_KEY, self.location.origin).href;

            await cache.put(
              cacheUrl,
              new Response(buffer, {
                headers: {
                  "Content-Type": mimeType,
                  "X-File-Name": encodeURIComponent(
                    imageFile.name || "shared-receipt.jpg"
                  ),
                },
              })
            );

            const redirectUrl = new URL(
              "/?tab=entry&shared=1",
              self.location.origin
            ).href;
            return Response.redirect(redirectUrl, 303);
          }
        } catch (err) {
          console.error("Share target handling failed:", err);
        }

        const fallbackUrl = new URL(
          "/?tab=entry&share_error=1",
          self.location.origin
        ).href;
        return Response.redirect(fallbackUrl, 303);
      })()
    );
  }
});

self.skipWaiting();
clientsClaim();
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST, {
  ignoreURLParametersMatching: [/^tab$/, /^shared$/, /^share_error$/],
});