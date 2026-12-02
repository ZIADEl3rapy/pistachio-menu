import { PistachioMark } from './Icons';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';

interface LogoProps {
  onNavigate?: () => void;
  compact?: boolean;
}

export function Logo({ onNavigate, compact = false }: LogoProps) {
  useLanguage();
  return (
    <a
      className={`brand${compact ? ' brand--compact' : ''}`}
      href="#top"
      aria-label={t('Pistachio Patisserie & Kitchen — back to top', 'Pistachio Patisserie & Kitchen — إلى الأعلى')}
      onClick={onNavigate}
    >
      <span className="brand__mark" aria-hidden="true">
        <PistachioMark size={compact ? 30 : 36} />
      </span>
      <span className="brand__type">
        <span className="brand__word">pistachio</span>
        <span className="brand__descriptor">patisserie &amp; kitchen</span>
      </span>
    </a>
  );
}
