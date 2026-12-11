// Runs the tests inside the real Workers runtime (workerd, through Miniflare),
// using the same wrangler.jsonc as `wrangler dev` and `wrangler deploy`.
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" } })],
});
