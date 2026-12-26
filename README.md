![Nexos AI banner](assets/images/nexos-ai-banner.png)

# Nexos AI

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://docs.expo.dev/versions/v58.0.0/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A private, on-device AI companion built with Expo and React Native. Bring your own
OpenRouter or Google Gemini API key, chat with any supported model, and keep your
memories and conversations on your device — no backend, no accounts, no bundled keys.

## Features

- **Bring your own key (BYOK)** — connect OpenRouter or Google Gemini from Settings.
  Keys are stored in `expo-secure-store` (Keychain / Android Keystore), never in SQLite.
- **Free model picker** — switch between live free OpenRouter models or Gemini chat
  models from Settings or the model pill above the chat composer.
- **Persistent chat history** — multiple conversations saved in on-device SQLite,
  with auto-generated titles, last-message previews, and a history bottom sheet.
- **On-device memories** — save personal memories that are added to the chat context
  so the assistant knows you across conversations.
- **Rich Markdown replies** — GitHub-flavored Markdown with syntax-highlighted code
  blocks, language labels, and copy buttons.
- **English & العربية** — full localization with RTL layout, Arabic fonts, and a
  manual language toggle persisted across launches.
- **Rate-limit aware** — clear messaging and automatic backoff for provider limits
  and daily free-tier caps.
- **Dark, flat, navy/indigo UI** — consistent theme tokens, custom fonts, and
  cross-platform layout for iOS, Android, and web.

## Quick start

```bash
git clone https://github.com/MouhammadGaouas/nexos-ai.git
cd nexos-ai
npm install
npx expo start
```

From the Expo CLI you can open the app in Expo Go, an Android emulator, an iOS
simulator, or the browser (`w`).

### Connect an AI provider

1. Open the **Settings** tab and choose **OpenRouter** or **Gemini**.
2. Paste an API key:
   - **OpenRouter** — create one at [openrouter.ai/keys](https://openrouter.ai/keys).
   - **Gemini** — create one at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
3. Optionally choose a model under **Chat model** or from the Chat composer pill.
4. Start chatting.

No API key ships with the app, and no backend or build-time environment variables
are required.

## Tech stack

| Layer | Tools |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19, TypeScript 6 |
| Storage | `expo-sqlite` (memories, conversations, messages), `expo-secure-store` (API keys), `AsyncStorage` (settings) |
| AI providers | OpenRouter Chat Completions API, Google Gemini `generateContent` API |
| Rendering | `react-native-marked`, `highlight.js`, `react-native-svg` |
| Fonts & icons | Crimson Pro, Commissioner, Spline Sans Mono, Noto Naskh/Sans Arabic, MaterialIcons |
| Tooling | ESLint (Expo config), EAS Build/Update |

## Project structure

```text
src/
├── components/       # Shared UI (AppText, Input, PageHeader, TabBar, …)
├── features/         # Feature modules: dashboard, chat, memory, settings, setup
├── constants/        # Theme tokens and default seed data
├── i18n/             # English/Arabic translations and LanguageProvider
├── services/         # AI clients, model catalog, SQLite and key storage
├── types/            # Shared TypeScript types
└── utils/            # Small helpers
docs/                 # Detailed architecture docs and task specs
screens/              # Static UI mockups
```

App entry point: `App.tsx`, which manages tab navigation and global state.

## Scripts

| Script | Command | Description |
|---|---|---|
| `start` | `expo start` | Start the Expo dev server |
| `android` | `expo run:android` | Build and run on Android |
| `ios` | `expo run:ios` | Build and run on iOS |
| `web` | `expo start --web` | Open in the browser |
| `lint` | `expo lint` | Run ESLint |

Type-check with `npx tsc --noEmit`.

## Documentation

- [`docs/README.md`](docs/README.md) — architecture, provider setup, troubleshooting,
  SQLite schema, localization, and storage details.
- [`AGENTS.md`](AGENTS.md) — project conventions and contribution rules.
- [`docs/tasks/`](docs/tasks/) and [`docs/finished-tasks/`](docs/finished-tasks/) — task specs.

## Contributing

1. Follow the conventions in [`AGENTS.md`](AGENTS.md).
2. Run `npm run lint` and `npx tsc --noEmit` before opening a pull request.
3. Keep feature code in `src/features/<feature>/` and shared UI in `src/components/ui/`.

## License

[MIT](LICENSE)
