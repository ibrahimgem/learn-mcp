# Step 03 notes

**Live server:** https://learn-mcp-step-03.iby-khan7.workers.dev/mcp

## What I built
The step 2 notes server, now with resources and a prompt. Each note is a `note://{id}` resource (plain text, `cacheScope: private`), `resources/list` returns up to 100 notes, and `summarize_notes` takes an optional `tag`. `create_note` and `delete_note` publish `notifications/resources/list_changed` through the handler. The four tools are unchanged. No auth yet.

## Tool, resource or prompt?

| Feature | Kind | Who picks it | Why |
| --- | --- | --- | --- |
| `list_notes`, `get_note` | tool | model | The model must find and read notes while answering |
| `create_note`, `delete_note` | tool | model | They change data; annotations let the app confirm |
| `note://{id}` | resource | person or app | Read-only text a person may want to attach |
| `summarize_notes` | prompt | person | A task the person starts on purpose |

`get_note` and `note://{id}` overlap on purpose: many clients do not show resources, so the tool stays. Nothing needs to move.

## Why prompts are rarely used, and how a skill differs
A prompt only runs when a person finds it and picks it, and client support is uneven. A skill served over MCP (step 10) is picked by the model when its description matches the request, loads its instructions only then, and can carry extra files.

## The list-changed notification
It reaches only clients with an open `subscriptions/listen` stream on the same handler, held in memory of one Worker copy. Another copy does not see it, and the client catches up on its next `resources/list`. That is acceptable here because the notification is a hint, not the data.

Watch it with `npm run dev` running (use the port it prints). First shell holds the stream:

```bash
curl -N http://localhost:5173/mcp -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H 'mcp-protocol-version: 2026-07-28' -H 'mcp-method: subscriptions/listen' -d '{"jsonrpc":"2.0","id":1,"method":"subscriptions/listen","params":{"notifications":{"resourcesListChanged":true},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"curl","version":"1"}}}}'
```

Second shell creates a note:

```bash
curl http://localhost:5173/mcp -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H 'mcp-protocol-version: 2026-07-28' -H 'mcp-method: tools/call' -H 'mcp-name: create_note' -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"create_note","arguments":{"title":"Curl test","body":"hello"},"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"curl","version":"1"}}}}'
```

The first shell then prints `notifications/resources/list_changed`. Claude ran this locally on 2026-12-12 and saw it.

## Checked so far
- `npm run typecheck` and `npm test` (tests run in the Workers runtime)
- The curl notification check above, on a local server
- Deployed on 2026-12-12; the live server answers tools, resources and prompts lists over curl
- MCP Inspector (run by Claude, 2026-12-12): attached resource `note://n_0a4201e7ed60` (inspector-resource.png) and ran `summarize_notes` (inspector-prompt.png) against the live server
- Fixed after testing: every resource showed as "Saved note" in pickers, so each listed resource now sets its own `title`

## Tested in
- Claude (claude.ai): asked "What notes do I have in notes-step-03?", Claude called the step 03 `list_notes` tool and listed both notes (claude.png). Attaching a resource and running the prompt were checked in the MCP Inspector, not in claude.ai
- ChatGPT (free plan): asked the same question and it listed both notes from `notes-step-03` (chatgpt.png). Attaching a resource and running the prompt were not tried in ChatGPT; both were checked in the MCP Inspector

## Practice
Practice: 1 D, 2 A, 3 B, 4 C, 5 D, 6 A, 7 B, 8 C, 9 D, 10 B, 11 C, 12 B, 13 A, 14 A, 15 A. Score: 14/15 (missed 14).

## Reflection
- **What I learned:** I’ve learned that the app shows what the server offers, the model decides which tool to use, the app sends that request to the server, and the server returns the response. The model doesn't communicate with the server directly; the app handles that communication.
- **What was hard and how I got past it:** Attach the note as resource, then fix it with npx @modelcontextprotocol/inspector.
- **What I will learn next on my own:** Chapter 18.1, 18.2, 18.3, 18.7 and 18.9 from agentfactory book.
