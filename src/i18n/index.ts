import {
  ar,
  en,
  type Language,
  type TranslationKey,
  type TranslationParams,
} from './translations';

export type { Language, TranslationKey, TranslationParams };

let runtimeLanguage: Language = 'en';

export function setRuntimeLanguage(language: Language): void {
  runtimeLanguage = language;
}

export function getRuntimeLanguage(): Language {
  return runtimeLanguage;
}

export function translate(
  language: Language,
  key: TranslationKey,
  params?: TranslationParams
): string {
  let text = language === 'ar' ? ar[key] : en[key];
  if (!text) text = en[key];
  if (!params) return text;
  for (const [name, value] of Object.entries(params)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}

export function t(key: TranslationKey, params?: TranslationParams): string {
  return translate(runtimeLanguage, key, params);
}
