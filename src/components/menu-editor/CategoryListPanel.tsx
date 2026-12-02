import { useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useMenuEditor } from '../../context/MenuEditorContext';
import { t } from '../../lib/i18n';
import { RowDeleteControl } from './RowDeleteControl';
import { categoryAltLabel, categoryTitle } from './view';

export function CategoryListPanel() {
  const { lang } = useLanguage();
  const { items, categories, deleteCategory } = useMenuEditor();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const itemCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  return (
    <section className="menu-editor__list-section" aria-labelledby="menu-editor-categories-list-title">
      <h3 className="menu-editor__section-title" id="menu-editor-categories-list-title">
        {t('Categories', 'الفئات')}
        <span>{categories.length}</span>
      </h3>
      <p className="menu-editor__hint menu-editor__hint--list">
        {t(
          'Deleting a category also removes its items from this browser. Reset restores everything.',
          'حذف فئة يحذف عناصرها أيضاً من هذا المتصفح. تعيد إعادة التعيين كل شيء.',
        )}
      </p>

      <ul className="menu-editor__list">
        {categories.map((category) => (
          <li className="menu-editor__row" key={category.id}>
            <span className="menu-editor__row-copy">
              <span className="menu-editor__row-name">
                {categoryTitle(category, lang)}
              </span>
              <span className="menu-editor__row-meta">
                {categoryAltLabel(category, lang)}
                {' · '}
                {itemCounts.get(category.id) ?? 0} {t('items', 'عناصر')}
                {category.isCustom && ` · ${t('Custom', 'مخصص')}`}
              </span>
            </span>

            <RowDeleteControl
              pending={pendingDelete === category.id}
              onRequest={() => setPendingDelete(category.id)}
              onCancel={() => setPendingDelete(null)}
              onConfirm={() => {
                deleteCategory(category.id);
                setPendingDelete(null);
              }}
              requestLabel={t(`Delete ${category.label.en}`, `حذف ${category.label.ar}`)}
              requestTitle={t('Delete category', 'حذف الفئة')}
            />
          </li>
        ))}
      </ul>

      {categories.length === 0 && (
        <p className="menu-editor__empty">
          {t('No categories yet. Add one above.', 'لا توجد فئات بعد. أضف واحدة أعلاه.')}
        </p>
      )}
    </section>
  );
}
