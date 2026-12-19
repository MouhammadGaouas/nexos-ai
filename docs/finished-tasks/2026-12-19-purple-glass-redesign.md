# TASK: Purple Glass UI Redesign

Status: done
Priority: high
Created: 2026-12-19
Owner: AI

## Summary

Restyle the app to match the purple glassmorphism chat design: gradient hero, wireframe mesh background, glass cards, gradient CTA with orb, and a floating tab bar.

## Motivation / Context

The user wants the app to adopt the exact visual style of the provided reference screen.

## Definition of Done

- [x] Purple gradient + mesh background applied app-wide
- [x] Home screen mirrors reference layout (greeting, hero title, Start Now CTA, Role-Play card)
- [x] Floating glass tab bar with active pill styling
- [x] All existing screens restyled consistently (Chat, Tasks, Goals, Memory)
- [x] Chat, navigation, and local persistence still work
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. Install gradient, icon, and font packages
2. Generate mesh and orb visual assets
3. Update theme tokens and shared UI components
4. Rebuild Home and restyle remaining screens
5. Verify lint and typecheck

## Notes / Decisions

- Generated local PNG assets instead of remote images.
- Kept all five existing tabs so existing functionality is preserved.

## Related Files

- `App.tsx`
- `src/constants/mouh-theme.ts`
- `src/components/layout/`
- `src/features/`
