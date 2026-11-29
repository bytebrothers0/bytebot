import { defineConfig } from "vite";
import preact from "@preact/preset-vit
e";
import path from "node:path";

export default defineConfig({
  plugins: [preact()],
  build: {
    outDir: path.resolve(__dirname, "../public"),
    emptyOutDir: false,
    lib: {
      entry: path.resolve(__dirname, "src/main.tsx"),
      name: "ByteBotWidget",
      formats: ["iife"],
      fileName: "widget.js",
    },
    rollupOptions: {
      external: [],
      output: {
        globals: {},
      },
    },
  },
});
