import { bindings, defineConfig } from "cf/config"; // bindings: Worker ko resources

export default defineConfig({
  worker: {
    name: "learn-mcp-step-03", 
    compatibilityDate: "2026-12-13", 
    entrypoint: "src/index.ts",
    env: {
     
      NOTES: bindings.kv({ id: "c64d084d04ff42b1bcb9801568dbc885" }),
    },
  },
});