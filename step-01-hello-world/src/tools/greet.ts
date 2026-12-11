// The `greet` tool: the smallest possible tool, with one required input.
import * as z from "zod";
// TS note: `import type` brings in a type only. It is erased when the code is
// bundled, which `verbatimModuleSyntax` in tsconfig.json requires us to say.
import type { McpServer } from "@modelcontextprotocol/server";

// One Zod schema gives us three things: the runtime check on the input, the
// JSON Schema the model sees in tools/list, and (via z.infer) a TypeScript type.
const inputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("The name of the person to greet, for example \"Ayesha\"."),
});

const outputSchema = z.object({
  greeting: z.string().describe("The full greeting text."),
});

// TS note: `z.infer<typeof outputSchema>` turns the schema into a type,
// here `{ greeting: string }`, so the type and the runtime check never drift apart.
type GreetOutput = z.infer<typeof outputSchema>;

export function registerGreet(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Return a short, friendly greeting for a person by name. Use this when the user asks you to greet or say hello to someone.",
      inputSchema,
      outputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    // TS note: `name` is typed as `string` here without us writing it, because
    // registerTool is generic and infers the argument type from inputSchema.
    async ({ name }) => {
      const output: GreetOutput = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
      return {
        // A short text summary for clients and models that read text...
        content: [{ type: "text", text: output.greeting }],
        // ...and the same data as structured content that matches outputSchema.
        structuredContent: output,
      };
    },
  );
}
