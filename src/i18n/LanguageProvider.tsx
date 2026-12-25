import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { getLocales } from 'expo-localization';

import { setRuntimeLanguage, translate } from '@/i18n';
import {
  type Language,
  type TranslationKey,
  type TranslationParams,
} from '@/i18n/translations';
import { languageStorage } from '@/services/storage/languageStorage';

type LanguageContextValue = {
  language: Language;
  isRtl: boolean;
  ready: boolean;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  isRtl: false,
  ready: false,
  setLanguage: () => {},
  t: key => translate('en', key),
});

function detectDeviceLanguage(): Language {
  try {
    const first = getLocales()[0];
    const code = first?.languageCode?.toLowerCase();
    const tag = first?.languageTag?.toLowerCase();
    if (code === 'ar' || tag?.startsWith('ar')) return 'ar';
  } catch {
    // Fall back to English if device locales are unavailable.
  }
  return 'en';
}

function applyDocumentDirection(language: Language) {
  if (Platform.OS !== 'web') return;
  const doc = (
    globalThis as {
      document?: { documentElement?: { lang: string; dir: string } };
    }
  ).document;
  if (!doc?.documentElement) return;
  doc.documentElement.lang = language;
  doc.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
}

type LanguageProviderProps = {
  children: ReactNode;
};

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(detectDeviceLanguage);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    languageStorage
      .get()
      .then(stored => {
        if (!active) return;
        if (stored) {
          setLanguageState(stored);
          setRuntimeLanguage(stored);
        }
        setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setRuntimeLanguage(language);
    applyDocumentDirection(language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    setRuntimeLanguage(next);
    applyDocumentDirection(next);
    languageStorage.set(next).catch(() => {});
  }, []);

  const isRtl = language === 'ar';

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(language, key, params),
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ language, isRtl, ready, setLanguage, t }),
    [language, isRtl, ready, setLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
