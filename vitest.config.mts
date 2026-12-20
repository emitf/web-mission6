// Vitest setup, following the Next.js guide (node_modules/next/dist/docs/app/guides/testing/vitest.md).
// The guide uses the vite-tsconfig-paths plugin for the "@/..." imports, but
// this Vite version does that by itself (resolve.tsconfigPaths), and told me so.
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      // "server-only" stops server code from being imported in the browser.
      // Tests aren't the browser, so here it's replaced with an empty file.
      "server-only": fileURLToPath(new URL("./src/test/empty.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // The API tests change the in-memory store, so each file gets its own
    isolate: true,
  },
});
