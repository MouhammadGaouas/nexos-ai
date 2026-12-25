# TASK: AI Creates Tasks from Chat (Tool Calling)

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Let Mouh AI create tasks in the user's task list when asked in Chat, using OpenRouter native tool calling with strict local validation and a clear confirmation in the conversation.

## Motivation / Context

- `sendChat` currently returns only text (`src/services/ai/aiClient.ts`); the system prompt includes saved tasks as read-only context, and no AI actions exist.
- Tasks can only be added manually from the Tasks screen through `addTask` (`src/features/tasks/hooks/use-tasks.ts`).
- `openrouter/free` and 15 of 18 free models in OpenRouter's live catalog support `tools` and `tool_choice` (all relevant free chat models; checked 2026-12-20).
- Free OpenRouter accounts have a 50 requests/day cap, so the default design must avoid extra round-trips per action.

## User Decisions

- Agent depth: single request + local confirmation (no follow-up model round-trip).
- Scope: `create_task` only in v1; tool layer kept extensible.
- Trigger: explicit user requests to add/create/remember a task or to-do only.
- Confirmation UX: model text reply + compact "Task created" chip with task titles.
- Batch size: up to 5 tasks per message.
- Model compatibility: native OpenRouter tool calling; no prompt-JSON fallback in v1.

## Proposed Architecture

### Data flow (single request)

1. User sends "Add a task to study ML for 30 minutes".
2. `sendChat` posts to OpenRouter with `tools: [create_task]` and `tool_choice: "auto"`, plus system-prompt rules for when to call it.
3. OpenRouter returns `choices[0].message.content` and/or `choices[0].message.tool_calls`.
4. The app validates tool calls, creates tasks locally, and appends an assistant message (model text and/or localized confirmation + created-task metadata).
5. Existing save effect persists tasks and messages; the next chat request's system prompt includes the new tasks from state.

### Changes by file

**`src/services/ai/aiTools.ts`** (new)

- Export `CREATE_TASK_TOOL` (OpenAI/OpenRouter function schema): `title: string`, required, no extra properties.
- Export `AiToolCall` type: `{ id: string; name: string; arguments: string }`.
- Export `parseToolCalls(data)` to safely extract function calls from `choices[0].message.tool_calls` (tolerate missing IDs/unexpected shapes).
- Export `planCreateTasks(toolCalls)` returning validated task titles:
  - Parse `arguments` as JSON; require non-empty string `title`.
  - Trim, collapse excess whitespace, cap at 160 chars.
  - Ignore unknown tool names and malformed calls.
  - Deduplicate within the batch (case-insensitive).
  - Cap at `MAX_TASKS_PER_MESSAGE` (default 5).
- Keep all validation outside the UI and independent of provider response quirks.

**`src/services/ai/aiClient.ts`**

- Extend `buildSystemPrompt`: explain `create_task`; call it only on explicit requests to add/create/remember a task or to-do, never for hypothetical suggestions; one call per task; include dates/times in the title because tasks have no due-date field; keep titles short and in the user's language.
- Add `tools: [CREATE_TASK_TOOL]` and `tool_choice: 'auto'` to the chat payload (allow multiple parallel calls so one message can add several tasks).
- Define `SendChatResult = { text: string; toolCalls: AiToolCall[] }`.
- `sendChat` returns `SendChatResult`; keep `extractContent` for text and add tool-call extraction. Only throw `ai.emptyReply` when both text and tool calls are absent.
- Existing timeout, retry, 429 classification, and key-redaction logic must cover requests carrying tools unchanged.
- Do not persist raw tool-call structures in chat history; the app sends normalized user/assistant history on later turns.

**`src/features/tasks/hooks/use-tasks.ts`**

- Add `addTasks(titles: string[])` that:
  - trims and caps titles, ignores empties;
  - deduplicates against the latest task list and within the batch (case-insensitive);
  - prepends new tasks with `id: uid()`, `done: false`, `createdAt: new Date().toISOString()`;
  - returns `{ created: string[]; skipped: string[] }` for confirmation text.
- Keep `addTask(title)` delegating to `addTasks([title])`.

**`App.tsx`**

- Update `sendMessage` to consume `{ text, toolCalls }`.
- Plan valid task titles from tool calls, call `addTasks`, and build the assistant message:
  - Use the model's text when present.
  - If text is absent, use a localized confirmation listing created tasks.
  - Attach optional `createdTasks` metadata to the message for the chat chip (if chosen).
  - If tool calls existed but none produced valid tasks and no text exists, surface a normal chat error or a localized "couldn't create task" message instead of silently doing nothing.
- On any request error, do not apply tool calls.

**`src/types/index.ts`**

- Extend `ChatMessage` with optional `createdTasks?: string[]` (old stored messages remain valid).

**`src/features/chat/screens/ChatScreen.tsx`**

- If the chip option is selected, render a compact confirmation row inside/under the assistant bubble listing created task titles with a checkmark icon and accessible label.
- Keep existing markdown rendering for the message text.

**`src/i18n/translations.ts`**

- Add EN/AR strings for single/multiple task confirmation, skipped duplicates, and chip accessibility label.
- Reuse `ai.emptyReply` for truly empty responses.

**`docs/README.md`**

- Document that Mouh AI can create tasks from chat, how to trigger it, the 5-task cap, dedupe behavior, and that only explicit requests create tasks.
- Update the "AI tool actions are not enabled" line.

### Future extension (out of scope for v1)

- A full agent loop would append the assistant `tool_calls` message plus `tool` result messages to the request and call the model again (max 2 rounds). This costs 2+ OpenRouter requests per action and is intentionally deferred to protect the free-tier quota.
- Later tools can reuse `aiTools.ts`: complete/reopen/delete task, update goal progress, add/remove memory. Destructive actions would need preview/confirmation guardrails.

## Validation & Safety

- Never trust model-provided IDs, roles, or arbitrary fields; only `title` is accepted for `create_task`.
- Reject empty/whitespace titles, cap title length and batch size, ignore unknown tools.
- Deduplicate against existing tasks so retries or repeated phrasing do not add duplicates.
- No destructive actions in v1 (no complete/delete unless scope expands).
- Keep user message in chat when a request fails; only apply actions from a successful parsed response.

## Verification

- Node checks with mocked fetch for:
  - plain text reply unchanged;
  - single and multiple `create_task` calls produce validated titles;
  - malformed JSON, missing title, unknown tool, and empty titles are ignored;
  - title trimming/length cap, batch cap, and dedupe;
  - tool call with empty content is not treated as an error;
  - 429 retry path still works with tools in the payload.
- Manual checks on web + Android: ask to add a task in English and Arabic, verify Tasks tab, persistence after reload, and no task created for a normal question.
- `npm run lint` and `npx tsc --noEmit` pass.

## Implementation Summary

1. Added `src/services/ai/aiTools.ts` with the `create_task` schema, tolerant `parseToolCalls`, and `planCreateTasks` (JSON/title validation, 160-char normalization, 5-task cap, intra-batch dedupe, rejected-call count).
2. Updated `sendChat` and `buildSystemPrompt` in `src/services/ai/aiClient.ts` to send `tools: [CREATE_TASK_TOOL]` with `tool_choice: 'auto'`, return `{ text, toolCalls }`, and only raise `ai.emptyReply` when both are absent. Existing timeout/retry/key-redaction paths still apply.
3. Added `addTasks` in `src/features/tasks/hooks/use-tasks.ts` with latest-state dedupe, title normalization/cap, and `{ created, skipped }` results; `addTask` now delegates to it.
4. Updated `App.tsx` `sendMessage` to execute valid tool calls after a successful response, persist only `createdTasks` titles on the assistant message, and append localized duplicate/malformed-call notes. Tool calls are never applied when the request fails.
5. Added the compact task-created chip to `src/features/chat/screens/ChatScreen.tsx`, optional `createdTasks` to `ChatMessage`, and EN/AR task + chip strings.
6. Updated `docs/README.md` with AI task creation behavior and scoped tool actions.

## Definition of Done

- [x] OpenRouter payload includes the `create_task` tool and system-prompt rules
- [x] `sendChat` returns text + tool calls without regressing normal chat or 429 handling
- [x] Valid tool calls create deduped, validated tasks through `addTasks`
- [x] Chat shows a clear confirmation (chip and/or text) in EN and AR
- [x] No raw tool-call messages are persisted; storage schema remains backward compatible
- [x] Node checks, `npm run lint`, and `npx tsc --noEmit` pass
- [x] `docs/README.md` updated and task file moved to `docs/finished-tasks/`

## Related Files

- `src/services/ai/aiTools.ts` (new)
- `src/services/ai/aiClient.ts`
- `src/features/tasks/hooks/use-tasks.ts`
- `src/features/chat/screens/ChatScreen.tsx`
- `src/types/index.ts`
- `src/i18n/translations.ts`
- `App.tsx`
- `docs/README.md`
