// Tells TypeScript what the Worker's main module exports, so `exports.default`
// (used in test/concurrency.test.ts) is typed. `cf workers types` does not write this part.
declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import("./index"); // the exports of src/index.ts
  }
}