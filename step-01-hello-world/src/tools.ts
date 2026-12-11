// The server's tools. Names, descriptions and schemas are read by the model to
// decide which tool to call, so they are written as instructions for it.
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const greetInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("The name of the person to greet, for example \"Ayesha\"."),
});

const greetOutput = z.object({
  greeting: z.string().describe("The greeting text."),
});

const getTimeInput = z.object({
  timezone: z
    .string()
    .min(1)
    .max(64)
    .optional()
    .describe(
      "An IANA timezone name such as \"Asia/Karachi\" or \"Europe/London\". Leave it out to get the time in UTC.",
    ),
});

const getTimeOutput = z.object({
  timezone: z.string().describe("The IANA timezone the time is given in."),
  iso: z.string().describe("The current instant as an ISO 8601 UTC timestamp."),
  local: z.string().describe("The current date and time in that timezone, formatted for people."),
});

// Intl throws a RangeError for names it doesn't know, which is how we detect
// an invalid IANA timezone without shipping our own list.
function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export function registerTools(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Return a friendly greeting for a person by name. Use this when the user asks to greet or say hello to someone.",
      inputSchema: greetInput,
      outputSchema: greetOutput,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const result = { greeting: `Hello, ${name}! Welcome to Stockroom's MCP server.` };
      return {
        content: [{ type: "text", text: result.greeting }],
        structuredContent: result,
      };
    },
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Return the current date and time, in a given IANA timezone or in UTC if none is given. Use this when the user asks what time or date it is, anywhere.",
      inputSchema: getTimeInput,
      outputSchema: getTimeOutput,
      // Not idempotent: the answer changes every time it is called.
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ timezone }) => {
      const zone = timezone ?? "UTC";
      if (!isValidTimezone(zone)) {
        // A clear, recoverable error: the model can read it and retry with a valid name.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unknown timezone "${zone}". Use an IANA timezone name such as "Asia/Karachi", "America/New_York" or "UTC".`,
            },
          ],
        };
      }

      const now = new Date();
      const local = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        dateStyle: "full",
        timeStyle: "long",
      }).format(now);
      const result = { timezone: zone, iso: now.toISOString(), local };
      return {
        content: [{ type: "text", text: `Current time in ${zone}: ${local}.` }],
        structuredContent: result,
      };
    },
  );
}
