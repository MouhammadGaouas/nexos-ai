# TASK: Free Model Selector in Settings

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

After entering an OpenRouter API key, let the user choose between the Auto free router and live free models fetched from OpenRouter, displayed in Settings.

## User Decisions

- Models: live free models from OpenRouter + Auto (`openrouter/free`)
- Selector location: Settings only (Chat shows the selected model name)
- Selector UI: pill/card + searchable modal list
- Default: Auto (Free router) included and selected by default
- Persistence: save selection on device; reset to Auto when the API key is removed

## Changes

**`src/services/ai/models.ts`** (new)

- `fetchFreeModels` calls `GET https://openrouter.ai/api/v1/models` with timeout and friendly errors.
- `filterFreeModels` keeps models with $0 prompt and completion pricing (also rejecting non-zero request/image/web-search/reasoning prices), excludes the Auto router id, dedupes, and sorts by name.

**`src/services/storage/modelStorage.ts`** (new)

- AsyncStorage wrapper for the selected model id (`get`, `set`, `remove`).

**`src/services/ai/aiClient.ts`**

- `sendChat` accepts optional `model`; validates with `normalizeModelId` and falls back to `openrouter/free`.
- Key-related error messages now reference Settings.

**`src/features/settings/screens/SettingsScreen.tsx`**

- New **Chat model** card shows the active model name/subtitle and opens a searchable bottom-sheet modal.
- Modal lists **Auto (Free router)** first plus live free models; selected row is highlighted with a checkmark; loading, error + Retry, and empty states included.
- Models load when a key is present and reload on key change; selection updates the app and closes the picker.
- Removing the key closes the picker and resets to Auto.

**`src/features/chat/screens/ChatScreen.tsx`**

- Receives `selectedModel` and displays a small non-interactive `Model · ...` label above the composer.

**`App.tsx`**

- Loads/persists `selectedModel` via `modelStorage`, defaults to `openrouter/free`, resets on key removal, and passes it to `sendChat`.
- Passes model state/handlers to Settings and Chat screens.

**`docs/README.md`**

- Documented the selector, live free-model filtering, persistence/reset behavior, new files, and troubleshooting.

## Definition of Done

- [x] Settings displays model selector only after an API key exists
- [x] Live free models loaded from OpenRouter with Auto option and search
- [x] Selection persisted and sent as `model` in chat requests
- [x] Default Auto; removing key resets selection and stored model
- [x] Chat shows selected model name without a selector
- [x] Existing glass UI design/colors preserved
- [x] `npm run lint` passes
- [x] `npx tsc --noEmit` passes
- [x] Web and Android exports succeed
- [x] Node checks cover free-model filtering, model normalization, and chat payload model routing
- [x] Task file moved to `docs/finished-tasks/`

## Related Files

- `src/services/ai/models.ts`
- `src/services/ai/aiClient.ts`
- `src/services/storage/modelStorage.ts`
- `src/features/settings/screens/SettingsScreen.tsx`
- `src/features/chat/screens/ChatScreen.tsx`
- `App.tsx`
- `docs/README.md`
