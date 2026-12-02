import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMenuEditor } from '../../context/MenuEditorContext';
import { useDialog } from '../../hooks/useDialog';
import { t } from '../../lib/i18n';
import { CloseIcon } from '../Icons';
import { CategoryFormPanel } from './CategoryFormPanel';
import { CategoryListPanel } from './CategoryListPanel';
import { ItemFormPanel } from './ItemFormPanel';
import { ItemListPanel } from './ItemListPanel';
import { PricePanel } from './PricePanel';
import type { EditorTab } from './model';

const TAB_ORDER: readonly EditorTab[] = ['items', 'categories', 'prices'];

export function MenuEditorDialog({ onClose }: { onClose: () => void }) {
  const { items, categories, reset, storageError } = useMenuEditor();
  const dialogRef = useDialog<HTMLDivElement>({ open: true, onClose });

  const [tab, setTab] = useState<EditorTab>('items');
  const [visited, setVisited] = useState<ReadonlySet<EditorTab>>(() => new Set<EditorTab>(['items']));
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);

  const selectTab = (next: EditorTab) => {
    setTab(next);
    setVisited((current) => (current.has(next) ? current : new Set(current).add(next)));
  };

  const counts = useMemo<Record<EditorTab, number>>(() => ({
    items: items.length,
    categories: categories.length,
    prices: items.filter((item) => !item.isCustom).length,
  }), [items, categories]);

  const labels: Record<EditorTab, string> = {
    items: t('Items', 'العناصر'),
    categories: t('Categories', 'الفئات'),
    prices: t('Prices', 'الأسعار'),
  };

  const confirmReset = () => {
    reset();
    setResetConfirm(false);
    setResetVersion((version) => version + 1);
  };

  return createPortal(
    <div
      className="overlay overlay--drawer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="menu-editor"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-editor-title"
      >
        <header className="menu-editor__header">
          <div>
            <p className="eyebrow">{t('Local editor', 'محرر محلي')}</p>
            <h2 className="menu-editor__title" id="menu-editor-title">
              {t('Manage menu', 'إدارة القائمة')}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t('Close menu editor', 'إغلاق محرر القائمة')}
            data-autofocus
          >
            <CloseIcon size={20} />
          </button>
        </header>

        <div className="menu-editor__tabs" role="tablist" aria-label={t('Editor sections', 'أقسام المحرر')}>
          {TAB_ORDER.map((entry) => (
            <button
              key={entry}
              type="button"
              role="tab"
              id={`menu-editor-tab-${entry}`}
              aria-selected={tab === entry}
              aria-controls={`menu-editor-panel-${entry}`}
              className="menu-editor__tab"
              onClick={() => selectTab(entry)}
            >
              {labels[entry]}
              <span>{counts[entry]}</span>
            </button>
          ))}
        </div>

        <div className="menu-editor__body">
          <p className="menu-editor__note">
            {t(
              'Changes save in this browser only. Visitors, other devices and the published site keep the original menu.',
              'تُحفظ التغييرات في هذا المتصفح فقط. الزوار والأجهزة الأخرى والموقع المنشور يحتفظون بالقائمة الأصلية.',
            )}
          </p>

          {storageError && (
            <p className="menu-editor__alert" role="alert">
              {t(
                'Changes could not be saved. Browser storage may be full or blocked. Removing an uploaded photo may free space.',
                'تعذر حفظ التغييرات. قد تكون مساحة المتصفح ممتلئة أو محظورة. حذف صورة مرفوعة قد يحرر مساحة.',
              )}
            </p>
          )}

          <div
            role="tabpanel"
            id="menu-editor-panel-items"
            aria-labelledby="menu-editor-tab-items"
            hidden={tab !== 'items'}
            key={`items-${resetVersion}`}
          >
            {visited.has('items') && (
              <>
                <ItemFormPanel />
                <ItemListPanel />
              </>
            )}
          </div>
          <div
            role="tabpanel"
            id="menu-editor-panel-categories"
            aria-labelledby="menu-editor-tab-categories"
            hidden={tab !== 'categories'}
            key={`categories-${resetVersion}`}
          >
            {visited.has('categories') && (
              <>
                <CategoryFormPanel />
                <CategoryListPanel />
              </>
            )}
          </div>
          <div
            role="tabpanel"
            id="menu-editor-panel-prices"
            aria-labelledby="menu-editor-tab-prices"
            hidden={tab !== 'prices'}
            key={`prices-${resetVersion}`}
          >
            {visited.has('prices') && <PricePanel />}
          </div>
        </div>

        <footer className="menu-editor__footer">
          {resetConfirm ? (
            <div className="menu-editor__reset-confirm" role="alert">
              <p>
                {t(
                  'Reset all local changes and restore the original menu?',
                  'إعادة تعيين كل التغييرات المحلية واستعادة القائمة الأصلية؟',
                )}
              </p>
              <div>
                <button type="button" className="button button--secondary" onClick={confirmReset}>
                  {t('Reset', 'إعادة تعيين')}
                </button>
                <button type="button" className="text-link" onClick={() => setResetConfirm(false)}>
                  {t('Cancel', 'إلغاء')}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="menu-editor__reset-link"
              onClick={() => setResetConfirm(true)}
            >
              {t('Reset local changes', 'إعادة تعيين التغييرات المحلية')}
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
