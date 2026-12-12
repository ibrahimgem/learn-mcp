// A recoverable tool error: `isError: true` tells the model the call failed and
// the text tells it what to do next, so it can retry instead of giving up.
export function toolError(message: string) {
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: message }],
  };
}
