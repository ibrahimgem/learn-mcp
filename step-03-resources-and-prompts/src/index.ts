// Worker entry point: serves the MCP endpoint at /mcp over Streamable HTTP.
import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// The handler is created ONCE, when the isolate starts, and reused for every
// request. That is safe because it holds no request data: it only knows how to
// call `createServer` (our factory) to get a fresh McpServer for each request.
//
// The factory also receives a callback that publishes `resources/list_changed`.
// The notification only reaches clients holding a `subscriptions/listen` stream
// open on this same handler, in this same isolate. A client on another copy of
// the Worker misses it and sees the change on its next resources/list, which is
// fine for this step.
//
// TS note: the arrow function refers to `mcpHandler` before the line finishes.
// That works because it runs later, on a request, when the const exists. The
// explicit `ReturnType<typeof createMcpHandler>` type stops TypeScript from inferring a type
// from itself.
const mcpHandler: ReturnType<typeof createMcpHandler> = createMcpHandler(
  () => createServer(() => mcpHandler.notify.resourcesChanged()),
  { route: "/mcp" },
);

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
