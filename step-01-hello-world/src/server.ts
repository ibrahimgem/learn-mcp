// The per-request factory: builds a brand-new McpServer and registers the tools.
import { McpServer } from "@modelcontextprotocol/server";
import { registerGreet } from "./tools/greet";
import { registerGetTime } from "./tools/get-time";

// The handler in index.ts calls this on EVERY request. Because each request gets
// its own McpServer, nothing one request does can leak into another, even when
// many requests run at the same time in the same isolate.
//
// TS note: the return type `McpServer` is written out on purpose. TypeScript
// could infer it, but an explicit type documents the contract and turns a
// mistake inside the function into an error here, not at the call site.
export function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "0.1.0" });
  registerGreet(server);
  registerGetTime(server);
  return server;
}
