import { memo } from 'react';
import { useMenuEditor } from '../context/MenuEditorContext';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import {
  ArrowRightIcon,
  ClockIcon,
  LeafIcon,
  MapPinIcon,
} from './Icons';
import { ResponsivePicture } from './ResponsivePicture';

interface HeroProps {
  onExploreMenu: () => void;
}

export const Hero = memo(function Hero({ onExploreMenu }: HeroProps) {
  const { lang } = useLanguage();
  const { effectiveProductMap } = useMenuEditor();
  const featured = effectiveProductMap.get('pistachio-rose-cake');

  return (
    <section className="hero shell" aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="eyebrow hero__eyebrow">
          <LeafIcon size={15} />
          {t('Salmiya · Baked daily', 'السالمية · مخبوز يومياً')}
        </p>

        <h1 className="hero__title" id="hero-title">
          {t('Baked today.', 'مخبوز اليوم.')}
          <span className="hero__title-em">{t('Order in minutes.', 'اطلب في دقائق.')}</span>
        </h1>

        <p className="hero__lead">
          {t('Pastries, cakes and coffee — delivery or pickup.', 'معجنات وكعكات وقهوة — توصيل أو استلام.')}
        </p>

        <div className="hero__actions">
          <button type="button" className="button button--primary" onClick={onExploreMenu}>
            {t('Order now', 'اطلب الآن')}
            <ArrowRightIcon size={18} />
          </button>
        </div>

        <ul className="hero__details" aria-label={t('Opening hours and location', 'ساعات العمل والموقع')}>
          <li>
            <ClockIcon size={16} />
            {t('Daily, 7am–11pm', 'يومياً، 7 صباحاً – 11 مساءً')}
          </li>
          <li>
            <MapPinIcon size={16} />
            {t('Salmiya, Kuwait', 'السالمية، الكويت')}
          </li>
        </ul>
      </div>

      <div className="hero__visual">
        <div className="hero__halo" aria-hidden="true" />
        <div className="hero__image-frame">
          <ResponsivePicture
            base="/images/hero/hero-croissants"
            alt={t('A tray of freshly baked, golden croissants in a warm neighbourhood bakery.', 'صينية من الكرواسون الذهبي الطازج في مخبز حي دافئ.')}
            widths={[640, 960, 1280]}
            sizes="(max-width: 760px) calc(100vw - 2.5rem), (max-width: 1100px) 42vw, 560px"
            width={1280}
            height={1600}
            priority
            className="hero__image"
          />
          <span className="hero__image-caption">
            <span className="hero__caption-dot" aria-hidden="true" />
            {t('Out of the oven', 'من الفرن')}
          </span>
        </div>

        {featured && (
          <div className="hero__floating-card">
            <div className="hero__floating-media">
              <ResponsivePicture
                base={featured.imageBase}
                alt=""
                widths={[240, 480, 800]}
                sizes="84px"
                width={800}
                height={534}
              />
            </div>
            <div className="hero__floating-copy">
              <span className="hero__floating-label">{t('Bestseller', 'الأكثر مبيعاً')}</span>
              <strong>{lang === 'ar' ? featured.name.ar : featured.name.en}</strong>
              <span>{formatPrice(featured.price)}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});
