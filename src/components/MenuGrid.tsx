import { memo, useId } from 'react';
import { SORT_OPTIONS } from '../data/menu';
import type { Product, SortOption } from '../data/menu';
import type { MenuItemView } from '../context/MenuEditorContext';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { pluralize } from '../lib/format';
import { ChevronDownIcon, SearchIcon } from './Icons';
import { MenuPreviewCard } from './MenuPreviewCard';
import { ProductCard } from './ProductCard';

interface MenuGridProps {
  products: readonly Product[];
  previewItems?: readonly MenuItemView[];
  activeCategoryLabel: string;
  hasActiveFilters: boolean;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  onAdd: (product: Product) => void;
  onResetFilters: () => void;
}

export const MenuGrid = memo(function MenuGrid({
  products,
  previewItems = [],
  activeCategoryLabel,
  hasActiveFilters,
  sort,
  onSortChange,
  onAdd,
  onResetFilters,
}: MenuGridProps) {
  const { lang } = useLanguage();
  const sortId = useId();
  const isPreview = products.length === 0;
  const displayCount = products.length + previewItems.length;
  const hasResults = displayCount > 0;

  return (
    <div className="menu-results" id="menu-results">
      <div className="menu-results__bar">
        <p className="menu-results__count" role="status" aria-live="polite">
          <strong>{displayCount}</strong>
          {' '}
          {pluralize(displayCount, lang === 'ar' ? 'عنصر' : 'item', lang === 'ar' ? 'عناصر' : 'items')}
          {activeCategoryLabel ? ` · ${activeCategoryLabel}` : ''}
        </p>

        <div className="menu-results__tools">
          {hasActiveFilters && (
            <button type="button" className="text-link menu-results__reset" onClick={onResetFilters}>
              {t('Reset filters', 'إعادة تعيين الفلاتر')}
            </button>
          )}

          {!isPreview && (
            <div className="select-wrap menu-results__sort">
              <label className="sr-only" htmlFor={sortId}>
                {t('Sort menu', 'ترتيب القائمة')}
              </label>
              <select
                id={sortId}
                className="select"
                value={sort}
                onChange={(event) => onSortChange(event.target.value as SortOption)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label[lang]}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="select-wrap__icon" size={17} />
            </div>
          )}
        </div>
      </div>

      {hasResults ? (
        <div className="product-grid" key={`${activeCategoryLabel || 'all'}-${isPreview ? 'preview' : 'full'}`}>
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              onAdd={onAdd}
            />
          ))}
          {previewItems.map((item, index) => (
            <MenuPreviewCard
              key={item.id}
              item={item}
              index={products.length + index}
            />
          ))}
        </div>
      ) : (
        <div className="menu-empty">
          <span className="menu-empty__icon" aria-hidden="true">
            <SearchIcon size={28} />
          </span>
          <h3>{t('Nothing here yet.', 'لا يوجد شيء هنا بعد.')}</h3>
          <p>{t('Try a different search or browse everything.', 'جرب بحثاً مختلفاً أو تصفح كل شيء.')}</p>
          <button type="button" className="button button--secondary" onClick={onResetFilters}>
            {t('Show all items', 'عرض كل العناصر')}
          </button>
        </div>
      )}
    </div>
  );
});
