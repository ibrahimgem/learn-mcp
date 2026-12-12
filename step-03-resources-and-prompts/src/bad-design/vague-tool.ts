// A DELIBERATELY BAD tool, kept only to compare with get_note (see DESIGN.md).
// It is never registered in server.ts. Do not copy this style.
import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";

export function registerBadTool(server: McpServer, env: Env): void {
  server.registerTool(
    "do_note", // vague name: read? write? delete?
    {
      // no description, loose schema, no annotations, no output schema
      inputSchema: z.object({ action: z.string(), data: z.any().optional() }),
    },
    async ({ action, data }) => {
      if (action === "get") return { content: [{ type: "text", text: JSON.stringify(await env.NOTES.get(`note:${data}`)) }] };
      // a missing note returns the text "null", and an unknown action returns nothing useful
      return { content: [{ type: "text", text: "ERR" }] };
    },
  );
}
