// Entry point of the learn-mcp-step-01 Worker: a stateless remote MCP server at /mcp.
//
// Two lifetimes matter here:
// - The handler below is created once per isolate. It holds only configuration
//   (the factory and the route), never anything about a request, so sharing it
//   between concurrent requests is safe.
// - createServer() runs on every request and builds a brand-new McpServer.
//   Any state a tool touches therefore dies with its request, and any copy of
//   the Worker can answer any call (the 2026-07-28 spec has no protocol sessions).
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { registerTools } from "./tools";

function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "0.1.0" });
  registerTools(server);
  return server;
}

// Pass the factory, not a server: the handler calls it once per request.
const handler = createMcpHandler(createServer, { route: "/mcp" });

// Export an object with fetch rather than the handler itself: Wrangler treats a
// default-exported function as a WorkerEntrypoint class.
export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
