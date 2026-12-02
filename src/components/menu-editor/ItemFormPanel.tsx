import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useMenuEditor } from '../../context/MenuEditorContext';
import type { MenuEditorError } from '../../context/MenuEditorContext';
import { BADGE_LABEL, DIET_LABEL } from '../../data/menu';
import type { Badge, Diet } from '../../data/menu';
import { t } from '../../lib/i18n';
import { PlusIcon } from '../Icons';
import { prepareImage } from './image';
import {
  EMPTY_ITEM_FORM,
  errorCopy,
  MAX_IMAGE_WIDTH,
} from './model';
import type { ImageError, ItemFormState } from './model';

export function ItemFormPanel() {
  const { lang } = useLanguage();
  const { addItem, categories } = useMenuEditor();

  const [form, setForm] = useState<ItemFormState>(() => ({
    ...EMPTY_ITEM_FORM,
    category: categories[0]?.id ?? '',
  }));
  const [error, setError] = useState<MenuEditorError | null>(null);
  const [notice, setNotice] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState<ImageError>(null);

  // If the selected category was deleted, fall back to the first one.
  useEffect(() => {
    if (form.category && categories.some((category) => category.id === form.category)) {
      return;
    }
    setForm((current) => ({
      ...current,
      category: categories[0]?.id ?? '',
    }));
  }, [categories, form.category]);

  const updateField = <K extends keyof ItemFormState>(key: K, value: ItemFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = addItem({
      nameAr: form.nameAr,
      nameEn: form.nameEn,
      price: form.price,
      category: form.category,
      descriptionAr: form.descriptionAr,
      descriptionEn: form.descriptionEn,
      imageSrc: form.imageSrc || undefined,
      badge: form.badge || undefined,
      diet: form.diet || undefined,
    });

    if (!result.ok) {
      setError(result.error);
      setNotice(false);
      return;
    }

    setError(null);
    setImageError(null);
    setNotice(true);
    setForm({
      ...EMPTY_ITEM_FORM,
      category: form.category,
    });
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImageError(null);
    setImageBusy(true);
    try {
      const imageSrc = await prepareImage(file);
      setForm((current) => ({ ...current, imageSrc }));
    } catch (uploadError) {
      const code = uploadError instanceof Error ? uploadError.message : 'read';
      setImageError(code === 'type' || code === 'size' ? code : 'read');
    } finally {
      setImageBusy(false);
    }
  };

  const imageErrorMessage = imageError === 'type'
    ? t('Choose an image file.', 'اختر ملف صورة.')
    : imageError === 'size'
      ? t('That image is too large. Choose one under 15 MB.', 'هذه الصورة كبيرة جداً. اختر صورة أقل من 15 ميجابايت.')
      : imageError === 'read'
        ? t('The image could not be read.', 'تعذرت قراءة الصورة.')
        : null;

  return (
    <form className="menu-editor__form" onSubmit={handleSubmit}>
      <h3 className="menu-editor__section-title">{t('Add an item', 'إضافة عنصر')}</h3>

      <div className="menu-editor__grid">
        <label className="menu-editor__field">
          <span>{t('Arabic name *', 'الاسم بالعربية *')}</span>
          <input
            className="menu-editor__input"
            value={form.nameAr}
            onChange={(event) => updateField('nameAr', event.target.value)}
            dir="rtl"
            required
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('English name', 'الاسم بالإنجليزية')}</span>
          <input
            className="menu-editor__input"
            value={form.nameEn}
            onChange={(event) => updateField('nameEn', event.target.value)}
            dir="ltr"
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('Price in KD (optional)', 'السعر بالدينار (اختياري)')}</span>
          <input
            className="menu-editor__input"
            value={form.price}
            onChange={(event) => updateField('price', event.target.value)}
            inputMode="decimal"
            placeholder={t('e.g. 2.750', 'مثال 2.750')}
            dir="ltr"
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('Category *', 'الفئة *')}</span>
          <select
            className="menu-editor__input"
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
            required
            disabled={categories.length === 0}
          >
            {categories.length === 0 && (
              <option value="">{t('Add a category first', 'أضف فئة أولاً')}</option>
            )}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {lang === 'ar' ? category.label.ar : category.label.en}
              </option>
            ))}
          </select>
        </label>

        <label className="menu-editor__field menu-editor__field--wide">
          <span>{t('Arabic description', 'الوصف بالعربية')}</span>
          <textarea
            className="menu-editor__input menu-editor__textarea"
            value={form.descriptionAr}
            onChange={(event) => updateField('descriptionAr', event.target.value)}
            rows={2}
            dir="rtl"
          />
        </label>

        <label className="menu-editor__field menu-editor__field--wide">
          <span>{t('English description', 'الوصف بالإنجليزية')}</span>
          <textarea
            className="menu-editor__input menu-editor__textarea"
            value={form.descriptionEn}
            onChange={(event) => updateField('descriptionEn', event.target.value)}
            rows={2}
            dir="ltr"
          />
        </label>

        <label className="menu-editor__field">
          <span>{t('Badge', 'الشارة')}</span>
          <select
            className="menu-editor__input"
            value={form.badge}
            onChange={(event) => updateField('badge', event.target.value as Badge | '')}
          >
            <option value="">{t('None', 'بدون')}</option>
            {(Object.keys(BADGE_LABEL) as Badge[]).map((badge) => (
              <option key={badge} value={badge}>{BADGE_LABEL[badge][lang]}</option>
            ))}
          </select>
        </label>

        <label className="menu-editor__field">
          <span>{t('Diet', 'النظام الغذائي')}</span>
          <select
            className="menu-editor__input"
            value={form.diet}
            onChange={(event) => updateField('diet', event.target.value as Diet | '')}
          >
            <option value="">{t('None', 'بدون')}</option>
            {(Object.keys(DIET_LABEL) as Diet[]).map((diet) => (
              <option key={diet} value={diet}>{DIET_LABEL[diet][lang]}</option>
            ))}
          </select>
        </label>

        <div className="menu-editor__field menu-editor__field--wide">
          <span>{t('Photo (optional)', 'الصورة (اختياري)')}</span>
          {form.imageSrc ? (
            <div className="menu-editor__image-preview">
              <img src={form.imageSrc} alt="" />
              <button
                type="button"
                className="menu-editor__mini"
                onClick={() => updateField('imageSrc', '')}
              >
                {t('Remove photo', 'إزالة الصورة')}
              </button>
            </div>
          ) : (
            <label className="menu-editor__upload">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={imageBusy}
              />
              <PlusIcon size={16} />
              <span>
                {imageBusy
                  ? t('Preparing photo…', 'جارٍ تجهيز الصورة…')
                  : t('Choose a photo', 'اختر صورة')}
              </span>
            </label>
          )}
          <p className="menu-editor__hint">
            {t(
              `Stored in this browser only and resized to ${MAX_IMAGE_WIDTH} px wide.`,
              `تُحفظ في هذا المتصفح فقط وتُصغَّر إلى عرض ${MAX_IMAGE_WIDTH} بكسل.`,
            )}
          </p>
          {imageErrorMessage && (
            <p className="menu-editor__error" role="alert">{imageErrorMessage}</p>
          )}
        </div>
      </div>

      {error && (
        <p className="menu-editor__error" role="alert">{errorCopy(error, lang)}</p>
      )}
      {notice && (
        <p className="menu-editor__success" role="status">
          {t('Item added.', 'تمت إضافة العنصر.')}
        </p>
      )}

      <button
        type="submit"
        className="button button--primary button--full"
        disabled={categories.length === 0}
      >
        <PlusIcon size={16} />
        {t('Add item', 'إضافة عنصر')}
      </button>
    </form>
  );
}
