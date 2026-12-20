# TASK: Fix Chat Screen Scrolling Issue (Final)

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Fix the chat conversation area so long AI responses are fully scrollable, with header fixed at top and composer fixed at bottom.

## Root Cause

`KeyboardAvoidingView` wrapping the `FlatList` interfered with the `flex: 1` layout calculation on Android. With `behavior: 'height'`, `KeyboardAvoidingView` dynamically resizes itself based on keyboard state, which prevented the `FlatList` from properly filling the available space between the header and composer. Long responses were clipped and could not be scrolled into view.

## Changes

**`src/features/chat/screens/ChatScreen.tsx`**

- Removed `KeyboardAvoidingView` wrapper (was causing layout issues on Android)
- `FlatList` with `style={{ flex: 1 }}` now directly fills the space between header and composer
- Header (`chatHeading`) stays fixed at top
- Composer (`chatComposer`) stays fixed at bottom below `FlatList`
- `FlatList` uses `keyboardShouldPersistTaps="handled"` so taps on input don't dismiss keyboard
- Typing indicator, error banner, and API key status moved into `ListFooterComponent`
- `contentContainerStyle` uses `paddingBottom: 110` plus `footerSpacer` `paddingBottom: 20` so last message is never hidden behind composer
- `FlatList` auto-scrolls to end when `messages` change via `useEffect`
- Removed unused imports (`Platform`, `KeyboardAvoidingView`)

**`app.json`**

- Added `"windowSoftInputMode": "adjustResize"` under `android` for proper Android keyboard handling

## Requirements Met

1. ✅ Entire conversation area vertically scrollable via `FlatList`
2. ✅ Header fixed at top
3. ✅ Message input fixed at bottom
4. ✅ Bottom navigation fixed at bottom (handled by `App.tsx` `TabBar`)
5. ✅ Long Markdown responses, code blocks, tables scroll completely
6. ✅ Scroll area auto-adjusts to screen height (`flex: 1`)
7. ✅ Bottom padding (`paddingBottom: 110` + footer spacer) keeps last line visible
8. ✅ Android keyboard handled via `windowSoftInputMode: adjustResize`
9. ✅ Existing UI design, colors, spacing, and components preserved

## Verification

- `npm run lint` passes (clean, no warnings)
- `npx tsc --noEmit` passes
- `npx expo export --platform web` succeeds
- `npx expo export --platform android` succeeds

## Related Files

- `src/features/chat/screens/ChatScreen.tsx`
- `app.json`
- `src/features/chat/components/MarkdownMessage.tsx` (unchanged)
- `src/features/chat/components/CodeBlock.tsx` (unchanged)
