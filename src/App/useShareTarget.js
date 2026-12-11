import { useEffect, useRef, useState } from "react";
import { SHARE_CACHE, SHARED_IMAGE_KEY } from "./constants";

export function useShareTarget(onOpenEntryTab) {
  const [pendingSharedFile, setPendingSharedFile] = useState(null);
  const [shareError, setShareError] = useState("");
  const readingShareRef = useRef(false);
  const onOpenEntryTabRef = useRef(onOpenEntryTab);
  onOpenEntryTabRef.current = onOpenEntryTab;

  async function checkPendingSharedImage() {
    if (readingShareRef.current || !("caches" in window)) return;
    readingShareRef.current = true;

    try {
      const cache = await caches.open(SHARE_CACHE);
      const cacheUrl = new URL(SHARED_IMAGE_KEY, window.location.origin).href;
      const cachedRes =
        (await cache.match(cacheUrl)) || (await cache.match(SHARED_IMAGE_KEY));

      if (cachedRes) {
        const blob = await cachedRes.blob();
        await cache.delete(cacheUrl);
        await cache.delete(SHARED_IMAGE_KEY);

        if (blob.size > 0) {
          const mimeType =
            blob.type && blob.type.startsWith("image/")
              ? blob.type
              : "image/jpeg";
          const file = new File([blob], "shared-receipt.jpg", {
            type: mimeType,
          });
          setShareError("");
          onOpenEntryTabRef.current?.();
          setPendingSharedFile({ file, id: Date.now() });
        } else {
          setShareError(
            "Shared screenshot was empty. Try uploading via Smart Scan Bill."
          );
        }
      }
    } catch (err) {
      console.error("Failed to read shared cache:", err);
      setShareError("Could not read shared screenshot. Try Smart Scan Bill.");
    } finally {
      const params = new URLSearchParams(window.location.search);
      if (
        params.has("shared") ||
        params.has("tab") ||
        params.has("share_error")
      ) {
        if (params.get("share_error") === "1") {
          setShareError(
            "Could not capture the shared image. Try uploading via Smart Scan Bill."
          );
        }
        window.history.replaceState({ view: "tab", tab: "entry" }, "", "/");
      }
      readingShareRef.current = false;
    }
  }

  // Run share check on initial launch AND whenever app returns to foreground
  useEffect(() => {
    checkPendingSharedImage();

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        checkPendingSharedImage();
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  return {
    pendingSharedFile,
    clearPendingSharedFile: () => setPendingSharedFile(null),
    shareError,
    clearShareError: () => setShareError(""),
  };
}