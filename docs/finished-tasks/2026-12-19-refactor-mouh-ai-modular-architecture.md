# TASK: Refactor Mouh AI into a Modular React Native Architecture

Status: done
Priority: high
Created: 2026-12-19
Owner: AI

## Summary

Refactor the monolithic `App.tsx` Mouh AI app into a feature-based modular architecture while preserving all existing UI, functionality, styling, and behavior.

## Motivation / Context

The current `App.tsx` is a 163-line monolithic file containing all screens, components, business logic, types, and AsyncStorage persistence. It needs to be modularized for maintainability and future AI Agent integration.

## Definition of Done

- [ ] All existing features work (dashboard, tasks, goals, memory, chat, persistence, navigation)
- [ ] UI/design preserved (dark navy theme, electric blue accent, typography, spacing, animations)
- [ ] Feature-based folder structure under `src/features/`
- [ ] Shared UI components extracted to `src/components/ui/` and `src/components/layout/`
- [ ] Storage logic extracted to `src/services/storage/asyncStorage.ts`
- [ ] Business logic extracted to hooks (`useTasks`, `useGoals`, `useMemory`)
- [ ] Shared types in `src/types/`
- [ ] `App.tsx` simplified to root entry with providers + navigation only
- [ ] Lint passes (`npm run lint`)
- [ ] Typecheck passes (`npx tsc --noEmit`)
- [ ] Task file moved to `docs/finished-tasks/`

## Steps

1. Inspect project (done)
2. Create shared types, storage service, and utility hooks
3. Extract shared UI components (Button, Card, Input, ProgressBar, TabBar, etc.)
4. Refactor Dashboard screen
5. Refactor Tasks screen
6. Refactor Goals screen
7. Refactor Memory screen
8. Refactor Chat screen
9. Simplify App.tsx (root entry, providers, navigation)
10. Verify navigation and persistence
11. Run TypeScript checks and lint
12. Final report

## Notes / Decisions

- Existing `src/app/` Expo Router starter template is left untouched (separate from Mouh AI app)
- Mouh AI app remains in `App.tsx` as root entry point with inline tab navigation (preserved)
- Storage format (`mouh-ai-v1` key, same JSON shape) preserved for data compatibility
- No new dependencies added

## Related Files

- `App.tsx` - monolithic source to refactor
- `src/constants/theme.ts` - existing theme constants
- `src/hooks/use-theme.ts` - existing theme hook
- `src/components/themed-text.tsx`, `themed-view.tsx` - existing themed primitives
