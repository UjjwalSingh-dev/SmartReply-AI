import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import fs from "fs";

function copyExtensionFiles() {
  return {
    name: "copy-extension-files",
    closeBundle() {
      const copies = [
        ["public/manifest.json", "dist/manifest.json"],
        ["public/icon16.png", "dist/icon16.png"],
        ["public/icon48.png", "dist/icon48.png"],
        ["public/icon128.png", "dist/icon128.png"],
        ["src/content/content.css", "dist/content.css"],
      ];
      copies.forEach(([src, dest]) => {
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
          console.log(`✅ Copied ${src} → ${dest}`);
        } else {
          console.warn(`⚠️  Not found: ${src}`);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), copyExtensionFiles()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "src/popup/index.html"),
        content: resolve(__dirname, "src/content/content.js"),
        background: resolve(__dirname, "src/background/background.js"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
        assetFileNames: "[name].[ext]",
      },
    },
  },
});
