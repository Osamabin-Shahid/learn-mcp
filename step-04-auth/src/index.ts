// Step 04: the notes server from Step 03, with sign-in being added.
import { McpServer } from "@modelcontextprotocol/server"; // the MCP server class
import { createMcpHandler } from "agents/mcp/server"; // turns an McpServer into a Worker request handler
import { registerNoteResourcesAndPrompts } from "./resources"; // note://{id} resource + summarize_notes prompt
import { registerTools } from "./tools"; // the 4 notes tools

// Builds a fresh server for each request (stateless: nothing is kept in memory between requests).
function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-04", version: "0.1.0" }); // server name and version
  // tools: the model decides when to call them.
  // The function we pass runs after a note is saved or deleted: it tells subscribed clients the resource list changed.
  registerTools(server, () => handler.notify.resourcesChanged());
  registerNoteResourcesAndPrompts(server); // resources: the app attaches them. prompts: the user picks them.
  return server;
}

// The handler answers MCP requests at the /mcp path.
const handler = createMcpHandler(createServer, { route: "/mcp" });

// Cloudflare calls fetch() for every incoming request, and we pass it on to the handler.
export default {
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;