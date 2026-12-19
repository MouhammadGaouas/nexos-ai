# TASK: Bring-Your-Own-Key OpenRouter Chat (No Backend)

Status: done
Priority: high
Created: 2026-12-19
Owner: AI

## Summary

Replace the local Node OpenRouter proxy with a bring-your-own-key flow where each user pastes their own OpenRouter API key into the app and the app calls OpenRouter directly.

## Motivation / Context

The previous setup required running/deploying `server/index.js` and configuring `EXPO_PUBLIC_AI_API_URL` at build time. The user changed the plan: users should paste their own API key in the app so no backend or deployment is needed.

## Definition of Done

- [x] Chat screen shows a "Connect OpenRouter" key form when no key is saved (input, show/hide, Save, link to openrouter.ai/keys)
- [x] Saved key shows a status row above the composer with masked key, Change, and Remove
- [x] Key persisted with `expo-secure-store` on native and `AsyncStorage` on web
- [x] `aiClient.ts` calls OpenRouter directly with `Authorization: Bearer <user key>`; no server or build-time env URL
- [x] System prompt/context (tasks, goals, memories) and history limits moved client-side
- [x] Key format validated (`sk-or-v1-`); friendly errors for 401/403, 402, 429, network failures, timeouts; key redacted from upstream errors
- [x] Local server, `.env.example`, and server npm scripts removed; docs updated for BYOK
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Android + web exports succeed and client logic verified with mocked fetch
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. Install `expo-secure-store` and add native/web key storage services.
2. Rewrite `src/services/ai/aiClient.ts` for direct OpenRouter calls with client-side prompt construction.
3. Add `ApiKeyPanel` and key status/change/remove UI in Chat; wire state and persistence in `App.tsx`.
4. Remove local backend/env setup and update docs.
5. Verify with lint, typecheck, exports, and mocked-fetch client checks.

## Notes / Decisions

- Model is `openrouter/free` in `aiClient.ts`, so OpenRouter automatically selects an available free model per request.
- Each user pays for their own OpenRouter usage; the app ships no key.
- Web fallback uses `AsyncStorage` because `expo-secure-store` does not support web.
- Direct calls work because OpenRouter allows browser CORS and native fetch has no CORS restrictions.

## Related Files

- `App.tsx`
- `src/features/chat/screens/ChatScreen.tsx`
- `src/features/chat/components/ApiKeyPanel.tsx`
- `src/services/ai/aiClient.ts`
- `src/services/storage/apiKeyStorage.ts`
- `src/services/storage/apiKeyStorage.web.ts`
- `docs/README.md`
- `app.json`, `package.json`
