import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Locale } from '../i18n';

export const LOCALE_KEY = 'cctv.locale.v1';

function isLocale(value: string | null): value is Locale {
  return value === 'en' || value === 'am';
}

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
} | null>(null);

export function LocaleProvider({
  children,
  initialLocale,
  restoreStored = true,
}: {
  children: ReactNode;
  initialLocale: Locale;
  /** Disable when a URL parameter explicitly requests an interface language. */
  restoreStored?: boolean;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    if (!restoreStored) return;
    let active = true;
    AsyncStorage.getItem(LOCALE_KEY)
      .then(stored => {
        if (active && isLocale(stored)) setLocaleState(stored);
      })
      .catch(() => {
        // The interface falls back to the device language.
      });
    return () => {
      active = false;
    };
  }, [restoreStored]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    AsyncStorage.setItem(LOCALE_KEY, next).catch(() => {
      // A failed preference write must not block language switching.
    });
  }, []);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocale must be used inside LocaleProvider');
  return context;
}
