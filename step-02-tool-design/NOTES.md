# Step 02 notes

**Live server:** https://learn-mcp-step-02.iby-khan7.workers.dev/mcp

## What I built
Step 01 refactored into a notes toolset on Worker `learn-mcp-step-02`: `list_notes` (paginated summaries), `get_note`, `create_note` and `delete_note`. Notes live in a Workers KV namespace bound as `NOTES`, never in memory, because many copies of the Worker may answer calls. A note is stored under `note:<id>`, and a summary (id, title, date) is kept in KV metadata so listing needs no extra reads. Every tool has a Zod 4 input and output schema, structured content plus a short text summary, annotations (reads are `readOnlyHint`, `delete_note` is `destructiveHint`), and recoverable errors. `DESIGN.md` compares a bad tool with a good one. No auth yet, no `nodejs_compat`, no secrets.

## Run, test, deploy (Claude runs these, I approve)
- `npm install`, `npm run typecheck`, `npm test` (6 tests, in the Workers runtime)
- `npx cf kv namespaces create`, put the id in `cloudflare.config.ts`, then `npm run deploy`

## Tested in
- Claude: five prompts without naming a tool (claude.png)
- ChatGPT: same prompts (chatgpt.png)

## What is not done
- No auth: anyone with the URL can read, create and delete notes. Added in step 04.
- Notes are one shared list, not per user or company yet.
- No live evals yet (not part of this step).

## Practice
Practice: 1 B, 2 A, 3 B, 4 C, 5 A, 6 B, 7 D, 8 A, 9 C, 10 D, 11 A, 12 C, 13 B, 14 C, 15 B. Score: 12/15 (missed 3, 4, 13).

## Reflection
- **What I learned:** I have learnt the importance of properly naming a tool and writing its description, so the model can easily get it; turning a generic error into a helpful message, so a model can easily understand the next step; and the importance of schema rules.
- **What was hard and how I got past it:** I was confused about KV, then I searched it and found it's Cloudflare's key-value store.
- **What I will learn next on my own:** I will read The AI Agent Factory lessons 17.1 and 17.2.
