// Astro builds every page to plain HTML ahead of time. `format: "file"` keeps
// the old addresses (halo-design-system.html, not halo-design-system/), so
// links people already have keep working.
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://christinadoolan.com",
  integrations: [react()],
  build: { format: "file" },
  devToolbar: { enabled: false },
});
