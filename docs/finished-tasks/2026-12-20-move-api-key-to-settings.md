# TASK: Move API Key Management to Settings Tab

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Move the OpenRouter API key panel out of the Chat screen into a new Settings tab, hide API key status from Chat, and add a Settings tab to the bottom navigation.

## User Decisions

- Move: API key UI panel only
- Destination: new Settings tab
- Chat screen: hide API key status entirely
- Navigation: add Settings tab to the bottom TabBar

## Changes

**`src/types/index.ts`**

- Added `'Settings'` to `TabName`.

**`src/components/layout/TabBar.tsx`**

- Added a Settings tab (settings icon).
- Imported `TabName` from shared types instead of duplicating the union.
- Switched tab items to a compact column layout (icon above label) and reduced label size so six tabs fit on narrow screens while keeping the glass style.

**`src/features/settings/screens/SettingsScreen.tsx`** (new)

- Settings header (PREFERENCES / Settings. / Manage how Mouh AI connects.)
- Shows the masked connected key with Change and Remove actions when a key exists.
- Shows the existing `ApiKeyPanel` for connecting or updating a key.
- Remove uses the existing destructive confirmation.
- Security note about on-device storage and direct OpenRouter requests.

**`src/features/chat/screens/ChatScreen.tsx`**

- Removed `apiKey`, `onSaveApiKey`, and `onRemoveApiKey` props.
- Removed the API key status row, Change/Remove actions, and inline `ApiKeyPanel`.
- Removed related imports and styles.
- Chat footer now only contains the typing indicator and error banner.

**`App.tsx`**

- Renders `SettingsScreen` for the Settings tab with API key state and handlers.
- Chat no longer receives API key props.
- Missing-key send error now points users to Settings.

**`docs/README.md`**

- Added Settings to the routes table and project tree.
- Updated setup/troubleshooting steps to manage the key in Settings.

## Definition of Done

- [x] API key UI lives in the Settings tab
- [x] Chat no longer displays API key status
- [x] Settings tab added to bottom navigation and fits six tabs
- [x] Save / change / remove key flows preserved
- [x] Existing UI colors, spacing, and components preserved
- [x] `npm run lint` passes
- [x] `npx tsc --noEmit` passes
- [x] Web and Android exports succeed
- [x] Docs updated
- [x] Task file moved to `docs/finished-tasks/`

## Related Files

- `src/features/settings/screens/SettingsScreen.tsx`
- `src/features/chat/screens/ChatScreen.tsx`
- `src/features/chat/components/ApiKeyPanel.tsx` (reused unchanged)
- `src/components/layout/TabBar.tsx`
- `src/types/index.ts`
- `App.tsx`
- `docs/README.md`
