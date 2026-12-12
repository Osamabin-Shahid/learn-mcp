// A DELIBERATELY BAD tool, kept only to compare with the good notes tools in tools.ts.
// It is NOT registered in src/index.ts, so it never runs on the server.
// COMPARISON.md explains what is wrong with each choice below.
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

export function registerBadTool(server: McpServer): void {
  server.registerTool(
    "data", // BAD: vague name, says nothing about notes, and is not the words a user would say
    {
      // BAD: no title and no description, so the model has nothing to decide with
      inputSchema: z.object({
        action: z.string(), // BAD: free text, so the model must guess "delete", "remove", "del"...
        id: z.string().optional(), // BAD: any string, and unclear when it is needed
        text: z.string().optional(), // BAD: no length limit, no description
      }),
      // BAD: no outputSchema and no annotations, so the host cannot know this can delete data
    },
    async ({ action }) => {
      // BAD: one tool does four jobs, and it answers in vague text only
      if (action === "list" || action === "get" || action === "create" || action === "delete") {
        return { content: [{ type: "text", text: "ok" }] };
      }
      // BAD: the error says nothing about what to do next
      return { isError: true, content: [{ type: "text", text: "error" }] };
    },
  );
}