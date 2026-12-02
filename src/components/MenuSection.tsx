import { memo } from 'react';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { useMenuEditor } from '../context/MenuEditorContext';
import type { MenuItemView } from '../context/MenuEditorContext';
import type { CategoryFilter, Product, SortOption } from '../data/menu';
import { CategoryCards } from './CategoryCards';
import { MenuGrid } from './MenuGrid';

interface MenuSectionProps {
  products: readonly Product[];
  previewItems?: readonly MenuItemView[];
  activeCategory: CategoryFilter;
  query: string;
  sort: SortOption;
  onCategoryChange: (category: CategoryFilter) => void;
  onSortChange: (sort: SortOption) => void;
  onAdd: (product: Product) => void;
  onResetFilters: () => void;
}

export const MenuSection = memo(function MenuSection({
  products,
  previewItems,
  activeCategory,
  query,
  sort,
  onCategoryChange,
  onSortChange,
  onAdd,
  onResetFilters,
}: MenuSectionProps) {
  const { lang } = useLanguage();
  const { categories } = useMenuEditor();
  const category = categories.find((item) => item.id === activeCategory);
  const hasActiveFilters = activeCategory !== 'all' || query.trim().length > 0 || sort !== 'recommended';
  const isPreview = products.length === 0;

  return (
    <section className="menu-section shell" id="menu" aria-labelledby="menu-title">
      <div className="menu-heading">
        <div>
          <p className="eyebrow">{t('Order online', 'اطلب عبر الإنترنت')}</p>
          <h2 className="section-title" id="menu-title">
            {t('Menu', 'القائمة')}
          </h2>
        </div>
        <p className="menu-heading__intro">
          {isPreview
            ? t(
              'The new menu photos are in place. English names, prices and online ordering will open once the price list is supplied.',
              'صور القائمة الجديدة جاهزة. ستُضاف الأسماء الإنجليزية والأسعار ويُفتح الطلب بعد تزويدنا بقائمة الأسعار.',
            )
            : t('Add to bag. Choose delivery or pickup at checkout.', 'أضف إلى السلة. اختر توصيلاً أو استلاماً عند الدفع.')}
        </p>
      </div>

      <CategoryCards activeCategory={activeCategory} onSelect={onCategoryChange} />

      <MenuGrid
        products={products}
        previewItems={previewItems}
        activeCategoryLabel={category ? (lang === 'ar' ? category.navLabel.ar : category.navLabel.en) : ''}
        hasActiveFilters={hasActiveFilters}
        sort={sort}
        onSortChange={onSortChange}
        onAdd={onAdd}
        onResetFilters={onResetFilters}
      />
    </section>
  );
});
