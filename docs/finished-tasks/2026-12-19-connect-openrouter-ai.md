# TASK: Connect Mouh AI Chat to OpenRouter via Local Node Backend

Status: done
Priority: high
Created: 2026-12-19
Owner: AI

## Summary

Wire the existing chat UI to a real OpenRouter model through a local Node backend that keeps the API key off the device, using saved tasks, goals, and memories as context.

## Motivation / Context

`sendMessage` in `App.tsx` currently appends a hardcoded demo reply. The user wants the chat to work with a real AI provider while keeping the API key secret and testing on a physical phone in Expo Go. Choices confirmed by the user:

- Provider: OpenRouter (OpenAI-compatible chat completions API)
- Backend: local Node server in this repo, no extra runtime dependencies
- AI abilities: chat with app context (tasks, goals, memories); no app-data mutations in v1
- Response mode: single request/response with a typing indicator (no streaming)
- Test device: physical phone via Expo Go on the same Wi-Fi (LAN URL)

## Definition of Done

- [x] Local Node backend exposes `POST /chat` and `GET /health`, binds `0.0.0.0:8787`
- [x] Backend calls OpenRouter with `OPENROUTER_API_KEY` from env; key never reaches the app bundle
- [x] Backend builds a Mouh AI system prompt including tasks, goals, and memories
- [x] Backend validates input, limits context/history, handles upstream errors/timeouts with safe messages
- [x] CORS and `OPTIONS` handled so web testing also works
- [x] App calls backend through a typed `src/services/ai/aiClient.ts` service
- [x] `App.tsx` `sendMessage` sends real history + context, appends the AI reply, and persists it
- [x] Typing indicator ("Mouh AI is thinking…") shown; send button disabled while waiting
- [x] Friendly error handling when backend is unreachable or misconfigured; failed send keeps the user message
- [x] Demo disclaimer replaced; fresh welcome message updated
- [x] `.env.example` files and docs explain OpenRouter key, LAN IP, and run commands
- [x] `.env` and `server/.env` ignored by git
- [x] Backend unit/smoke test with a local mock upstream; app functional test with mocked backend
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Android + web exports succeed (`npx expo export --platform ...`)
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. **Backend**
   - Add `server/index.js` (Node built-in `http` + global `fetch`, no dependencies).
   - Config: `OPENROUTER_API_KEY` (required), `OPENROUTER_MODEL` (default `openai/gpt-4o-mini`), `OPENROUTER_BASE_URL` (default `https://openrouter.ai/api/v1`, override for tests), `PORT` (default `8787`).
   - `GET /health` returns model and configured flag without secrets.
   - `POST /chat` accepts `{ messages, context: { tasks, goals, memories } }`, validates/trims input, keeps the last ~20 messages, caps long strings, injects context into a system prompt, calls `${OPENROUTER_BASE_URL}/chat/completions`, returns `{ text }`.
   - Timeout upstream calls (~45s), sanitize errors (never echo key), handle `OPTIONS`/CORS, log requests without secrets.
   - Add `.env.example` files and npm script `server` (using `node --env-file=server/.env server/index.js`).
2. **App**
   - Add `src/services/ai/aiClient.ts` with typed request/response and clear configuration/runtime errors.
   - Update `App.tsx`: async `sendMessage` with `isSending`, optimistic user message, context payload, append assistant reply, error fallback, persist through existing storage flow; update welcome copy.
   - Update `ChatScreen.tsx`: typing bubble, disabled send while sending, config/error status, remove demo disclaimer.
   - Add `.env.example` with `EXPO_PUBLIC_AI_API_URL=http://<LAN-IP>:8787/chat`; document that this URL is public and must not contain secrets.
3. **Docs**
   - Add setup/troubleshooting section: OpenRouter key, finding LAN IP, same Wi-Fi, firewall port 8787, clearing Metro cache, Android cleartext note with HTTPS tunnel fallback.
4. **Verification**
   - Start mock upstream on localhost, run backend, verify `/health`, context injection, max history, upstream errors, missing-key error.
   - Build web with mock backend; test send, typing indicator, error state, conversation persistence.
   - Run `npm run lint`, `npx tsc --noEmit`, Android/web exports.
   - Manual check on phone described in docs (user adds their own OpenRouter key locally).

## Notes / Decisions

- No API key or `.env` values will be requested in chat or committed.
- OpenRouter is OpenAI-compatible; default model is configurable via `server/.env`.
- History limited to last 20 messages for token/cost control; local storage still keeps full chat.
- Out of scope for v1: token streaming, tool actions (AI editing tasks/goals/memories), cloud deployment/auth, multi-conversation management.
- Verified 2026-12-19: 9 backend tests pass, `tsc` and lint pass, Android/web exports succeed, Playwright E2E with mock OpenRouter passes (typing indicator, context injection, error banner, persistence).

## Related Files

- `App.tsx` — `sendMessage`, chat state, persistence
- `src/features/chat/screens/ChatScreen.tsx` — composer, typing/error UI
- `src/services/ai/aiClient.ts` — new app-side AI service
- `server/index.js`, `server/.env.example`, `.env.example` — new backend + config examples
- `package.json` — add `server` script
- `.gitignore` — ignore env files
- `docs/README.md` — setup and troubleshooting docs
- `docs/finished-tasks/2026-12-19-connect-openrouter-ai.md` — this spec
