// Worker entry point: serves the MCP endpoint at /mcp over Streamable HTTP.
import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// The handler is created ONCE, when the isolate starts, and reused for every
// request. That is safe because it holds no request data: it only knows how to
// call `createServer` (our factory) to get a fresh McpServer for each request.
//
// TS note: we pass the function itself (`createServer`), not its result
// (`createServer()`). TypeScript checks that its signature matches the
// `McpServerFactory` type the handler expects.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

// `satisfies` checks that this object has the shape of a Worker
// (`ExportedHandler<Env>`, from worker-configuration.d.ts) without widening its
// type. A typo such as `fecth` would be a compile error.
export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/mcp") {
      return mcpHandler(request, env, ctx);
    }
    return new Response("Not found. The MCP endpoint is /mcp.", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
