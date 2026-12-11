// The `get_time` tool: an optional input with a default, and a recoverable error.
import * as z from "zod";
import type { McpServer } from "@modelcontextprotocol/server";

// Stockroom's first customers are in Pakistan, so Karachi is the default.
// TS note: `as const` makes the type the literal "Asia/Karachi", not just string.
const DEFAULT_TIMEZONE = "Asia/Karachi" as const;

const inputSchema = z.object({
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .optional()
    .describe(
      `An IANA timezone name such as "Asia/Karachi", "Europe/London" or "America/New_York". Defaults to ${DEFAULT_TIMEZONE} if omitted.`,
    ),
});

const outputSchema = z.object({
  timezone: z.string().describe("The IANA timezone used."),
  localTime: z.string().describe("The current date and time in that timezone, human-readable."),
  iso: z.string().describe("The current instant in UTC, ISO 8601 format."),
});

type GetTimeOutput = z.infer<typeof outputSchema>;

// Returns true when the runtime knows this IANA timezone name.
// Intl.DateTimeFormat throws a RangeError for an unknown timeZone.
function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export function registerGetTime(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        `Return the current date and time in a given IANA timezone. Use this when the user asks what time or date it is somewhere. Pass the city's IANA timezone (for example "Asia/Karachi" for Lahore or Karachi); if the user names no place, omit it to use ${DEFAULT_TIMEZONE}.`,
      inputSchema,
      outputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    // TS note: `timezone` is `string | undefined` because the schema marks it
    // optional. The `??` operator picks the default only when it is undefined.
    async ({ timezone }) => {
      const zone = timezone ?? DEFAULT_TIMEZONE;

      if (!isValidTimezone(zone)) {
        // A recoverable error: `isError: true` tells the model the call failed
        // and why, so it can retry with a valid name instead of giving up.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${zone}" is not a valid IANA timezone. Use a name like "Asia/Karachi" or "Europe/London".`,
            },
          ],
        };
      }

      // The time is read inside the handler, per request. Nothing is cached.
      const now = new Date();
      const localTime = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        dateStyle: "full",
        timeStyle: "long",
      }).format(now);

      const output: GetTimeOutput = { timezone: zone, localTime, iso: now.toISOString() };
      return {
        content: [{ type: "text", text: `It is ${localTime} in ${zone}.` }],
        structuredContent: output,
      };
    },
  );
}
