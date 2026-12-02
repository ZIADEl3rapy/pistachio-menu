import { memo, useMemo } from 'react';
import type { CSSProperties } from 'react';
import { useMenuEditor } from '../context/MenuEditorContext';
import type { MenuItemView } from '../context/MenuEditorContext';
import type { CategoryFilter } from '../data/menu';
import { ArrowRightIcon, CheckIcon, PistachioMark } from './Icons';
import { ResponsivePicture } from './ResponsivePicture';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';

interface CategoryCardsProps {
  activeCategory: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
}

interface CategoryArt {
  imageBase: string;
  blurb: string;
  blurbAr?: string;
}

/**
 * One hero image per collection. The card title carries the meaning, so the
 * image is decorative and stays out of the accessibility tree.
 */
const CATEGORY_ART: Partial<Record<string, CategoryArt>> = {
  breakfast: {
    imageBase: '/images/products/istanbul-breakfast',
    blurb: 'Breakfast plates, sandwiches & sliders',
    blurbAr: 'أطباق فطور، ساندويتشات وسلايدرز',
  },
  kitchen: {
    imageBase: '/images/products/pink-pasta',
    blurb: 'Pasta, salads & fresh plates',
    blurbAr: 'باستا، سلطات وأطباق طازجة',
  },
  desserts: {
    imageBase: '/images/products/kunafa-brownies',
    blurb: 'Cheesecakes, crepes, waffles & mini treats',
    blurbAr: 'تشيز كيك، كريب، وافل وحلويات صغيرة',
  },
  cakes: {
    imageBase: '/images/products/matilda-cake',
    blurb: 'Layer cakes, cheesecakes & volcanoes',
    blurbAr: 'كعكات طبقات، تشيز كيك وبراكين',
  },
  'cold-drinks': {
    imageBase: '/images/products/iced-spanish-latte',
    blurb: 'Coffee, matcha, mojitos & juices',
    blurbAr: 'قهوة، ماتشا، موهيتو وعصائر',
  },
  'hot-drinks': {
    imageBase: '/images/products/hot-spanish-latte',
    blurb: 'Coffee, tea, hot chocolate & dallah',
    blurbAr: 'قهوة، شاي، شوكولاته ساخنة ودلة',
  },
};

export const CategoryCards = memo(function CategoryCards({
  activeCategory,
  onSelect,
}: CategoryCardsProps) {
  const { lang } = useLanguage();
  const { items, categories } = useMenuEditor();

  const { categoryCounts, firstItemByCategory } = useMemo(() => {
    const counts = new Map<string, number>();
    const firstItems = new Map<string, MenuItemView>();
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
      if (!firstItems.has(item.category)) firstItems.set(item.category, item);
    }
    return { categoryCounts: counts, firstItemByCategory: firstItems };
  }, [items]);

  return (
    <section className="category-showcase" aria-labelledby="category-showcase-label">
      <div className="category-showcase__head">
        <p className="eyebrow" id="category-showcase-label">
          {t('Browse by category', 'تصفح حسب الفئة')}
        </p>
        <p className="category-showcase__hint">{t('Choose a card to filter the menu.', 'اختر بطاقة لتصفية القائمة.')}</p>
      </div>

      <div className="category-cards">
        <button
          type="button"
          className="category-card category-card--all"
          aria-pressed={activeCategory === 'all'}
          aria-controls="menu-results"
          onClick={() => onSelect('all')}
          style={{ '--card-index': 0 } as CSSProperties}
        >
          <span className="category-card__ring" aria-hidden="true" />
          <PistachioMark className="category-card__mark" size={136} />
          <span className="category-card__count">{items.length} {t('items', 'عناصر')}</span>
          <span className="category-card__check" aria-hidden="true">
            <CheckIcon size={14} />
          </span>
          <span className="category-card__body">
            <span className="category-card__copy">
              <span className="category-card__kicker">{t('The whole counter', 'الكل')}</span>
              <span className="category-card__title">{t('Everything', 'كل شيء')}</span>
              <span className="category-card__blurb">{t('All bakes, drinks & pantry goods', 'كل المخبوزات والمشروبات والسلع')}</span>
            </span>
            <span className="category-card__arrow" aria-hidden="true">
              <ArrowRightIcon size={16} />
            </span>
          </span>
        </button>

        {categories.map((category, index) => {
          const art = CATEGORY_ART[category.id];
          const firstItem = art ? undefined : firstItemByCategory.get(category.id);
          const isActive = activeCategory === category.id;
          const blurb = art
            ? (lang === 'ar' ? (art.blurbAr ?? art.blurb) : art.blurb)
            : (lang === 'ar' ? category.blurb.ar : category.blurb.en);
          const title = lang === 'ar' ? category.navLabel.ar : category.navLabel.en;

          return (
            <button
              key={category.id}
              type="button"
              className="category-card"
              aria-pressed={isActive}
              aria-controls="menu-results"
              onClick={() => onSelect(category.id)}
              style={{ '--card-index': index + 1 } as CSSProperties}
            >
              <span className="category-card__media" aria-hidden="true">
                {art ? (
                  <ResponsivePicture
                    base={art.imageBase}
                    alt=""
                    widths={[240, 480, 800]}
                    sizes="(max-width: 1000px) 45vw, 400px"
                    width={800}
                    height={534}
                    className="category-card__picture"
                  />
                ) : firstItem?.imageSrc ? (
                  <img
                    className="category-card__picture"
                    src={firstItem.imageSrc}
                    alt=""
                    width={800}
                    height={534}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : firstItem?.imageBase ? (
                  <ResponsivePicture
                    base={firstItem.imageBase}
                    alt=""
                    widths={[240, 480, 800]}
                    sizes="(max-width: 1000px) 45vw, 400px"
                    width={800}
                    height={534}
                    className="category-card__picture"
                  />
                ) : (
                  <span className="category-card__placeholder">
                    <PistachioMark size={72} />
                  </span>
                )}
              </span>
              <span className="category-card__veil" aria-hidden="true" />
              <span className="category-card__count">
                {categoryCounts.get(category.id) ?? 0} {t('items', 'عناصر')}
              </span>
              <span className="category-card__check" aria-hidden="true">
                <CheckIcon size={14} />
              </span>
              <span className="category-card__body">
                <span className="category-card__copy">
                  <span className="category-card__title">{title}</span>
                  {blurb && <span className="category-card__blurb">{blurb}</span>}
                </span>
                <span className="category-card__arrow" aria-hidden="true">
                  <ArrowRightIcon size={16} />
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
});
