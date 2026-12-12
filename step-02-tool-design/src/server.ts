// The per-request factory: builds a brand-new McpServer and registers the tools.
// TS note: `env` from "cloudflare:workers" is the Worker's bindings, available anywhere
// in the module graph. The handler is created once at module level, so its factory
// can't receive `env` per request; this import is how it reaches NOTES.
import { env } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/server";
import { registerListNotes } from "./tools/list-notes";
import { registerGetNote } from "./tools/get-note";
import { registerCreateNote } from "./tools/create-note";
import { registerDeleteNote } from "./tools/delete-note";

// The handler in index.ts calls this on EVERY request, so nothing one request
// does can leak into another. The notes live in KV (env.NOTES), never in memory.
//
// TS note: `env` is typed as `Cloudflare.Env`, which is the generated type of our bindings (from `cf workers types`),
// so `env.NOTES` is a typed KVNamespace and a typo is a compile error.
export function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-02", version: "0.2.0" });
  registerListNotes(server, env);
  registerGetNote(server, env);
  registerCreateNote(server, env);
  registerDeleteNote(server, env);
  return server;
}
