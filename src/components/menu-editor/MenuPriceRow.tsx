import { memo, useEffect, useState } from 'react';
import type {
  MenuCategoryView,
  MenuEditorError,
  MenuItemView,
} from '../../context/MenuEditorContext';
import { formatPrice } from '../../lib/format';
import { t } from '../../lib/i18n';
import { ItemThumbnail } from './ItemThumbnail';
import { errorCopy } from './model';
import { categoryNavLabel, itemDisplayName } from './view';

interface MenuPriceRowProps {
  item: MenuItemView;
  lang: 'en' | 'ar';
  category: MenuCategoryView | undefined;
  onSave: (id: string, priceText: string) => boolean;
  priceError: MenuEditorError | null;
}

export const MenuPriceRow = memo(function MenuPriceRow({
  item,
  lang,
  category,
  onSave,
  priceError,
}: MenuPriceRowProps) {
  const displayName = itemDisplayName(item, lang);
  const [draft, setDraft] = useState(() => (item.price == null ? '' : String(item.price)));
  const [savedFlash, setSavedFlash] = useState(false);

  // Keep the field in sync when the stored price changes (save or reset).
  useEffect(() => {
    setDraft(item.price == null ? '' : String(item.price));
  }, [item.price]);

  useEffect(() => {
    if (!savedFlash) return;
    const timer = window.setTimeout(() => setSavedFlash(false), 1400);
    return () => window.clearTimeout(timer);
  }, [savedFlash]);

  return (
    <li className="menu-editor__row menu-editor__price-row">
      <ItemThumbnail item={item} label={displayName} />

      <span className="menu-editor__row-copy">
        <span className="menu-editor__row-name">{displayName}</span>
        <span className="menu-editor__row-meta">
          {categoryNavLabel(category, lang) || t('Uncategorised', 'بدون فئة')}
          {' · '}
          {item.price == null ? '—' : formatPrice(item.price)}
        </span>
      </span>

      <div className="menu-editor__price-controls">
        <input
          className="menu-editor__input menu-editor__price-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          inputMode="decimal"
          placeholder={t('e.g. 2.750', 'مثال 2.750')}
          dir="ltr"
          aria-label={t('New price in KD', 'سعر جديد بالدينار')}
        />
        <button
          type="button"
          className="menu-editor__mini menu-editor__mini--primary"
          onClick={() => {
            if (onSave(item.id, draft)) setSavedFlash(true);
          }}
          aria-label={t('Save price', 'حفظ السعر')}
        >
          {t('Save', 'حفظ')}
        </button>
      </div>

      {priceError && (
        <p className="menu-editor__error menu-editor__error--inline" role="alert">
          {errorCopy(priceError, lang)}
        </p>
      )}
      {savedFlash && (
        <p className="menu-editor__success menu-editor__price-flash" role="status">
          {t('Price saved.', 'تم حفظ السعر.')}
        </p>
      )}
    </li>
  );
});
