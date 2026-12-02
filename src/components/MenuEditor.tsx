import { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { t } from '../lib/i18n';
import { EditIcon } from './Icons';
import { MenuEditorDialog } from './menu-editor/MenuEditorDialog';

export function MenuEditor() {
  const { isAdmin } = useAdmin();
  const [open, setOpen] = useState(false);

  if (!isAdmin) return null;

  return (
    <>
      <button
        type="button"
        className="menu-editor-fab"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={t('Add or delete menu items and categories', 'إضافة أو حذف عناصر وفئات القائمة')}
      >
        <EditIcon size={18} />
        <span>{t('Manage menu', 'إدارة القائمة')}</span>
      </button>

      {open && <MenuEditorDialog onClose={() => setOpen(false)} />}
    </>
  );
}
