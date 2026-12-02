import type { MenuEditorError } from '../../context/MenuEditorContext';
import type { Badge, CategoryId, Diet } from '../../data/menu';

export type EditorTab = 'items' | 'categories' | 'prices';
export type ImageError = 'type' | 'size' | 'read' | null;

export interface ItemFormState {
  nameAr: string;
  nameEn: string;
  price: string;
  category: CategoryId;
  descriptionAr: string;
  descriptionEn: string;
  imageSrc: string;
  badge: Badge | '';
  diet: Diet | '';
}

export interface CategoryFormState {
  labelEn: string;
  labelAr: string;
  navEn: string;
  navAr: string;
  blurbEn: string;
  blurbAr: string;
}

export const EMPTY_ITEM_FORM: ItemFormState = {
  nameAr: '',
  nameEn: '',
  price: '',
  category: '',
  descriptionAr: '',
  descriptionEn: '',
  imageSrc: '',
  badge: '',
  diet: '',
};

export const EMPTY_CATEGORY_FORM: CategoryFormState = {
  labelEn: '',
  labelAr: '',
  navEn: '',
  navAr: '',
  blurbEn: '',
  blurbAr: '',
};

export const MAX_IMAGE_WIDTH = 800;
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const ERROR_COPY: Record<MenuEditorError, { en: string; ar: string }> = {
  'name-ar-required': {
    en: 'Add the Arabic item name.',
    ar: 'أضف اسم العنصر بالعربية.',
  },
  'price-invalid': {
    en: 'Enter a price in KD with up to 3 decimals, or leave it blank.',
    ar: 'أدخل السعر بالدينار بحد أقصى 3 أرقام عشرية، أو اتركه فارغاً.',
  },
  'category-required': {
    en: 'Choose a category first.',
    ar: 'اختر فئة أولاً.',
  },
  'label-en-required': {
    en: 'Add the English category name.',
    ar: 'أضف اسم الفئة بالإنجليزية.',
  },
  'label-ar-required': {
    en: 'Add the Arabic category name.',
    ar: 'أضف اسم الفئة بالعربية.',
  },
};

export function errorCopy(error: MenuEditorError, lang: 'en' | 'ar'): string {
  return ERROR_COPY[error][lang];
}
