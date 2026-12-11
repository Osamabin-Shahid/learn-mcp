https://learn-mcp-step-01.obsmr23.workers.dev/mcp

# Step 01 notes: Hello World MCP server

A stateless remote MCP server on Cloudflare Workers, served at `/mcp` over Streamable HTTP, with no auth. It has two read-only tools: `greet` (takes a required `name`) and `get_time` (takes an optional IANA `timezone`, UTC if left out; an unknown zone returns a clear error).

## How it is built

- `src/index.ts`: creates the handler once with `createMcpHandler(createServer)`. `createServer()` builds a **new** `McpServer` and registers the tools on **every request**, so nothing about a request lives in module scope.
- `src/tools.ts`: the two tools, with Zod input and output schemas.
- `test/concurrency.test.ts`: sends 20 concurrent `greet` calls and checks that each reply has its own name.
- `wrangler.jsonc`: Worker name `learn-mcp-step-01`, `compatibility_date` set to today in UTC, no `nodejs_compat`.

## Run it locally

Run all commands inside `step-01-hello-world/`.

```powershell
npm install
npm run dev
```

The server listens at `http://localhost:8787/mcp`. To inspect it, run `npx @modelcontextprotocol/inspector@2.18.0` in a second terminal, choose **Streamable HTTP**, enter the URL above and click **Connect**.

## Test it

```powershell
npm test
npm run typecheck
```

`npm test` runs Vitest inside the Workers runtime. The first request loads the MCP modules and can take several seconds, so the test warms up once before it measures the 20 concurrent calls.

## Deploy it

```powershell
npx wrangler login
npm run deploy
```

`wrangler login` is needed once per machine. `npm run deploy` prints the Worker URL; add `/mcp` to it. Only deploy after `npm test` and `npm run typecheck` pass.

## Connect it

- **Claude:** Customize → Connectors → **+ Add** → **Add custom connector**, paste the URL above, set the sign-in method to **No sign-in**. Free plans allow one custom connector, so remove the previous step's first.
- **ChatGPT:** chatgpt.com/plugins → plus button → **Add custom MCP server**, paste the URL, choose **No authentication**, then install the plugin and select it with `@`.

Test prompt for both: `Use the "greet" tool from my Learn MCP Step 01 connector to greet Ayesha.`

## Things to remember

- Requests need the 2026-07-28 per-request headers and `_meta` (protocol version, client capabilities, client info). Real clients add them; a hand-written `curl` call must too.
- Keep anything that must last between calls in a store (KV, D1, Neon, a Durable Object), never in memory.
- This server has no secrets, so there is no `.dev.vars.example` yet. It arrives with auth in step 4.

## Reflection

- 1. I learned how an MCP server is built and how it can be tested with the MCP Inspector before it goes live. I also understood the benefit of a stateless server: without it, users' data could get mixed up between users.

- 2. I had difficulty with the Inspector's web window because I didn't know what to do on it. then i paste screenshots to claude and ask about it then resolve that issue.

- 3. In the next step, Insha Allah! I will learn how to build tools, and I am very excited about it.

## Answer of Practice questions

- Practice: 1 B, 2 D, 3 A, 4 C, 5 D, 6 C, 7 B, 8 D, 9 B, 10 B