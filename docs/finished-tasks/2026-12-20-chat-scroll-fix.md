# TASK: Fix Chat Screen Scrolling Issue

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Fix the chat conversation area so long AI responses are fully scrollable, with header fixed at top and composer fixed at bottom.

## Problem

`ChatScreen.tsx` used a `ScrollView` with `style={{ flex: 1 }}` followed by sibling elements (error banner, key status, composer, disclaimer) inside the same `flex: 1` container. The `flex: 1` ScrollView consumed all available space, pushing siblings off-screen and preventing users from scrolling down to read long answers.

## Changes

**`src/features/chat/screens/ChatScreen.tsx`**

- Replaced `ScrollView` with `FlatList` for the message list (preferred for lists per AGENTS.md).
- Wrapped `FlatList` + composer in `KeyboardAvoidingView` with `behavior={Platform.OS === 'ios' ? 'padding' : 'height'}` and `keyboardVerticalOffset` for iOS.
- Header (`chatHeading`) stays fixed at top outside the scroll area.
- Composer (`chatComposer`) stays fixed at bottom below `FlatList`.
- `FlatList` uses `keyboardShouldPersistTaps="handled"` so taps on the input don't dismiss the keyboard.
- Moved typing indicator, error banner, and API key status into `ListFooterComponent` so they scroll with messages but stay above the composer.
- `contentContainerStyle` uses `paddingBottom: 110` plus `footerSpacer` `paddingBottom: 20` so the last message is never hidden behind the composer.
- `FlatList` auto-scrolls to the end when `messages` change via `useEffect`.
- Removed unused `ScrollView` / `ScrollViewInstance` imports.
- Fixed `maskApiKey(apiKey ?? '')` type error where `apiKey` is `string | null`.

## Requirements Met

1. ✅ Entire conversation area vertically scrollable via `FlatList`
2. ✅ Header fixed at top
3. ✅ Message input fixed at bottom
4. ✅ Bottom navigation fixed at bottom (handled by `App.tsx` `TabBar`)
5. ✅ Long Markdown responses, code blocks, tables scroll completely
6. ✅ Scroll area auto-adjusts to screen height (`flex: 1`)
7. ✅ Bottom padding (`paddingBottom: 110` + footer spacer) keeps last line visible
8. ✅ Android keyboard handled via `KeyboardAvoidingView` behavior `"height"`
9. ✅ Existing UI design, colors, spacing, and components preserved

## Verification

- `npm run lint` passes
- `npx tsc --noEmit` passes
- `npx expo export --platform web` succeeds
- `npx expo export --platform android` succeeds

## Related Files

- `src/features/chat/screens/ChatScreen.tsx`
- `App.tsx` (unchanged, provides TabBar at bottom)
- `src/features/chat/components/MarkdownMessage.tsx` (unchanged)
- `src/features/chat/components/CodeBlock.tsx` (unchanged)
