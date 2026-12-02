import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useMenuEditor } from '../../context/MenuEditorContext';
import type { MenuEditorError } from '../../context/MenuEditorContext';
import { t } from '../../lib/i18n';
import { PlusIcon } from '../Icons';
import { EMPTY_CATEGORY_FORM, errorCopy } from './model';
import type { CategoryFormState } from './model';

export function CategoryFormPanel() {
  const { lang } = useLanguage();
  const { addCategory } = useMenuEditor();
  const [form, setForm] = useState<CategoryFormState>(EMPTY_CATEGORY_FORM);
  const [error, setError] = useState<MenuEditorError | null>(null);
  const [notice, setNotice] = useState(false);

  const updateField = <K extends keyof CategoryFormState>(key: K, value: CategoryFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addCategory(form);
    if (!result.ok) {
      setError(result.error);
      setNotice(false);
      return;
    }

    setError(null);
    setNotice(true);
    setForm(EMPTY_CATEGORY_FORM);
  };

  return (
    <form className="menu-editor__form" onSubmit={handleSubmit}>
      <h3 className="menu-editor__section-title">{t('Add a category', 'إضافة فئة')}</h3>

      <div className="menu-editor__grid">
        <label className="menu-editor__field">
          <span>{t('English label *', 'التسمية بالإنجليزية *')}</span>
          <input
            className="menu-editor__input"
            value={form.labelEn}
            onChange={(event) => updateField('labelEn', event.target.value)}
            dir="ltr"
            required
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('Arabic label *', 'التسمية بالعربية *')}</span>
          <input
            className="menu-editor__input"
            value={form.labelAr}
            onChange={(event) => updateField('labelAr', event.target.value)}
            dir="rtl"
            required
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('English short name', 'الاسم المختصر بالإنجليزية')}</span>
          <input
            className="menu-editor__input"
            value={form.navEn}
            onChange={(event) => updateField('navEn', event.target.value)}
            placeholder={t('Uses the label if blank', 'يستخدم التسمية إذا كان فارغاً')}
            dir="ltr"
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('Arabic short name', 'الاسم المختصر بالعربية')}</span>
          <input
            className="menu-editor__input"
            value={form.navAr}
            onChange={(event) => updateField('navAr', event.target.value)}
            placeholder={t('Uses the label if blank', 'يستخدم التسمية إذا كان فارغاً')}
            dir="rtl"
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('English card blurb', 'وصف البطاقة بالإنجليزية')}</span>
          <input
            className="menu-editor__input"
            value={form.blurbEn}
            onChange={(event) => updateField('blurbEn', event.target.value)}
            dir="ltr"
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('Arabic card blurb', 'وصف البطاقة بالعربية')}</span>
          <input
            className="menu-editor__input"
            value={form.blurbAr}
            onChange={(event) => updateField('blurbAr', event.target.value)}
            dir="rtl"
          />
        </label>
      </div>

      {error && (
        <p className="menu-editor__error" role="alert">{errorCopy(error, lang)}</p>
      )}
      {notice && (
        <p className="menu-editor__success" role="status">
          {t('Category added.', 'تمت إضافة الفئة.')}
        </p>
      )}

      <button type="submit" className="button button--primary button--full">
        <PlusIcon size={16} />
        {t('Add category', 'إضافة فئة')}
      </button>
    </form>
  );
}
