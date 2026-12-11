import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config";

export default defineConfig({
  headLinkOptions: {
    preset: "2023",
  },
  preset: {
    ...minimal2023Preset,
    transparent: {
      ...minimal2023Preset.transparent,
      padding: 0,
    },
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0,
      resizeOptions: {
        fit: "contain",
        background: "#2563eb",
      },
    },
    apple: {
      ...minimal2023Preset.apple,
      padding: 0,
      resizeOptions: {
        fit: "contain",
        background: "#2563eb",
      },
    },
  },
  images: ["public/icon.svg"],
});