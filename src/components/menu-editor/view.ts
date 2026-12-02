import type {
  MenuCategoryView,
  MenuItemView,
} from '../../context/MenuEditorContext';

export function itemDisplayName(item: MenuItemView, lang: 'en' | 'ar'): string {
  return (lang === 'ar' ? item.name.ar : item.name.en) || item.name.ar;
}

export function itemThumbnail(item: MenuItemView): string | null {
  if (item.imageSrc) return item.imageSrc;
  if (item.imageBase) return `${item.imageBase}-240.jpg`;
  return null;
}

/** Short navigation label used in selectors and list rows. */
export function categoryNavLabel(
  category: MenuCategoryView | undefined,
  lang: 'en' | 'ar',
): string {
  if (!category) return '';
  return lang === 'ar' ? category.navLabel.ar : category.navLabel.en;
}

export function categoryTitle(category: MenuCategoryView, lang: 'en' | 'ar'): string {
  return lang === 'ar' ? category.label.ar : category.label.en;
}

/** The language's counterpart label, shown as secondary text in category rows. */
export function categoryAltLabel(category: MenuCategoryView, lang: 'en' | 'ar'): string {
  return lang === 'ar' ? category.label.en : category.label.ar;
}

export function indexCategories(
  categories: readonly MenuCategoryView[],
): ReadonlyMap<string, MenuCategoryView> {
  return new Map(categories.map((category) => [category.id, category]));
}
