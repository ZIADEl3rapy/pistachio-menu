const kuwaitDinar = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

/** Kuwait uses three decimal places; the currency mark follows the active language. */
export function formatPrice(value: number): string {
  const lang = typeof document !== 'undefined' ? document.documentElement.lang : 'en';
  return lang === 'ar'
    ? `${kuwaitDinar.format(value)} د.ك`
    : `KD ${kuwaitDinar.format(value)}`;
}

/** Avoid floating-point artefacts when multiplying prices by quantities. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}

export function formatTime(date: Date, lang = 'en'): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-KW' : 'en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
