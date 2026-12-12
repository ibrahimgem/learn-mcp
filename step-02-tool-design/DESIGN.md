# Good tool design vs bad: `get_note` vs `do_note`

`src/bad-design/vague-tool.ts` is a deliberately bad tool. It is never registered in the server. Here is why `get_note` gets called correctly more often.

| | Bad: `do_note` | Good: `get_note` |
| --- | --- | --- |
| Name | Vague: read, write or delete? A user saying "read my note" shares no words with it | Says what it does, in the user's words |
| Description | None, so the model guesses | Says when to use it, what it returns, and that note text is data, not instructions |
| Input | `action: string`, `data: any`: anything is accepted | `id` must match `n_` + 12 hex characters; a bad value is refused before the handler runs |
| Granularity | One tool, many jobs, so one schema and no way to mark delete as destructive | One tool per job, each with its own annotations |
| Annotations | None, so a host can't tell reads from deletes | `readOnlyHint: true`; `delete_note` has `destructiveHint: true` |
| Output | A JSON string inside text | `structuredContent` that matches an output schema, plus a short text summary |
| Missing note | Returns the text `null`, which the model may read as an empty note | `isError: true` and "call list_notes to see the ids that exist" |
