# TASK: Add Local SQLite Database

Status: done
Priority: medium
Created: 2026-12-21
Owner: AI

## Summary

Replace the single-blob AsyncStorage persistence with an on-device SQLite database (`expo-sqlite`) for tasks, goals, memories, and chat messages.

## Motivation / Context

- `App.tsx` currently loads and saves all app data as one JSON blob under `mouh-ai-v1` via `src/services/storage/asyncStorage.ts`. Every change to any entity re-serializes and rewrites the entire dataset.
- Chat history is unbounded and grows the blob on every message; lists cannot be queried, paginated, filtered, or indexed.
- Future features (multiple conversations, search, per-goal links, message metadata, stats) need per-row reads/writes and a schema with migrations.
- The app is local-first with BYOK API keys and no backend, so a local embedded database fits better than a remote DB.

## Recommendation

Use **`expo-sqlite` ~58.0.19** (SDK 58, included in Expo Go — no development build needed for native).

- Local-first, works offline, WAL mode, prepared statements, typed queries, migrations via `PRAGMA user_version`.
- Built-in DevTools inspector for browsing/editing tables in development.
- Keep `expo-secure-store` for API keys (do not store secrets in SQLite) and keep AsyncStorage for small settings (`provider`, `model`, `language`).
- Use raw SQL with `runAsync`/`getAllAsync`/`getFirstAsync`; Drizzle ORM is optional and not required.

Alternatives considered:

- **Keep AsyncStorage**: fine for small blobs, not for growing chat history or querying.
- **Remote DB (Supabase/Postgres)**: requires accounts/auth/backend and breaks the current no-backend, local-first design.
- **WatermelonDB / Realm**: heavier dependencies with no clear benefit at this scale.

## Proposed Schema (v1)

- `tasks(id TEXT PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`
- `goals(id TEXT PRIMARY KEY, title TEXT NOT NULL, progress INTEGER NOT NULL DEFAULT 0)`
- `memories(id TEXT PRIMARY KEY, text TEXT NOT NULL)`
- `messages(seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, role TEXT NOT NULL CHECK (role IN ('user','assistant')), text TEXT NOT NULL, created_tasks TEXT, created_at TEXT NOT NULL)`

Notes:

- `seq` preserves insertion order without relying on string IDs.
- `created_tasks` stores the optional `ChatMessage.createdTasks` JSON array.
- Seeded defaults are inserted only when the database is first created.
- `PRAGMA journal_mode = WAL` and versioned migrations through `PRAGMA user_version`.

## Changes

- Installed `expo-sqlite` ~58.0.19.
- Added `src/services/storage/database.ts` (connection, WAL on native, v1 schema migration, first-run seeding, legacy import) and `src/services/storage/repositories.ts` (`taskStorage`, `goalStorage`, `memoryStorage`, `messageStorage`).
- Added `src/constants/defaults.ts` and moved first-run data out of `App.tsx`.
- Repurposed `src/services/storage/asyncStorage.ts` as the legacy `mouh-ai-v1` blob loader/cleaner.
- `useTasks`, `useGoals`, and `useMemory` load from SQLite and persist each mutation; `App.tsx` persists chat messages row-by-row and replaces messages on New chat.
- Follow-up: chat messages are now kept in memory only and reset to empty on app close/reopen; schema v2 drops the `messages` table and only tasks, goals, and memories persist in SQLite.
- Added `createdAt` to `ChatMessage`.
- Added `metro.config.js` with wasm assets and COOP/COEP headers for web.
- Updated `docs/README.md` and `AGENTS.md`.
- Verified with `npm run lint`, `npx tsc --noEmit`, and Expo web + Android exports.

## Definition of Done

- [x] `expo-sqlite` installed with `npx expo install expo-sqlite`
- [x] Database module with schema, WAL mode, and `user_version` migrations
- [x] Repository functions for tasks, goals, memories, and messages
- [x] `App.tsx` and feature hooks read/write rows instead of one JSON blob
- [x] One-time migration imports existing `mouh-ai-v1` AsyncStorage data into SQLite (no data loss)
- [x] API keys remain in `expo-secure-store`; small settings remain in AsyncStorage
- [x] Web target handled (metro wasm + COOP/COEP setup, or documented AsyncStorage fallback)
- [x] Behavior implemented and verified in Expo Go / dev build
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Relevant docs updated (AGENTS.md, docs/README.md)
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. Install `expo-sqlite` via `npx expo install expo-sqlite`.
2. Create `src/services/storage/database.ts` (open DB, WAL, migrations) and entity repositories.
3. Port `useTasks`, `useGoals`, `useMemory`, and chat message state in `App.tsx` to the repositories.
4. Add one-time import of the legacy `mouh-ai-v1` blob and clear/retire it after success.
5. Decide web strategy (metro config vs. AsyncStorage fallback) and document it.
6. Verify persistence across restarts, task creation from chat, and New chat reset.
7. Update `docs/README.md` and run lint + typecheck.

## Notes / Decisions

- Open: whether to also add a `conversations` table for multiple saved chats (not required for v1).
- Open: web support approach — `expo-sqlite` on web needs `metro.config.js` wasm + COOP/COEP headers; a platform-specific AsyncStorage fallback is simpler if web stays secondary.
- Keep the storage service interface close to the existing shape so UI components and hooks change minimally.
- Do not store API keys or other secrets in SQLite.
- Implementation note: the `memories` table also stores `created_at` so new memories stay newest-first while imported/seeded memories keep their original order via rowid tie-breaking. Tasks use `created_at DESC, rowid ASC`; goals use insertion order; messages use `seq ASC`.

## Related Files

- `App.tsx`
- `src/services/storage/asyncStorage.ts`
- `src/services/storage/apiKeyStorage.ts`
- `src/features/tasks/hooks/use-tasks.ts`
- `src/features/goals/hooks/use-goals.ts`
- `src/features/memory/hooks/use-memory.ts`
- `src/types/index.ts`
- `src/utils/uid.ts`
- `docs/README.md`
