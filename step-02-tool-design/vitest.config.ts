// Runs the tests inside the real Workers runtime (workerd, through Miniflare),
// using the same cloudflare.config.ts as `cf dev` and `cf deploy`.
import { cloudflareTest } from "@cloudflare/vitest-plugin"; // Cloudflare ka Vitest plugin
import { defineConfig } from "vitest/config"; // Vitest config ki typing

export default defineConfig({
  plugins: [
    cloudflareTest({
      main: "./src/index.ts", // Worker ka entrypoint, jis ke saath tests chalte hain
      wrangler: { configPath: "./cloudflare.config.ts" }, // baaqi setup (naam, date) yahan se
      // Tests ke liye ek local, nakli (simulated) KV "NOTES", asli Cloudflare KV nahi.
      miniflare: { kvNamespaces: ["NOTES"] },
    }),
  ],
});