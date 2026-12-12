// `create_note`: save a new note. It writes data but destroys nothing.
import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { keyFor, newNoteId, type Note, type NoteSummary } from "../notes";

const inputSchema = z.object({
  title: z.string().trim().min(1).max(120).describe("A short title, e.g. \"Karachi Foods: price list\"."),
  body: z.string().trim().min(1).max(5000).describe("The note text, up to 5000 characters."),
});

const outputSchema = z.object({ id: z.string(), title: z.string(), createdAt: z.string() });

export function registerCreateNote(server: McpServer, env: Env, onNotesChanged: () => void): void {
  server.registerTool(
    "create_note",
    {
      title: "Save a new note",
      description:
        "Save a new account note (for example \"Called Ali at Karachi Foods, wants a price list on Friday\"). Use this when the user asks to remember, jot down or save something. Returns the new note's id.",
      inputSchema,
      outputSchema,
      // Not read-only, not destructive (adds only), and not idempotent: calling twice makes two notes.
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ title, body }) => {
      const note: Note = { id: newNoteId(), title, body, createdAt: new Date().toISOString() };
      // KV metadata (max 1 KB) carries the summary so list_notes needs no extra reads.
      const summary: NoteSummary = { id: note.id, title, createdAt: note.createdAt };
      await env.NOTES.put(keyFor(note.id), JSON.stringify(note), { metadata: summary });
      onNotesChanged(); // the resource list just changed
      return {
        content: [{ type: "text", text: `Saved note ${note.id}: ${title}` }],
        structuredContent: summary,
      };
    },
  );
}
