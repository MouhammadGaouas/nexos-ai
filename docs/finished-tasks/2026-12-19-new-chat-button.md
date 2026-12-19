# TASK: New Chat Button

Status: done
Priority: medium
Created: 2026-12-19
Owner: AI

## Summary

Add a New chat button to the Chat header that resets the conversation to the welcome message.

## Motivation / Context

The user asked whether a New chat button existed and requested adding one. Clarifying questions confirmed:

- Placement: Chat header button
- Reset behavior: clear messages and show the existing welcome message again, preserving tasks, goals, memories, and API key
- Confirmation: clear immediately, no confirm dialog
- While AI is replying: disable the button

## Definition of Done

- [x] New chat glass pill button in Chat header with compose icon and label
- [x] Tapping resets messages to the welcome message, clears draft and chat error
- [x] Saved API key, tasks, goals, and memories remain unchanged
- [x] Button disabled while `isSending`, with guard inside handler
- [x] Accessibility role/label/disabled state set
- [x] README updated with New chat behavior
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Web and Android exports succeed
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. Ask clarifying questions about placement, reset behavior, confirmation, and sending state.
2. Add `onStartNewChat` prop and header row/button to `ChatScreen.tsx`.
3. Add `startNewChat` callback to `App.tsx` and wire prop.
4. Update docs and verify build.

## Notes / Decisions

- The welcome message keeps its stable `welcome` id so existing message sanitization remains valid.
- The button is visible whenever the Chat header is shown (even if the key was removed), so a stale conversation can still be cleared.

## Related Files

- `src/features/chat/screens/ChatScreen.tsx`
- `App.tsx`
- `docs/README.md`
