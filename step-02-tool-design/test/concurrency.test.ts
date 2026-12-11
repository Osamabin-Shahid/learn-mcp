// Proves the server keeps no request state: 20 greet calls with different
// names run at the same time in one isolate, and each must get its own answer.
import { exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

// One tools/call request for greet, shaped the way a 2026-07-28 client sends it:
// the protocol version and client details travel with every request, in the
// headers and in params._meta, because there is no session or handshake.
function greetRequest(id: number, name: string): Request {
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
      "Mcp-Name": "greet",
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
        name: "greet",
        arguments: { name },
      },
    }),
  });
}

// The JSON-RPC reply to a greet call (only the fields this test checks).
type GreetMessage = {
  id: number;
  result: { structuredContent: { greeting: string }; content: { type: string; text: string }[] };
};

describe("stateless server", () => {
  // The first request in the test runtime loads the agents and MCP SDK modules,
  // which can take several seconds. Warm up once here, with a longer timeout,
  // so the concurrency test below measures only the 20 parallel calls.
  beforeAll(async () => {
    const response = await exports.default.fetch(greetRequest(0, "Warm-up"));
    expect(response.status).toBe(200);
    await response.text();
  }, 30_000);

  it("answers 20 concurrent greet calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Customer-${String(i + 1).padStart(2, "0")}`);

    // Fire all 20 before awaiting any, so they overlap in the same isolate.
    const responses = await Promise.all(
      names.map((name, i) => exports.default.fetch(greetRequest(i + 1, name))),
    );

    for (const [i, response] of responses.entries()) {
      expect(response.status).toBe(200);
      const message = (await response.json()) as GreetMessage;
      const name = names[i]!;

      // The reply belongs to this request: its id, and exactly its own name.
      // An exact match also rules out any other caller's name leaking in.
      expect(message.id).toBe(i + 1);
      expect(message.result.structuredContent.greeting).toBe(
        `Hello, ${name}! Welcome to Stockroom's MCP server.`,
      );
      expect(message.result.content[0]?.text).toContain(name);
    }
  });
});
