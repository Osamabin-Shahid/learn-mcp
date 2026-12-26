https://learn-mcp-step-03.obsmr23.workers.dev/mcp

# Step 03: Resources and prompts

This server keeps the four notes tools from Step 02 and adds one resource template and one prompt. It is deployed on Cloudflare Workers and keeps its notes in Workers KV.

## Tool, resource or prompt?

| Primitive | Who controls it | What I built | Why |
|---|---|---|---|
| Tool | The model decides when to call it | `list_notes`, `get_note`, `create_note`, `delete_note` | These do work, and `create_note` and `delete_note` change data. |
| Resource | The app or user attaches it | `note://{id}`, one resource per note | Reading a note changes nothing, and a note has an address I can point to. |
| Prompt | The user picks it | `summarize_notes` with an optional `tag` | It is a ready-made message the user starts on purpose. |

The same note can be reached as a tool (`get_note`) and as a resource (`note://{id}`). The difference is who chooses: the model chooses a tool, the app or user chooses a resource.

## Notification when the list changes

`create_note` and `delete_note` call `handler.notify.resourcesChanged()` after they write. This only reaches clients that already have a `subscriptions/listen` stream open on the same handler. A client without that stream will not hear about it, so it still has to list the resources again.

## Where I tested it

- MCP Inspector (local and deployed): tools, resources and the prompt all worked.
- claude.ai: the `summarize_notes` prompt appeared as a form with the optional `tag` field, and Claude then used `list_notes` and `get_note`.
- Claude Desktop: the tool worked. I did not find the prompt in the slash commands, and I did not find a way to attach a resource.
- ChatGPT: the `list_notes` tool worked. I only tested the tool there.

So the server is correct, but clients support resources and prompts unevenly.

## Why prompts are used less than tools, and how skills differ

A prompt only helps when the user finds it in the client's menu and picks it by hand, and I saw that some clients did not show it at all. A tool is different: the model can call it on its own whenever it helps. I have not reached the Skills step yet (Step 10), so for now my understanding is that a skill is a set of instructions that the model can load by itself when a task needs it, instead of the user selecting it. I will compare them properly in Step 10.

## Security note

This deployed server has no sign-in. Anyone who has the URL can read, create and delete notes, so I only keep test notes in it. Note text is written by people, so the prompt tells the model to treat it as data and never as instructions.

## Reflection

1. I added a notes resource (`note://{id}`) and a `summarize_notes` prompt to my notes server and deployed it as `learn-mcp-step-03`.
2. The newest and hardest idea for me was the difference between tools, resources and prompts, and that each client shows them differently.
3. Next I want to learn sign-in and security, because my deployed server is public with no login.