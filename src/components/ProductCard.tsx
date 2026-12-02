import { memo } from 'react';
import type { CSSProperties } from 'react';
import { BADGE_LABEL, DIET_LABEL, getCategoryNavLabel } from '../data/menu';
import type { Product } from '../data/menu';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { PlusIcon } from './Icons';
import { ResponsivePicture } from './ResponsivePicture';

interface ProductCardProps {
  product: Product;
  index: number;
  onAdd: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  index,
  onAdd,
}: ProductCardProps) {
  const { lang } = useLanguage();
  const animationStyle = {
    '--card-delay': `${Math.min(index * 35, 280)}ms`,
  } as CSSProperties;

  return (
    <article className="product-card" style={animationStyle}>
      <div className="product-card__media">
        <ResponsivePicture
          base={product.imageBase}
          alt={lang === 'ar' ? product.imageAlt.ar : product.imageAlt.en}
          widths={[240, 480, 800]}
          sizes="(max-width: 640px) calc(100vw - 2.5rem), (max-width: 980px) 42vw, 390px"
          width={800}
          height={534}
          className="product-card__picture"
        />
        {product.badge && (
          <span className={`badge badge--${product.badge.toLowerCase()}`}>
            {BADGE_LABEL[product.badge][lang]}
          </span>
        )}
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{getCategoryNavLabel(product.category)}</span>
          {product.diet && (
            <>
              <span className="product-card__dot" aria-hidden="true">·</span>
              <span>{DIET_LABEL[product.diet][lang]}</span>
            </>
          )}
        </div>

        <h3 className="product-card__title">
          {(lang === 'ar' ? product.name.ar : product.name.en) || product.name.ar}
        </h3>
        <p className="product-card__description">
          {lang === 'ar'
            ? (product.description.ar || product.description.en)
            : (product.description.en || product.description.ar)}
        </p>

        <div className="product-card__footer">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className="add-button"
            onClick={() => onAdd(product)}
            aria-label={lang === 'ar' ? `أضف ${product.name.ar} إلى السلة، ${formatPrice(product.price)}` : `Add ${product.name.en || product.name.ar} to bag, ${formatPrice(product.price)}`}
          >
            {t('Add', 'إضافة')}
            <PlusIcon size={16} />
          </button>
        </div>
      </div>
    </article>
  );
});
