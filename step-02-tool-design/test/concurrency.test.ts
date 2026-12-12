// Proves the server keeps no request state: 20 create_note calls with different
// titles run at the same time in one isolate, and each must get its own answer
// (its own title, its own body, and its own new id). The notes are written to KV.
import { exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

// One tools/call request, shaped the way a 2026-07-28 client sends it:
// the protocol version and client details travel with every request, in the
// headers and in params._meta, because there is no session or handshake.
function toolRequest(id: number, tool: string, args: Record<string, unknown>): Request {
  return new Request("http://localhost/mcp", {
    method: "POST",
    headers: {
      // A real client always sends Host. Requests made inside the test runtime
      // have none, and the handler refuses those (its DNS-rebinding guard).
      Host: "localhost",
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "Mcp-Method": "tools/call",
      "Mcp-Name": tool,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientCapabilities": {},
          "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "0.0.0" },
        },
        name: tool,
        arguments: args,
      },
    }),
  });
}

// The JSON-RPC reply to a create_note call (only the fields this test checks).
type CreateNoteMessage = {
  id: number;
  result: {
    structuredContent: { id: string; title: string; body: string; createdAt: string };
    content: { type: string; text: string }[];
  };
};

describe("stateless server", () => {
  // The first request in the test runtime loads the agents and MCP SDK modules,
  // which can take several seconds. Warm up once here, with a longer timeout,
  // so the concurrency test below measures only the 20 parallel calls.
  beforeAll(async () => {
    const response = await exports.default.fetch(toolRequest(0, "list_notes", {}));
    expect(response.status).toBe(200);
    await response.text();
  }, 30_000);

  it("answers 20 concurrent create_note calls, each with its own note", async () => {
    const titles = Array.from({ length: 20 }, (_, i) => `Customer-${String(i + 1).padStart(2, "0")}`);

    // Fire all 20 before awaiting any, so they overlap in the same isolate.
    const responses = await Promise.all(
      titles.map((title, i) =>
        exports.default.fetch(toolRequest(i + 1, "create_note", { title, body: `Note for ${title}` })),
      ),
    );

    const ids = new Set<string>();
    for (const [i, response] of responses.entries()) {
      expect(response.status).toBe(200);
      const message = (await response.json()) as CreateNoteMessage;
      const title = titles[i]!;


      // The reply belongs to this request: its id, and exactly its own note.
      // An exact match also rules out any other caller's data leaking in.
      expect(message.id).toBe(i + 1);
      expect(message.result.structuredContent.title).toBe(title);
      expect(message.result.structuredContent.body).toBe(`Note for ${title}`);
      expect(message.result.content[0]?.text).toContain(message.result.structuredContent.id);
      ids.add(message.result.structuredContent.id);
    }

    // 20 calls made 20 different notes: no two calls shared an id.
    expect(ids.size).toBe(20);
  });
});