# Step 01 notes

**Live server:** https://learn-mcp-step-01.iby-khan7.workers.dev/mcp

## What I built
A remote MCP server on Cloudflare Workers (Worker `learn-mcp-step-01`), served over Streamable HTTP at `/mcp` with `createMcpHandler` from `agents/mcp/server` and MCP SDK v2 (`@modelcontextprotocol/server` 2.4.0). The handler is created once at module level; `createServer()` builds a new `McpServer` and registers the tools on every request. Tools: `greet` (required `name`) and `get_time` (optional IANA `timezone`, default Asia/Karachi). No auth yet, no `nodejs_compat`, no secrets.

## Run, test, deploy (Claude runs these, I approve)
- `npm install`
- `npm run dev` (cf dev), then the MCP Inspector at http://localhost:8787/mcp (Streamable HTTP)
- `npm run typecheck` and `npm test` (2 tests: 20 concurrent greet calls each get their own name; non-/mcp paths return 404)
- `npx cf auth login`, then `npm run deploy`

## Tested in
- Claude: connector added, `greet` and `get_time` called (claude.png)
- ChatGPT: custom MCP server added, `greet` and `get_time` called (chatgpt.png)

## What is not done
- No live evals yet (not part of this step).
- The server has no auth, so anyone with the URL can call it.

## Reflection
- What I learned: I learned how to deploy an MCP server to a Cloudflare Worker.
- What was hard and how I got past it: Nothing was hard this time.
- What I will learn next on my own: I will read the next chapter of the Agent Factory book.
