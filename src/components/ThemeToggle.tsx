import type { Theme } from '../hooks/useTheme';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { MoonIcon, SunIcon } from './Icons';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
  /** Shared header button sizing/colour utilities. */
  className?: string;
}

/**
 * Compact Moon/Sun switch for the header. Both icons stay mounted in a fixed
 * 18px box and cross-fade in place, so toggling never nudges the toolbar.
 */
export function ThemeToggle({ theme, onToggle, className = '' }: ThemeToggleProps) {
  useLanguage();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={t('Dark mode', 'الوضع الداكن')}
      title={isDark ? t('Switch to light mode', 'التبديل إلى الوضع الفاتح') : t('Switch to dark mode', 'التبديل إلى الوضع الداكن')}
      onClick={onToggle}
      className={className}
    >
      <span aria-hidden="true" className="relative block h-[18px] w-[18px]">
        <MoonIcon
          size={18}
          className={`absolute inset-0 transition-[opacity,transform] duration-200 ease-in-out ${
            isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
          }`}
        />
        <SunIcon
          size={18}
          className={`absolute inset-0 transition-[opacity,transform] duration-200 ease-in-out ${
            isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
          }`}
        />
      </span>
    </button>
  );
}
