import { memo } from 'react';
import type { CSSProperties } from 'react';
import { BADGE_LABEL, DIET_LABEL } from '../data/menu';
import type { MenuItemView } from '../context/MenuEditorContext';
import { useMenuEditor } from '../context/MenuEditorContext';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { PistachioMark } from './Icons';
import { ResponsivePicture } from './ResponsivePicture';

interface MenuPreviewCardProps {
  item: MenuItemView;
  index: number;
}

/**
 * Card for the supplied menu photography and locally added items. It has no
 * add-to-cart action: prices and checkout are supplied separately.
 */
export const MenuPreviewCard = memo(function MenuPreviewCard({ item, index }: MenuPreviewCardProps) {
  const { lang } = useLanguage();
  const { categories } = useMenuEditor();
  const category = categories.find((entry) => entry.id === item.category);
  const categoryLabel = category
    ? (lang === 'ar' ? category.navLabel.ar : category.navLabel.en)
    : '';

  const name = (lang === 'ar' ? item.name.ar : item.name.en) || item.name.ar;
  const description = (lang === 'ar' ? item.description.ar : item.description.en)
    || item.description.ar;
  const fallbackDescription = item.price == null && !item.isCustom
    ? t('Ordering opens once prices are published.', 'يفتح الطلب بعد نشر الأسعار.')
    : '';
  const priceLabel = item.price != null
    ? formatPrice(item.price)
    : t('Price not set', 'السعر غير محدد');

  const animationStyle = {
    '--card-delay': `${Math.min(index * 35, 280)}ms`,
  } as CSSProperties;

  return (
    <article className="product-card product-card--preview" style={animationStyle}>
      <div className="product-card__media">
        {item.imageSrc ? (
          <img
            className="product-card__picture"
            src={item.imageSrc}
            alt={lang === 'ar' ? item.imageAlt.ar : item.imageAlt.en}
            width={800}
            height={534}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : item.imageBase ? (
          <ResponsivePicture
            base={item.imageBase}
            alt={lang === 'ar' ? item.imageAlt.ar : item.imageAlt.en}
            widths={[240, 480, 800]}
            sizes="(max-width: 640px) calc(100vw - 2.5rem), (max-width: 980px) 42vw, 390px"
            width={800}
            height={534}
            className="product-card__picture"
          />
        ) : (
          <span className="product-card__placeholder" aria-hidden="true">
            <PistachioMark size={76} />
          </span>
        )}

        {item.badge ? (
          <span className={`badge badge--${item.badge.toLowerCase()}`}>
            {BADGE_LABEL[item.badge][lang]}
          </span>
        ) : item.price == null ? (
          <span className="badge badge--new">{t('Preview', 'معاينة')}</span>
        ) : null}
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{categoryLabel}</span>
          {item.diet && (
            <>
              <span className="product-card__dot" aria-hidden="true">·</span>
              <span>{DIET_LABEL[item.diet][lang]}</span>
            </>
          )}
          {item.isCustom && (
            <>
              <span className="product-card__dot" aria-hidden="true">·</span>
              <span>{t('Custom', 'مخصص')}</span>
            </>
          )}
        </div>

        <h3 className="product-card__title" dir={lang === 'ar' || !item.name.en ? 'rtl' : undefined}>
          {name}
        </h3>
        <p className="product-card__description">
          {description || fallbackDescription}
        </p>

        <div className="product-card__footer">
          <span className="product-card__price">{priceLabel}</span>
        </div>
      </div>
    </article>
  );
});
