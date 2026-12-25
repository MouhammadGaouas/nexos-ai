# TASK: Arabic App Localization with Full RTL Support

Status: done
Priority: high
Created: 2026-12-20
Owner: AI

## Summary

Add an English/Arabic language selector in Settings with device-language default, persistent choice, full RTL app layout mirroring, and IBM Plex Sans Arabic typography for the app UI.

## User Decisions

- Translation scope: full app UI only; AI replies, system prompt, seeded sample content, and scenario prompts stay English
- Language selection: manual **English / العربية** toggle in Settings
- Default language: device language on first launch (Arabic if device locale is Arabic, otherwise English)
- RTL scope: full RTL support (mirrored layouts, tab bar, rows, arrows, aligned Arabic text), with code blocks forced LTR
- Arabic font: IBM Plex Sans Arabic

## Changes

**Localization foundation**

- `src/i18n/translations.ts` (new): typed English/Arabic dictionary (125 keys) covering tabs, dashboard, tasks, goals, memory, chat, API key panel, Settings, code blocks, dialogs, AI errors, and model-loading errors, with `{param}` interpolation support.
- `src/i18n/index.ts` (new): runtime language state, `translate`, interpolation, and runtime `t()` for services/utilities outside React.
- `src/i18n/LanguageProvider.tsx` (new): detects device language via `expo-localization` `getLocales()`, loads/stores selection, exposes `{ language, isRtl, ready, setLanguage, t }`, and updates web `<html lang/dir>`.
- `src/services/storage/languageStorage.ts` (new): AsyncStorage persistence under `mouh-ai-language`.
- `src/components/ui/AppText.tsx` (new): localized/RTL-aware text wrapper with `ltr` override for model IDs, API keys, and technical strings.
- `src/constants/mouh-theme.ts`: `MouhArabicFonts`, `localizeFontFamily`, and Manrope-to-IBM-Plex-Sans-Arabic weight mapping; JetBrains Mono stays for code.

**App shell and UI**

- `App.tsx`: wraps app in `LanguageProvider`, loads IBM Plex Sans Arabic fonts, waits for language readiness, applies root `direction`, and localizes storage/API/chat errors.
- `SettingsScreen.tsx`: adds Settings language card (`settings-language-selector`, `settings-language-en`, `settings-language-ar`) with immediate switching; localizes API key, model selector, modal, and remove-key confirmation; sets modal direction.
- Localized all screens/components and hooks: `TabBar`, `Input`, `Button`, `GradientButton`, `Empty`, `TaskItem`, `GoalCard`, `DashboardScreen`, `TasksScreen`, `GoalsScreen`, `MemoryScreen`, `ChatScreen`, `ApiKeyPanel`, `CodeBlock`, `MarkdownMessage`, `use-tasks`, `use-memory`, `aiClient`, `models`, and `confirm`.
- RTL support: root/view `direction`, logical `start`/`end` spacing and corners, mirrored chevrons/arrows, reversed progress gradients, RTL tab order and modals. Code blocks and API key input stay LTR; `MarkdownMessage` detects Arabic content for RTL alignment/fonts while English AI content remains LTR.
- Installed `expo-localization` (~58.0.5) and `@expo-google-fonts/ibm-plex-sans-arabic` (^0.4.2); added `"expo-localization"` plugin to `app.json`.

**Docs**

- `docs/README.md`: documented localization behavior, RTL rules, persistence key, new files, and fonts.

## Definition of Done

- [x] Device language sets first-launch default (Arabic locale → Arabic, else English)
- [x] Settings language toggle switches English/Arabic immediately with persistence
- [x] All app UI labels, placeholders, alerts, accessibility labels, and app/service errors translated
- [x] AI replies, system prompt, seeded content, and scenario prompts remain English in app source
- [x] Full RTL layout mirroring works without app reload; code blocks/API key input stay LTR
- [x] IBM Plex Sans Arabic applied to Arabic UI; Manrope/JetBrains Mono preserved for LTR/code
- [x] `npm run lint` passes
- [x] `npx tsc --noEmit` passes
- [x] Web and Android exports succeed
- [x] Node checks pass for dictionary completeness, interpolation, localized AI/model errors, and font mapping
- [x] Relevant docs updated and task file moved to `docs/finished-tasks/`

## Notes / Decisions

- Direction uses `LanguageProvider` + per-view `direction` styles instead of `I18nManager.forceRTL`, so language changes apply immediately in Expo Go and on web without a reload.
- `expo-doctor` reports one pre-existing schema issue for `android.windowSoftInputMode` in `app.json`; unrelated to this task.

## Related Files

- `App.tsx`
- `src/i18n/translations.ts`
- `src/i18n/index.ts`
- `src/i18n/LanguageProvider.tsx`
- `src/services/storage/languageStorage.ts`
- `src/components/ui/AppText.tsx`
- `src/constants/mouh-theme.ts`
- `src/features/settings/screens/SettingsScreen.tsx`
- `src/features/chat/components/MarkdownMessage.tsx`
- `src/features/chat/components/CodeBlock.tsx`
- `docs/README.md`
