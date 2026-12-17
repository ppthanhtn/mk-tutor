import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained dist/index.html (scripts, styles and fonts inlined): it opens by double-click,
// with no server and no network.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: "./",
  server: { port: 5173 },
});
