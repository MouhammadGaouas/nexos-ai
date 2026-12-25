# TASK: Chat Rate-Limit Handling

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Make chat rate-limit errors from OpenRouter accurate and recoverable: distinguish daily, per-minute, and provider-side 429s, show specific guidance, and automatically retry brief transient limits.

## Motivation / Context

Every HTTP 429 from OpenRouter is currently collapsed into "OpenRouter rate-limited the request. Wait a moment and try again." OpenRouter free models have distinct limits (20 req/min, 50/day or 1,000/day with credits, plus upstream provider limits), and the app does not retry transient provider limits even though OpenRouter includes `Retry-After` / `X-RateLimit-Reset` hints and metadata in the 429 body.

## Definition of Done

- [x] 429 responses are classified (daily, per-minute, provider, other) from headers and error metadata
- [x] Daily limits show a reset/credits message; per-minute limits show wait seconds; provider limits suggest retrying or switching models
- [x] Brief transient 429s retry automatically with backoff, honoring `Retry-After` and `X-RateLimit-Reset`, without retrying daily limits
- [x] English and Arabic translations updated
- [x] `docs/README.md` troubleshooting updated
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. Added `parseRateLimit` to classify 429 responses from OpenRouter headers and `error.metadata` (`free-models-per-day`, `free-models-per-min`, provider errors such as `rate-limited upstream`).
2. Added a retry loop in `sendChat`: honors `Retry-After` (seconds or HTTP date) and `X-RateLimit-Reset` (including `metadata.headers`), waits with abort support, retries up to 2 times when the wait is at most 8 seconds, and never retries daily caps. Unknown 429s without a hint are not retried.
3. Added specific English/Arabic messages for daily caps, per-minute caps (with wait seconds), provider-side limits, and a generic fallback.
4. Updated the troubleshooting table and notes in `docs/README.md`.
5. Ran `npm run lint`, `npx tsc --noEmit`, and Node checks with mocked 429 responses for daily, per-minute, provider, and unknown cases.

## Notes / Decisions

- Never auto-retry the daily free-model cap; surface actionable guidance instead.
- Cap auto-retry waits at 8 seconds and at 2 retries so the 50-second request timeout still applies.

## Related Files

- `src/services/ai/aiClient.ts`
- `src/i18n/translations.ts`
- `docs/README.md`
