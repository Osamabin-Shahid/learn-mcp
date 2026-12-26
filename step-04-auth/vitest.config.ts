// Runs the tests inside the real Workers runtime (workerd, through Miniflare),
// using the same cloudflare.config.ts as `cf dev` and `cf deploy`.
import { cloudflareTest } from "@cloudflare/vitest-plugin"; // Cloudflare's Vitest plugin
import { defineConfig } from "vitest/config"; // typed helper for the Vitest config

export default defineConfig({
  plugins: [
    cloudflareTest({
      main: "./src/index.ts", // the Worker entrypoint the tests run against
      wrangler: { configPath: "./cloudflare.config.ts" }, // reads the rest of the setup (name, date) from here
      // A local, simulated "NOTES" KV for tests, not the real Cloudflare KV.
      miniflare: { kvNamespaces: ["NOTES"] },
    }),
  ],
});