import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://masalale.github.io",
  base: "/Portfolio",
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false }, // overlaps CursorBlob / reel UI
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Lora",
      cssVariable: "--font-body-family",
      weights: ["400 700"],
      styles: ["normal"],
    },
    {
      provider: fontProviders.local(),
      name: "Boliens",
      cssVariable: "--font-boliens",
      options: {
        variants: [
          { src: ["./src/assets/fonts/Boliens.woff2"], weight: 400, style: "normal" },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "CharimaShareneDemo",
      cssVariable: "--font-charima",
      options: {
        variants: [
          { src: ["./src/assets/fonts/CharimaShareneDemo.woff2"], weight: 400, style: "normal" },
        ],
      },
    },
  ],
});
