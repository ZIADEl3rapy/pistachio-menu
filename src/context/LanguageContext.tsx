import { createContext, useContext, useEffect, useState } from 'react';

type Lang = 'en' | 'ar';

const STORAGE_KEY = 'pistachio-lang';

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  toggleLang: () => {},
});

function readStoredLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'ar' || saved === 'en' ? saved : 'en';
  } catch {
    return 'en';
  }
}

function applyLangToDocument(next: Lang) {
  try {
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  } catch {
    /* document is unavailable (for example during SSR) */
  }

  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage can be blocked; the in-memory language still switches */
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const initial = readStoredLang();
    // Apply before the first render so `t()` (which reads <html lang>) returns
    // the persisted language immediately, without waiting for an effect.
    applyLangToDocument(initial);
    return initial;
  });

  const toggleLang = () => {
    const next = lang === 'en' ? 'ar' : 'en';
    applyLangToDocument(next);
    setLangState(next);
  };

  useEffect(() => {
    applyLangToDocument(lang);
    try {
      document.title = lang === 'ar'
        ? 'بيستاشيو — معجنات ومطبخ'
        : 'Pistachio — Patisserie & Kitchen';
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute(
          'content',
          lang === 'ar'
            ? 'معجنات وكعكات وقهوة في السالمية. اطلب عبر الإنترنت للتوصيل أو الاستلام.'
            : 'Pastries, cakes and coffee in Salmiya. Order online for delivery or pickup.',
        );
    } catch {
      /* metadata is a progressive enhancement */
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
