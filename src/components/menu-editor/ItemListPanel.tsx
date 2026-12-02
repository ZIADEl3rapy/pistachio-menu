import { useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useMenuEditor } from '../../context/MenuEditorContext';
import { formatPrice } from '../../lib/format';
import { t } from '../../lib/i18n';
import { SearchIcon } from '../Icons';
import { ItemThumbnail } from './ItemThumbnail';
import { RowDeleteControl } from './RowDeleteControl';
import { categoryNavLabel, indexCategories, itemDisplayName } from './view';

export function ItemListPanel() {
  const { lang } = useLanguage();
  const { items, categories, deleteItem } = useMenuEditor();
  const [filter, setFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const categoryById = useMemo(() => indexCategories(categories), [categories]);

  const filteredItems = useMemo(() => {
    const normalized = filter.trim().toLocaleLowerCase();
    if (!normalized) return items;
    return items.filter((item) => {
      const category = categoryById.get(item.category);
      const haystack = [
        item.name.en,
        item.name.ar,
        item.description.en,
        item.description.ar,
        categoryNavLabel(category, lang),
      ].join(' ').toLocaleLowerCase();
      return haystack.includes(normalized);
    });
  }, [items, categoryById, filter, lang]);

  return (
    <section className="menu-editor__list-section" aria-labelledby="menu-editor-items-list-title">
      <div className="menu-editor__list-head">
        <h3 className="menu-editor__section-title" id="menu-editor-items-list-title">
          {t('Menu items', 'عناصر القائمة')}
          <span>{items.length}</span>
        </h3>
      </div>

      <label className="menu-editor__search">
        <SearchIcon size={16} />
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder={t('Filter items', 'تصفية العناصر')}
          type="search"
        />
      </label>

      <ul className="menu-editor__list">
        {filteredItems.map((item) => {
          const category = categoryById.get(item.category);
          const displayName = itemDisplayName(item, lang);

          return (
            <li className="menu-editor__row" key={item.id}>
              <ItemThumbnail item={item} label={displayName} />

              <span className="menu-editor__row-copy">
                <span className="menu-editor__row-name">{displayName}</span>
                <span className="menu-editor__row-meta">
                  {categoryNavLabel(category, lang) || t('Uncategorised', 'بدون فئة')}
                  {' · '}
                  {item.price == null
                    ? t('No price', 'بدون سعر')
                    : formatPrice(item.price)}
                  {item.isCustom && ` · ${t('Custom', 'مخصص')}`}
                </span>
              </span>

              <RowDeleteControl
                pending={pendingDelete === item.id}
                onRequest={() => setPendingDelete(item.id)}
                onCancel={() => setPendingDelete(null)}
                onConfirm={() => {
                  deleteItem(item.id);
                  setPendingDelete(null);
                }}
                requestLabel={t(`Delete ${displayName}`, `حذف ${displayName}`)}
                requestTitle={t('Delete item', 'حذف العنصر')}
              />
            </li>
          );
        })}
      </ul>

      {filteredItems.length === 0 && (
        <p className="menu-editor__empty">
          {t('No items match this filter.', 'لا توجد عناصر مطابقة لهذا البحث.')}
        </p>
      )}
    </section>
  );
}
