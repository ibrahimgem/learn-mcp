// Tests the notes tools through the real /mcp endpoint, inside the Workers runtime.
import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

// One MCP request the way a 2026-07-28 client sends it (no initialize handshake;
// version and client info ride in `_meta`; Mcp-Method / Mcp-Name headers match the body).
async function rpc(method: string, params: Record<string, unknown> = {}, name?: string) {
  const headers: Record<string, string> = {
    host: "localhost",
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    "mcp-protocol-version": PROTOCOL_VERSION,
    "mcp-method": method,
  };
  if (name) headers["mcp-name"] = name;
  const response = await exports.default.fetch(
    new Request("http://localhost/mcp", {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method,
        params: {
          ...params,
          _meta: {
            "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
            "io.modelcontextprotocol/clientCapabilities": {},
            "io.modelcontextprotocol/clientInfo": { name: "vitest", version: "1.0.0" },
          },
        },
      }),
    }),
  );
  expect(response.status).toBe(200);
  return (await response.json()) as { result: any }; // TS note: `any` only in tests, to keep the reply shape short.
}

const call = (tool: string, args: Record<string, unknown>) =>
  rpc("tools/call", { name: tool, arguments: args }, tool).then((r) => r.result);

describe("notes tools", () => {
  it("lists exactly the four notes tools, with the right annotations", async () => {
    const { result } = await rpc("tools/list");
    const tools = result.tools as { name: string; annotations: Record<string, boolean> }[];
    expect(tools.map((t) => t.name).sort()).toEqual(["create_note", "delete_note", "get_note", "list_notes"]);
    const byName = Object.fromEntries(tools.map((t) => [t.name, t.annotations]));
    expect(byName.list_notes.readOnlyHint).toBe(true);
    expect(byName.get_note.readOnlyHint).toBe(true);
    expect(byName.delete_note.destructiveHint).toBe(true);
    expect(byName.create_note.destructiveHint).toBe(false);
  });

  it("creates, lists, reads and deletes a note", async () => {
    const created = await call("create_note", { title: "Karachi Foods", body: "Wants a price list on Friday" });
    const id = created.structuredContent.id as string;
    expect(id).toMatch(/^n_[0-9a-f]{12}$/);

    const listed = await call("list_notes", {});
    expect(listed.structuredContent.notes.some((n: { id: string }) => n.id === id)).toBe(true);

    const got = await call("get_note", { id });
    expect(got.structuredContent.body).toBe("Wants a price list on Friday");

    const deleted = await call("delete_note", { id });
    expect(deleted.structuredContent).toEqual({ deleted: true, id });

    const after = await call("get_note", { id });
    expect(after.isError).toBe(true);
  });

  it("returns a recoverable error for a missing note", async () => {
    const res = await call("get_note", { id: "n_000000000000" });
    expect(res.isError).toBe(true);
    expect(res.content[0].text).toContain("list_notes");
  });

  it("rejects a malformed id before the handler runs", async () => {
    const res = await call("get_note", { id: "../etc/passwd" });
    expect(res.isError).toBe(true);
  });

  it("paginates with a cursor", async () => {
    for (let i = 0; i < 3; i++) await call("create_note", { title: `Page test ${i}`, body: "x" });
    const first = await call("list_notes", { limit: 2 });
    expect(first.structuredContent.notes).toHaveLength(2);
    expect(first.structuredContent.nextCursor).toBeTruthy();
    const second = await call("list_notes", { limit: 2, cursor: first.structuredContent.nextCursor });
    expect(second.structuredContent.notes.length).toBeGreaterThan(0);
  });

  it("returns 404 for paths other than /mcp", async () => {
    const response = await exports.default.fetch(new Request("http://localhost/"));
    expect(response.status).toBe(404);
  });
});

describe("resources and prompts", () => {
  const read = (uri: string) => rpc("resources/read", { uri }, uri);

  it("serves each note as a private note://{id} resource", async () => {
    const created = await call("create_note", { title: "Lahore Mart", body: "Asked about pricing" });
    const uri = `note://${created.structuredContent.id}`;

    const templates = await rpc("resources/templates/list");
    expect(templates.result.resourceTemplates[0].uriTemplate).toBe("note://{id}");
    const listed = await rpc("resources/list");
    expect(listed.result.resources.find((r: { uri: string }) => r.uri === uri)?.title).toBe("Lahore Mart");
    const got = await read(uri);
    expect(got.result.contents[0].text).toBe("Asked about pricing");
    expect(got.result.cacheScope).toBe("private");
  });

  it("returns a protocol error for a note that does not exist", async () => {
    const res = await read("note://n_000000000000");
    expect((res as any).error.message).toContain("Resource not found");
  });

  it("offers summarize_notes with an optional tag", async () => {
    const list = await rpc("prompts/list");
    expect(list.result.prompts.map((p: { name: string }) => p.name)).toEqual(["summarize_notes"]);
    const got = await rpc("prompts/get", { name: "summarize_notes", arguments: { tag: "pricing" } }, "summarize_notes");
    expect(got.result.messages[0].content.text).toContain('"pricing"');
  });
});
