import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

/** Stamps dist/sw.js with a build id, so every deploy is seen as a new version (auto-update). */
function stampServiceWorker(): Plugin {
  let outDir = "dist";
  return {
    name: "stamp-sw",
    apply: "build",
    configResolved(c) {
      outDir = c.build.outDir;
    },
    closeBundle() {
      const file = join(outDir, "sw.js");
      const id = process.env.GITHUB_SHA?.slice(0, 12) || Date.now().toString(36);
      writeFileSync(file, readFileSync(file, "utf8").replace("__BUILD__", id));
    },
  };
}

// One self-contained dist/index.html (scripts, styles and fonts inlined): it opens by double-click,
// with no server and no network.
export default defineConfig({
  plugins: [react(), viteSingleFile(), stampServiceWorker()],
  base: "./",
  server: { port: 5173 },
});
