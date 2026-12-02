import { useCallback, useMemo, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useMenuEditor } from '../../context/MenuEditorContext';
import type { MenuEditorError } from '../../context/MenuEditorContext';
import { t } from '../../lib/i18n';
import { MenuPriceRow } from './MenuPriceRow';
import { indexCategories } from './view';

export function PricePanel() {
  const { lang } = useLanguage();
  const { items, categories, setItemPrice, resetPrices } = useMenuEditor();
  const [priceErrors, setPriceErrors] = useState<Record<string, MenuEditorError | null>>({});
  const [resetConfirm, setResetConfirm] = useState(false);

  const preloadedItems = useMemo(
    () => items.filter((item) => !item.isCustom),
    [items],
  );
  const categoryById = useMemo(() => indexCategories(categories), [categories]);

  const handleSave = useCallback((id: string, priceText: string): boolean => {
    const result = setItemPrice(id, priceText);
    setPriceErrors((current) => ({
      ...current,
      [id]: result.ok ? null : result.error,
    }));
    return result.ok;
  }, [setItemPrice]);

  return (
    <section className="menu-editor__list-section" aria-labelledby="menu-editor-prices-list-title">
      <div className="menu-editor__list-head">
        <h3 className="menu-editor__section-title" id="menu-editor-prices-list-title">
          {t('Prices', 'الأسعار')}
          <span>{preloadedItems.length}</span>
        </h3>
      </div>

      <p className="menu-editor__hint menu-editor__hint--list">
        {t(
          'Type a new price in KD and press Save. Leave empty to restore the original imported price for that item.',
          'اكتب السعر الجديد بالدينار واضغط حفظ. اتركه فارغاً لاستعادة السعر الأصلي المستورد للعنصر.',
        )}
      </p>
      <p className="menu-editor__hint menu-editor__hint--list">
        {t(
          'Prices save in this browser only. Re-run scripts/import-menu.mjs with real prices before publishing to customers.',
          'تُحفظ الأسعار في هذا المتصفح فقط. أعد تشغيل scripts/import-menu.mjs بأسعار حقيقية قبل النشر للزبائن.',
        )}
      </p>

      <ul className="menu-editor__list">
        {preloadedItems.map((item) => (
          <MenuPriceRow
            key={item.id}
            item={item}
            lang={lang}
            category={categoryById.get(item.category)}
            onSave={handleSave}
            priceError={priceErrors[item.id] ?? null}
          />
        ))}
      </ul>

      {preloadedItems.length === 0 && (
        <p className="menu-editor__empty">
          {t('Every item has been moved to custom drafts. Restore defaults first.', 'كل العناصر أصبحت مخصصة. استعد النسخة الأصلية أولاً.')}
        </p>
      )}

      <div className="menu-editor__price-reset">
        {resetConfirm ? (
          <span className="menu-editor__confirm">
            <span className="menu-editor__reset-note">
              {t('Reset all prices to the imported values?', 'إعادة تعيين كل الأسعار إلى القيم المستوردة؟')}
            </span>
            <button
              type="button"
              className="menu-editor__mini menu-editor__mini--danger"
              onClick={() => {
                resetPrices();
                setResetConfirm(false);
                setPriceErrors({});
              }}
            >
              {t('Reset prices', 'إعادة تعيين الأسعار')}
            </button>
            <button
              type="button"
              className="menu-editor__mini"
              onClick={() => setResetConfirm(false)}
            >
              {t('Cancel', 'إلغاء')}
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="menu-editor__reset-link"
            onClick={() => setResetConfirm(true)}
          >
            {t('Reset all prices to imported values', 'إعادة تعيين كل الأسعار إلى القيم المستوردة')}
          </button>
        )}
      </div>
    </section>
  );
}
