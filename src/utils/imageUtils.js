const SHARE_CACHE = "expense-share-target-v1";
const SHARED_IMAGE_KEY = "/_shared-receipt";

export function compressImageToBase64(fileOrBlob, maxDim = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(fileOrBlob);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64 = dataUrl.split(",")[1];
        URL.revokeObjectURL(objectUrl);

        resolve({
          base64,
          mimeType: "image/jpeg",
          previewUrl: dataUrl,
        });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image file."));
    };

    img.src = objectUrl;
  });
}

export async function consumeSharedReceipt() {
  if (!("caches" in window)) return null;

  try {
    const cache = await caches.open(SHARE_CACHE);
    const response = await cache.match(SHARED_IMAGE_KEY);
    if (!response) return null;

    const blob = await response.blob();
    await cache.delete(SHARED_IMAGE_KEY);
    return blob;
  } catch (err) {
    console.error("Error reading shared receipt:", err);
    return null;
  }
}