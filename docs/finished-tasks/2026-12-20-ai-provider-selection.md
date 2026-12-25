# TASK: Choose Between OpenRouter and Google Gemini

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Let the user pick OpenRouter or Google Gemini as the AI chat provider in Settings, with a separate saved API key and model selection for each provider, and route chat requests (including `create_task` tool calls) through Gemini's native API when selected.

## Motivation / Context

- The app currently supports only OpenRouter: one saved key (`mouh-ai-openrouter-key`), one saved model (`mouh-ai-selected-model`), one model catalog, and one chat client.
- Google Gemini offers a free tier through AI Studio keys, and users may want to switch providers without losing the other provider's key/model.
- Gemini must use the native `generateContent` endpoint with the `x-goog-api-key` header: new AI Studio keys use the `AQ.` format (default since May 2026; legacy `AIza` keys are being retired) and reject `Authorization: Bearer` with `401 API_KEY_SERVICE_BLOCKED` / `ACCESS_TOKEN_TYPE_UNSUPPORTED`.
- Gemini key formats differ (`AIza...` legacy, `AQ....` current), so validation must not enforce a prefix and should rely on API errors.
- Gemini 3+ models use `thinkingLevel`; `thinkingBudget` is deprecated and can return `400 INVALID_ARGUMENT`, while `thinkingLevel` is rejected on Gemini 2.5 and earlier. Sampling params (`temperature`) are also deprecated for the newest models.
- Gemini function calling returns `functionCall` parts alongside `text` parts and optional `thought: true` parts that must be ignored.

## User Decisions

- Provider selector lives in Settings; OpenRouter stays the default for existing users.
- Each provider keeps its own API key and selected model; switching providers preserves the other provider's settings.
- Removing a key resets only that provider's model to its default.
- Gemini API key link opens `https://aistudio.google.com/apikey`.
- Chat routes through OpenRouter unchanged when OpenRouter is active, and through Gemini native `generateContent` when Gemini is active.

## Definition of Done

- [x] Settings shows a provider selector (OpenRouter / Gemini) that switches the active provider and persists the choice
- [x] Saving/removing a key and selecting a model are scoped to the active provider; both keys/models survive provider switches
- [x] Gemini key validation accepts both `AIza...` and `AQ....` keys without prefix checks
- [x] Chat requests use OpenRouter for OpenRouter and native Gemini `generateContent` with `x-goog-api-key` for Gemini
- [x] Gemini supports text replies and `create_task` function calls (ignoring thought parts), and friendly errors for bad keys, rate limits, blocked responses, unavailable models, timeouts, and network failures
- [x] Gemini model picker loads live chat-capable Gemini models from the Gemini Models API, with the default `gemini-flash-latest` option always available
- [x] Gemini requests omit deprecated sampling params and choose thinking config compatible with Gemini 3+ vs 2.5
- [x] EN/AR translations added for all new UI and error strings
- [x] Mocked Node checks pass, `npm run lint` passes, `npx tsc --noEmit` passes
- [x] `docs/README.md` updated and task file moved to `docs/finished-tasks/`

## Steps

1. Add `AiProvider` type and `GEMINI_CREATE_TASK_DECLARATION` to the tool schema module.
2. Add `src/services/ai/geminiClient.ts` with native chat requests, payload/response mapping, key validation, error mapping, and 429 retries.
3. Extend `sendChat` with provider dispatch and add Gemini model fetch/filter helpers to `models.ts`.
4. Make API key/model storage provider-aware and add `providerStorage.ts`.
5. Add EN/AR strings and wire provider state through `App.tsx`, `SettingsScreen`, `ApiKeyPanel`, and `ChatScreen`.
6. Update docs, run mocked tests + lint + typecheck, move this spec to `docs/finished-tasks/`.

## Notes / Decisions

- Gemini endpoint: `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`, header `x-goog-api-key`; model list: `GET https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000` with the same header.
- Default Gemini model: `gemini-flash-latest`.
- `generationConfig` for Gemini: `maxOutputTokens: 4096`; `temperature` omitted because newer Gemini models deprecate sampling parameters; for Gemini 3+ models (and `*-latest` aliases) send `thinkingConfig: { thinkingLevel: 'low' }`, and omit thinking config for Gemini 2.5 and earlier.
- Gemini history conversion maps `assistant` → `model`, merges consecutive same-role messages, and drops leading non-user messages.
- Gemini 429 retries use `Retry-After` or `RetryInfo.retryDelay` up to 2 times when the wait hint is ≤ 8 seconds; daily quota errors are never retried.
- Storage keys: `mouh-ai-openrouter-key` (existing), `mouh-ai-gemini-key`, `mouh-ai-selected-model` (existing), `mouh-ai-selected-gemini-model`, `mouh-ai-provider`.
- `filterGeminiModels` removes the `gemini-flash-latest` alias from the fetched list (it is always the default option) so the picker never shows a duplicate.

## Implementation Summary

1. Added `AiProvider` (`'openrouter' | 'gemini'`) to `src/types/index.ts` and `GEMINI_CREATE_TASK_DECLARATION` (lowercase OpenAPI subset, no `additionalProperties`) to `src/services/ai/aiTools.ts`.
2. Added `src/services/ai/geminiClient.ts` with `DEFAULT_GEMINI_MODEL`, `GEMINI_KEYS_URL`, `GEMINI_MODELS_URL`, loose key validation (`>= 10` non-whitespace chars), `normalizeGeminiModelId`, `usesThinkingLevel`, `buildGeminiPayload`, `parseGeminiResponse`, and `sendGeminiChat` (native `generateContent`, `x-goog-api-key`, 50s timeout, thought-part filtering, function-call parsing, error mapping, key redaction, ≤8s 429 retries up to 2).
3. Updated `sendChat` in `aiClient.ts` with `provider` (default `'openrouter'`), provider-aware key validation/missing-key errors, Gemini dispatch to `sendGeminiChat`, and `normalizeModelId(raw, fallback)`. OpenRouter payload/retry behavior is unchanged.
4. Extended `models.ts` with `ModelOption`/`GeminiModelOption`, `filterGeminiModels` (requires `generateContent`, keeps `gemini-*`, excludes image/audio/TTS/live/embedding/robotics/computer-use/thinking variants and the default alias, dedupes/sorts), and `fetchGeminiModels` with timeout and friendly errors.
5. Made `apiKeyStorage` (native + web) and `modelStorage` provider-aware with backward-compatible defaults (`openrouter`); added `providerStorage.ts` for `mouh-ai-provider`.
6. Added EN/AR translations for provider selection, Gemini API key panel/section, Gemini model picker states, Gemini chat errors, and Gemini model-list errors.
7. Wired per-provider state in `App.tsx` (keys, models, provider persistence, scoped save/remove/select, missing-key error, provider passed to `sendChat`); added the provider card to `SettingsScreen`, made `ApiKeyPanel` and the model modal provider-aware, and added the default Gemini model label to `ChatScreen`.
8. Updated `docs/README.md` setup, architecture, Gemini specifics, and troubleshooting.

## Verification

- `node /tmp/opencode/test-provider-selection.mjs`: passed (tool declaration, Gemini key/model validation, payload for Gemini 3.x / 2.5 / aliases, thought/text/functionCall parsing, OpenRouter regression, provider key validation, 401/400/403/404/429 daily/minute/retry/Retry-After/blocked/empty/500/redaction/503/network/abort errors, Gemini model filtering + fetch errors, provider-scoped native/web key + model + provider storage).
- `node /tmp/opencode/test-task-tools.mjs`: passed (existing task tool tests with new provider dispatch module).
- `node /tmp/opencode/test-ai.mjs`: passed (existing OpenRouter 429 classification tests).
- `npm run lint` and `npx tsc --noEmit`: passed.

## Related Files

- `src/types/index.ts`
- `src/services/ai/aiTools.ts`
- `src/services/ai/geminiClient.ts` (new)
- `src/services/ai/aiClient.ts`
- `src/services/ai/models.ts`
- `src/services/storage/apiKeyStorage.ts`
- `src/services/storage/apiKeyStorage.web.ts`
- `src/services/storage/modelStorage.ts`
- `src/services/storage/providerStorage.ts` (new)
- `src/i18n/translations.ts`
- `App.tsx`
- `src/features/settings/screens/SettingsScreen.tsx`
- `src/features/chat/components/ApiKeyPanel.tsx`
- `src/features/chat/screens/ChatScreen.tsx`
- `docs/README.md`
