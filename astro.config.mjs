import node from "@astrojs/node";
import tailwind from "@astrojs/tailwind";
import { defineConfig } from "astro/config";

// Server-rendered (concierge proxy + future API routes need it).
// Use the standalone node adapter so Coolify can run `node ./dist/server/entry.mjs`.
export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [tailwind({ applyBaseStyles: false })],
  server: {
    host: "0.0.0.0",
    port: Number(process.env.PORT ?? 3000),
  },
});
