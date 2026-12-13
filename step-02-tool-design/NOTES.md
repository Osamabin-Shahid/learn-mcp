Live server: https://learn-mcp-step-02.obsmr23.workers.dev/mcp

# Step 02: Designing Good Tools

## What I built
- A notes toolset: `list_notes`, `get_note`, `create_note`, `delete_note`.
- Notes are stored in Cloudflare Workers KV (binding `NOTES`), not in the Worker's memory.
- Each tool has a tight Zod input schema, structured output plus a short text summary, annotations (`readOnlyHint`, `destructiveHint`) and recoverable errors.
- `src/bad-tools.ts` and `COMPARISON.md` compare a badly designed tool with the good ones.
- Moved the project from Wrangler to the Cloudflare CLI (`cf`) and the Vite plugin, and renamed it to `learn-mcp-step-02`.

## Tested in
- MCP Inspector (local), Claude Desktop (`claude.png`) and ChatGPT (`chatgpt.png`).

## Reflection
1. In this step I built tools for notes, like a to-do list: creating and saving notes, checking them, and deleting them.
2. I had some difficulty with the migration, because my configuration was Wrangler and I had to convert it to `cf`. I did it step by step with Claude and completed it successfully.
3. My steps so far have been without sign-in, so next I want to learn more about security.