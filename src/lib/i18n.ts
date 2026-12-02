/**
 * Language helper.
 *
 * Every component calls `t('English text', 'Arabic text')`. The active language
 * is read from `<html lang>` (kept in sync synchronously by LanguageProvider)
 * so the correct string is returned during the same render that follows a
 * language toggle.
 */
export function t(en: string, ar?: string): string {
  const lang = typeof document !== 'undefined' ? document.documentElement.lang : 'en';
  return lang === 'ar' && ar ? ar : en;
}
