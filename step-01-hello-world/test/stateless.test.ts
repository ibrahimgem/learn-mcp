// Proves the server keeps no state between requests: 20 concurrent greet calls,
// each with a different name, must each get back their own name.
import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

// Builds one MCP tools/call request the way a 2026-07-28 client sends it: the
// protocol version and client info travel in `_meta` on every request (there is
// no initialize handshake), and the Mcp-Method / Mcp-Name headers must match the body.
function toolCall(id: number, tool: string, args: Record<string, unknown>): Request {
  return new Request("http://localhost/mcp", {
    method: "POST",
    headers: {
      // A real client always sends Host; the handler checks it (DNS-rebinding protection).
      host: "localhost",
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": PROTOCOL_VERSION,
      "mcp-method": "tools/call",
      "mcp-name": tool,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        name: tool,
        arguments: args,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientCapabilities": {},
          "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "1.0.0" },
        },
      },
    }),
  });
}

// TS note: an interface describing only the parts of the reply we read.
interface GreetReply {
  id: number;
  result: { structuredContent: { greeting: string } };
}

describe("stateless server", () => {
  it("answers 20 concurrent greet calls, each with its own name", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Customer ${i + 1}`);

    // Fire all 20 requests at once, so they overlap inside the same isolate.
    const replies = await Promise.all(
      names.map(async (name, i) => {
        const response = await exports.default.fetch(toolCall(i + 1, "greet", { name }));
        expect(response.status).toBe(200);
        return (await response.json()) as GreetReply;
      }),
    );

    replies.forEach((reply, i) => {
      expect(reply.id).toBe(i + 1);
      expect(reply.result.structuredContent.greeting).toBe(`Hello, ${names[i]}! Welcome to Stockroom.`);
    });
  });

  it("returns 404 for paths other than /mcp", async () => {
    const response = await exports.default.fetch(new Request("http://localhost/"));
    expect(response.status).toBe(404);
  });
});
