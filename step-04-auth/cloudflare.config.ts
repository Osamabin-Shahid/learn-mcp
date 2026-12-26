import { bindings, defineConfig } from "cf/config"; // bindings: resources given to the Worker

export default defineConfig({
  worker: {
    name: "learn-mcp-step-04", // separate Cloudflare server for Step 04
    compatibilityDate: "2026-12-26", // runtime behaviour as of this date (UTC)
    entrypoint: "src/index.ts", // the file where the Worker starts
    env: {
      NOTES: bindings.kv({ id: "7ba51ede845c4c6286725fb63eb209b7" }), // Step 04's own notes KV
    },
  },
});