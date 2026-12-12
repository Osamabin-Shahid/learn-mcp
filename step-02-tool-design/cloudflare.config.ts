import { bindings, defineConfig } from "cf/config"; 

export default defineConfig({
  worker: {
    name: "learn-mcp-step-02", 
    compatibilityDate: "2026-12-11",
    entrypoint: "src/index.ts",
    env: {
     
      NOTES: bindings.kv({ id: "c98a4c13516945dfa68b075e80b7af83" }),
    },
  },
});