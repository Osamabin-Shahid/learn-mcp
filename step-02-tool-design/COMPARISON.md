# Bad design vs good design: one tool, two versions

The bad version is `data` in `src/bad-tools.ts` (never registered on the server).
The good versions are the four notes tools in `src/tools.ts`.

| | Bad: `data` | Good: `list_notes`, `get_note`, `create_note`, `delete_note` |
|---|---|---|
| Name | `data` says nothing about notes. | Each name is one job, in the words a user says. |
| Description | None, so the model has nothing to choose with. | Says what it does, when to use it and when not to. |
| Inputs | `action` is free text, `id` and `text` are any string. | `z.uuid()` for ids, string limits, optional fields described with examples. |
| Granularity | One tool does four jobs. | One tool per job, so each has its own schema. |
| Output | Only the text "ok". | Structured content plus a short text summary. |
| Annotations | None, so the host cannot tell it can delete data. | `readOnlyHint` on reads, `destructiveHint` on `delete_note`. |
| Errors | "error", with no next step. | Says what went wrong and to call `list_notes`. |

## Why the good version is called correctly more often

The model never sees the code. It chooses from the name, the description and the input
schema. With `data`, a request like "show my notes about Ali" has no words to match, so the
model may pick another tool or none. It must also guess the `action` text ("delete" or
"remove"?), and a wrong guess is only found when the call fails.

With the good version, "show my notes" matches `list_notes`, and "delete that note" matches
`delete_note`. The schema rejects a wrong id before the handler runs. The host can ask the
user before `delete_note` runs because of its annotation. And a failed call tells the model
what to do next, so it can recover without asking the user.