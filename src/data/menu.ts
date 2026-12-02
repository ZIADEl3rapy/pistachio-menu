/**
 * The menu is plain data so it can be replaced by an API response later without
 * touching the UI. Image bases point at the optimized, self-hosted asset set.
 */

export interface Category {
  id: CategoryId;
  label: { en: string; ar: string };
  navLabel: { en: string; ar: string };
}

export const CATEGORIES: readonly Category[] = [
  {
    id: 'breakfast',
    label: { en: 'Breakfast & Sandwiches', ar: 'فطور وساندويتشات' },
    navLabel: { en: 'Breakfast', ar: 'إفطار' },
  },
  {
    id: 'kitchen',
    label: { en: 'Pasta & Salads', ar: 'باستا وسلطات' },
    navLabel: { en: 'Pasta & Salads', ar: 'باستا وسلطات' },
  },
  {
    id: 'desserts',
    label: { en: 'Signature Desserts', ar: 'حلويات مميزة' },
    navLabel: { en: 'Desserts', ar: 'حلويات' },
  },
  {
    id: 'cakes',
    label: { en: 'Cakes', ar: 'كعكات' },
    navLabel: { en: 'Cakes', ar: 'كعكات' },
  },
  {
    id: 'cold-drinks',
    label: { en: 'Cold Drinks', ar: 'مشروبات باردة' },
    navLabel: { en: 'Cold Drinks', ar: 'مشروبات باردة' },
  },
  {
    id: 'hot-drinks',
    label: { en: 'Hot Drinks', ar: 'مشروبات ساخنة' },
    navLabel: { en: 'Hot Drinks', ar: 'مشروبات ساخنة' },
  },
] as const;

export type CategoryId = string;
export type CategoryFilter = 'all' | CategoryId;

export type Badge = 'Bestseller' | 'New';
export type Diet = 'Vegetarian' | 'Vegan' | 'Gluten-free';

export interface Product {
  id: string;
  name: { en: string; ar: string };
  description: { en: string; ar: string };
  price: number;
  category: CategoryId;
  imageBase: string;
  imageAlt: { en: string; ar: string };
  badge?: Badge;
  diet?: Diet;
}

export type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'name-asc';

export type LocalizedString = { en: string; ar: string };

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: { en: string; ar: string } }> = [
  { value: 'recommended', label: { en: 'Recommended', ar: 'موصى به' } },
  { value: 'price-asc', label: { en: 'Price · low to high', ar: 'السعر من الأدنى إلى الأعلى' } },
  { value: 'price-desc', label: { en: 'Price · high to low', ar: 'السعر من الأعلى إلى الأدنى' } },
  { value: 'name-asc', label: { en: 'Name · A to Z', ar: 'الاسم أ-ي' } },
];

export const BADGE_LABEL: Record<'Bestseller' | 'New', LocalizedString> = {
  Bestseller: { en: 'Bestseller', ar: 'الأكثر مبيعاً' },
  New: { en: 'New', ar: 'جديد' },
};

export const DIET_LABEL: Record<'Vegetarian' | 'Vegan' | 'Gluten-free', LocalizedString> = {
  Vegetarian: { en: 'Vegetarian', ar: 'نباتي' },
  Vegan: { en: 'Vegan', ar: 'نباتي صرف' },
  'Gluten-free': { en: 'Gluten-free', ar: 'خالٍ من الغلوتين' },
};

export const PRODUCTS: readonly Product[] = [
  {
    id: 'turkish-sandwich',
    name: {
      en: '',
      ar: 'تركي ساندوتش',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/turkish-sandwich',
    imageAlt: {
      en: 'Photo of تركي ساندوتش',
      ar: 'صورة لـ تركي ساندوتش',
    },
  },
  {
    id: 'falafel-roll',
    name: {
      en: '',
      ar: 'رول الفلافل',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/falafel-roll',
    imageAlt: {
      en: 'Photo of رول الفلافل',
      ar: 'صورة لـ رول الفلافل',
    },
  },
  {
    id: 'halloumi-sandwich',
    name: {
      en: '',
      ar: 'ساندوتش حلومي',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/halloumi-sandwich',
    imageAlt: {
      en: 'Photo of ساندوتش حلومي',
      ar: 'صورة لـ ساندوتش حلومي',
    },
  },
  {
    id: 'chicken-slider',
    name: {
      en: '',
      ar: 'سلايدر تشيكن',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/chicken-slider',
    imageAlt: {
      en: 'Photo of سلايدر تشيكن',
      ar: 'صورة لـ سلايدر تشيكن',
    },
  },
  {
    id: 'halloumi-slider',
    name: {
      en: '',
      ar: 'سلايدر حلوم',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/halloumi-slider',
    imageAlt: {
      en: 'Photo of سلايدر حلوم',
      ar: 'صورة لـ سلايدر حلوم',
    },
  },
  {
    id: 'istanbul-breakfast',
    name: {
      en: '',
      ar: 'فطور اسطنبولي',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/istanbul-breakfast',
    imageAlt: {
      en: 'Photo of فطور اسطنبولي',
      ar: 'صورة لـ فطور اسطنبولي',
    },
  },
  {
    id: 'club-sandwich',
    name: {
      en: '',
      ar: 'كلوب ساندوتش',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'breakfast',
    imageBase: '/images/products/club-sandwich',
    imageAlt: {
      en: 'Photo of كلوب ساندوتش',
      ar: 'صورة لـ كلوب ساندوتش',
    },
  },
  {
    id: 'pesto-pasta',
    name: {
      en: '',
      ar: 'باستا بيستو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'kitchen',
    imageBase: '/images/products/pesto-pasta',
    imageAlt: {
      en: 'Photo of باستا بيستو',
      ar: 'صورة لـ باستا بيستو',
    },
  },
  {
    id: 'pink-pasta',
    name: {
      en: '',
      ar: 'بينك باستا',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'kitchen',
    imageBase: '/images/products/pink-pasta',
    imageAlt: {
      en: 'Photo of بينك باستا',
      ar: 'صورة لـ بينك باستا',
    },
  },
  {
    id: 'chicken-alfredo',
    name: {
      en: '',
      ar: 'تشيكن الفريدو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'kitchen',
    imageBase: '/images/products/chicken-alfredo',
    imageAlt: {
      en: 'Photo of تشيكن الفريدو',
      ar: 'صورة لـ تشيكن الفريدو',
    },
  },
  {
    id: 'fattah-salad',
    name: {
      en: '',
      ar: 'سلطة الفته',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'kitchen',
    imageBase: '/images/products/fattah-salad',
    imageAlt: {
      en: 'Photo of سلطة الفته',
      ar: 'صورة لـ سلطة الفته',
    },
  },
  {
    id: 'date-salad',
    name: {
      en: '',
      ar: 'سلطة تمر',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'kitchen',
    imageBase: '/images/products/date-salad',
    imageAlt: {
      en: 'Photo of سلطة تمر',
      ar: 'صورة لـ سلطة تمر',
    },
  },
  {
    id: 'brownie-cookies',
    name: {
      en: '',
      ar: 'براوني كوكيز',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/brownie-cookies',
    imageAlt: {
      en: 'Photo of براوني كوكيز',
      ar: 'صورة لـ براوني كوكيز',
    },
  },
  {
    id: 'churros',
    name: {
      en: '',
      ar: 'تشوروس',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/churros',
    imageAlt: {
      en: 'Photo of تشوروس',
      ar: 'صورة لـ تشوروس',
    },
  },
  {
    id: 'san-sebastian-chocolate-cheesecake',
    name: {
      en: '',
      ar: 'سان سيباستيان تشيز كيك بالشكولاتة',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/san-sebastian-chocolate-cheesecake',
    imageAlt: {
      en: 'Photo of سان سيباستيان تشيز كيك بالشكولاتة',
      ar: 'صورة لـ سان سيباستيان تشيز كيك بالشكولاتة',
    },
  },
  {
    id: 'san-sebastian-mixed-berry-cheesecake',
    name: {
      en: '',
      ar: 'سان سيباستيان تشيز كيك مكس بيري',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/san-sebastian-mixed-berry-cheesecake',
    imageAlt: {
      en: 'Photo of سان سيباستيان تشيز كيك مكس بيري',
      ar: 'صورة لـ سان سيباستيان تشيز كيك مكس بيري',
    },
  },
  {
    id: 'french-toast',
    name: {
      en: '',
      ar: 'فرنش توست',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/french-toast',
    imageAlt: {
      en: 'Photo of فرنش توست',
      ar: 'صورة لـ فرنش توست',
    },
  },
  {
    id: 'kunafa-brownies',
    name: {
      en: '',
      ar: 'كنافة براونيز',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/kunafa-brownies',
    imageAlt: {
      en: 'Photo of كنافة براونيز',
      ar: 'صورة لـ كنافة براونيز',
    },
  },
  {
    id: 'strawberry-box',
    name: {
      en: '',
      ar: 'بوكس الفراوله',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/strawberry-box',
    imageAlt: {
      en: 'Photo of بوكس الفراوله',
      ar: 'صورة لـ بوكس الفراوله',
    },
  },
  {
    id: 'gathering-sweets-platter',
    name: {
      en: '',
      ar: 'حلو الجمعات',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/gathering-sweets-platter',
    imageAlt: {
      en: 'Photo of حلو الجمعات',
      ar: 'صورة لـ حلو الجمعات',
    },
  },
  {
    id: 'mini-crepe',
    name: {
      en: '',
      ar: 'ميني كريب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/mini-crepe',
    imageAlt: {
      en: 'Photo of ميني كريب',
      ar: 'صورة لـ ميني كريب',
    },
  },
  {
    id: 'fawla-box',
    name: {
      en: '',
      ar: 'بوكس فاوله',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/fawla-box',
    imageAlt: {
      en: 'Photo of بوكس فاوله',
      ar: 'صورة لـ بوكس فاوله',
    },
  },
  {
    id: 'mini-cookies',
    name: {
      en: '',
      ar: 'مني كوكيز',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/mini-cookies',
    imageAlt: {
      en: 'Photo of مني كوكيز',
      ar: 'صورة لـ مني كوكيز',
    },
  },
  {
    id: 'mini-pancakes',
    name: {
      en: '',
      ar: 'ميني بان كيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/mini-pancakes',
    imageAlt: {
      en: 'Photo of ميني بان كيك',
      ar: 'صورة لـ ميني بان كيك',
    },
  },
  {
    id: 'mini-waffles',
    name: {
      en: '',
      ar: 'ميني وافل',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/mini-waffles',
    imageAlt: {
      en: 'Photo of ميني وافل',
      ar: 'صورة لـ ميني وافل',
    },
  },
  {
    id: 'brownie-crepe',
    name: {
      en: '',
      ar: 'براونيز كريب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/brownie-crepe',
    imageAlt: {
      en: 'Photo of براونيز كريب',
      ar: 'صورة لـ براونيز كريب',
    },
  },
  {
    id: 'pistachio-kunafa-crepe',
    name: {
      en: '',
      ar: 'بيستاشيو كنافه كريب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/pistachio-kunafa-crepe',
    imageAlt: {
      en: 'Photo of بيستاشيو كنافه كريب',
      ar: 'صورة لـ بيستاشيو كنافه كريب',
    },
  },
  {
    id: 'triple-waffle',
    name: {
      en: '',
      ar: 'تريبل وافل',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/triple-waffle',
    imageAlt: {
      en: 'Photo of تريبل وافل',
      ar: 'صورة لـ تريبل وافل',
    },
  },
  {
    id: 'fettuccine-crepe',
    name: {
      en: '',
      ar: 'فيتوتشيني كريب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/fettuccine-crepe',
    imageAlt: {
      en: 'Photo of فيتوتشيني كريب',
      ar: 'صورة لـ فيتوتشيني كريب',
    },
  },
  {
    id: 'plain-crepe',
    name: {
      en: '',
      ar: 'كريب ساده',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/plain-crepe',
    imageAlt: {
      en: 'Photo of كريب ساده',
      ar: 'صورة لـ كريب ساده',
    },
  },
  {
    id: 'kinder-crepe',
    name: {
      en: '',
      ar: 'كندر كريب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/kinder-crepe',
    imageAlt: {
      en: 'Photo of كندر كريب',
      ar: 'صورة لـ كندر كريب',
    },
  },
  {
    id: 'nutella-crepe',
    name: {
      en: '',
      ar: 'نوتيلا كريب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/nutella-crepe',
    imageAlt: {
      en: 'Photo of نوتيلا كريب',
      ar: 'صورة لـ نوتيلا كريب',
    },
  },
  {
    id: 'fruit-waffle',
    name: {
      en: '',
      ar: 'وافل بالفواكه',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/fruit-waffle',
    imageAlt: {
      en: 'Photo of وافل بالفواكه',
      ar: 'صورة لـ وافل بالفواكه',
    },
  },
  {
    id: 'waffle-stick',
    name: {
      en: '',
      ar: 'وافل ستيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'desserts',
    imageBase: '/images/products/waffle-stick',
    imageAlt: {
      en: 'Photo of وافل ستيك',
      ar: 'صورة لـ وافل ستيك',
    },
  },
  {
    id: 'pecan-cheesecake',
    name: {
      en: '',
      ar: 'بيكان تشيز كيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/pecan-cheesecake',
    imageAlt: {
      en: 'Photo of بيكان تشيز كيك',
      ar: 'صورة لـ بيكان تشيز كيك',
    },
  },
  {
    id: 'tiramisu',
    name: {
      en: '',
      ar: 'تيراميسو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/tiramisu',
    imageAlt: {
      en: 'Photo of تيراميسو',
      ar: 'صورة لـ تيراميسو',
    },
  },
  {
    id: 'saffron-milk-cake',
    name: {
      en: '',
      ar: 'زعفران ميلك كيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/saffron-milk-cake',
    imageAlt: {
      en: 'Photo of زعفران ميلك كيك',
      ar: 'صورة لـ زعفران ميلك كيك',
    },
  },
  {
    id: 'kunafa-volcano',
    name: {
      en: '',
      ar: 'كنافه فولكانو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/kunafa-volcano',
    imageAlt: {
      en: 'Photo of كنافه فولكانو',
      ar: 'صورة لـ كنافه فولكانو',
    },
  },
  {
    id: 'date-cake',
    name: {
      en: '',
      ar: 'كيكة التمر',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/date-cake',
    imageAlt: {
      en: 'Photo of كيكة التمر',
      ar: 'صورة لـ كيكة التمر',
    },
  },
  {
    id: 'honey-cake',
    name: {
      en: '',
      ar: 'كيكة العسل',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/honey-cake',
    imageAlt: {
      en: 'Photo of كيكة العسل',
      ar: 'صورة لـ كيكة العسل',
    },
  },
  {
    id: 'london-cake',
    name: {
      en: '',
      ar: 'كيكة لندن',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/london-cake',
    imageAlt: {
      en: 'Photo of كيكة لندن',
      ar: 'صورة لـ كيكة لندن',
    },
  },
  {
    id: 'matilda-cake',
    name: {
      en: '',
      ar: 'ماتيلدا كيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/matilda-cake',
    imageAlt: {
      en: 'Photo of ماتيلدا كيك',
      ar: 'صورة لـ ماتيلدا كيك',
    },
  },
  {
    id: 'malteser-volcano',
    name: {
      en: '',
      ar: 'مالتيزر فولكانو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/malteser-volcano',
    imageAlt: {
      en: 'Photo of مالتيزر فولكانو',
      ar: 'صورة لـ مالتيزر فولكانو',
    },
  },
  {
    id: 'mango-volcano',
    name: {
      en: '',
      ar: 'مانجو فولكانو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/mango-volcano',
    imageAlt: {
      en: 'Photo of مانجو فولكانو',
      ar: 'صورة لـ مانجو فولكانو',
    },
  },
  {
    id: 'mixed-berry-cheesecake',
    name: {
      en: '',
      ar: 'مكس بيري تشيزكيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/mixed-berry-cheesecake',
    imageAlt: {
      en: 'Photo of مكس بيري تشيزكيك',
      ar: 'صورة لـ مكس بيري تشيزكيك',
    },
  },
  {
    id: 'molten-cake',
    name: {
      en: '',
      ar: 'مولتن',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/molten-cake',
    imageAlt: {
      en: 'Photo of مولتن',
      ar: 'صورة لـ مولتن',
    },
  },
  {
    id: 'mini-signature-cake',
    name: {
      en: '',
      ar: 'ميني سيغنتشر كيك',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cakes',
    imageBase: '/images/products/mini-signature-cake',
    imageAlt: {
      en: 'Photo of ميني سيغنتشر كيك',
      ar: 'صورة لـ ميني سيغنتشر كيك',
    },
  },
  {
    id: 'iced-americano',
    name: {
      en: '',
      ar: 'ايس امريكانو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/iced-americano',
    imageAlt: {
      en: 'Photo of ايس امريكانو',
      ar: 'صورة لـ ايس امريكانو',
    },
  },
  {
    id: 'iced-spanish-latte',
    name: {
      en: '',
      ar: 'ايس سبانيش لاتيه',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/iced-spanish-latte',
    imageAlt: {
      en: 'Photo of ايس سبانيش لاتيه',
      ar: 'صورة لـ ايس سبانيش لاتيه',
    },
  },
  {
    id: 'iced-caramel-latte',
    name: {
      en: '',
      ar: 'ايس كراميل لاتيه',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/iced-caramel-latte',
    imageAlt: {
      en: 'Photo of ايس كراميل لاتيه',
      ar: 'صورة لـ ايس كراميل لاتيه',
    },
  },
  {
    id: 'pepsi',
    name: {
      en: '',
      ar: 'بيبسي',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/pepsi',
    imageAlt: {
      en: 'Photo of بيبسي',
      ar: 'صورة لـ بيبسي',
    },
  },
  {
    id: 'diet-pepsi',
    name: {
      en: '',
      ar: 'دايت بيبسي',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/diet-pepsi',
    imageAlt: {
      en: 'Photo of دايت بيبسي',
      ar: 'صورة لـ دايت بيبسي',
    },
  },
  {
    id: 'seven-up',
    name: {
      en: '',
      ar: 'سفن اب',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/seven-up',
    imageAlt: {
      en: 'Photo of سفن اب',
      ar: 'صورة لـ سفن اب',
    },
  },
  {
    id: 'orange-juice',
    name: {
      en: '',
      ar: 'عصير برتقال',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/orange-juice',
    imageAlt: {
      en: 'Photo of عصير برتقال',
      ar: 'صورة لـ عصير برتقال',
    },
  },
  {
    id: 'strawberry-juice',
    name: {
      en: '',
      ar: 'عصير فراولة',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/strawberry-juice',
    imageAlt: {
      en: 'Photo of عصير فراولة',
      ar: 'صورة لـ عصير فراولة',
    },
  },
  {
    id: 'v60',
    name: {
      en: '',
      ar: 'في 60',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/v60',
    imageAlt: {
      en: 'Photo of في 60',
      ar: 'صورة لـ في 60',
    },
  },
  {
    id: 'lemon-mint',
    name: {
      en: '',
      ar: 'ليمون نعناع',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/lemon-mint',
    imageAlt: {
      en: 'Photo of ليمون نعناع',
      ar: 'صورة لـ ليمون نعناع',
    },
  },
  {
    id: 'lemonade',
    name: {
      en: '',
      ar: 'ليمونادا',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/lemonade',
    imageAlt: {
      en: 'Photo of ليمونادا',
      ar: 'صورة لـ ليمونادا',
    },
  },
  {
    id: 'iced-matcha',
    name: {
      en: '',
      ar: 'ماتشا باردة',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/iced-matcha',
    imageAlt: {
      en: 'Photo of ماتشا باردة',
      ar: 'صورة لـ ماتشا باردة',
    },
  },
  {
    id: 'strawberry-mojito',
    name: {
      en: '',
      ar: 'موهيتو الفراولة',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/strawberry-mojito',
    imageAlt: {
      en: 'Photo of موهيتو الفراولة',
      ar: 'صورة لـ موهيتو الفراولة',
    },
  },
  {
    id: 'blue-lagoon-mojito',
    name: {
      en: '',
      ar: 'موهيتو بلو لاجون',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/blue-lagoon-mojito',
    imageAlt: {
      en: 'Photo of موهيتو بلو لاجون',
      ar: 'صورة لـ موهيتو بلو لاجون',
    },
  },
  {
    id: 'mineral-water',
    name: {
      en: '',
      ar: 'مياه معدنية',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'cold-drinks',
    imageBase: '/images/products/mineral-water',
    imageAlt: {
      en: 'Photo of مياه معدنية',
      ar: 'صورة لـ مياه معدنية',
    },
  },
  {
    id: 'hot-spanish-latte',
    name: {
      en: '',
      ar: 'اسبانيش لاتيه ساخنة',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/hot-spanish-latte',
    imageAlt: {
      en: 'Photo of اسبانيش لاتيه ساخنة',
      ar: 'صورة لـ اسبانيش لاتيه ساخنة',
    },
  },
  {
    id: 'hot-chocolate',
    name: {
      en: '',
      ar: 'الشوكولاته الساخنة',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/hot-chocolate',
    imageAlt: {
      en: 'Photo of الشوكولاته الساخنة',
      ar: 'صورة لـ الشوكولاته الساخنة',
    },
  },
  {
    id: 'americano',
    name: {
      en: '',
      ar: 'أمريكانو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/americano',
    imageAlt: {
      en: 'Photo of أمريكانو',
      ar: 'صورة لـ أمريكانو',
    },
  },
  {
    id: 'arabic-coffee-dallah',
    name: {
      en: '',
      ar: 'دلة القهوة العربية',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/arabic-coffee-dallah',
    imageAlt: {
      en: 'Photo of دلة القهوة العربية',
      ar: 'صورة لـ دلة القهوة العربية',
    },
  },
  {
    id: 'mocha',
    name: {
      en: '',
      ar: 'شوكولاتة موكا',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/mocha',
    imageAlt: {
      en: 'Photo of شوكولاتة موكا',
      ar: 'صورة لـ شوكولاتة موكا',
    },
  },
  {
    id: 'turkish-coffee',
    name: {
      en: '',
      ar: 'قهوة تركية',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/turkish-coffee',
    imageAlt: {
      en: 'Photo of قهوة تركية',
      ar: 'صورة لـ قهوة تركية',
    },
  },
  {
    id: 'french-coffee',
    name: {
      en: '',
      ar: 'قهوة فرنسيه',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/french-coffee',
    imageAlt: {
      en: 'Photo of قهوة فرنسيه',
      ar: 'صورة لـ قهوة فرنسيه',
    },
  },
  {
    id: 'cappuccino',
    name: {
      en: '',
      ar: 'كابتشينو',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/cappuccino',
    imageAlt: {
      en: 'Photo of كابتشينو',
      ar: 'صورة لـ كابتشينو',
    },
  },
  {
    id: 'latte',
    name: {
      en: '',
      ar: 'لاتيه',
    },
    description: {
      en: '',
      ar: '',
    },
    price: 1,
    category: 'hot-drinks',
    imageBase: '/images/products/latte',
    imageAlt: {
      en: 'Photo of لاتيه',
      ar: 'صورة لـ لاتيه',
    },
  },
];

const CATEGORY_NAV_LABELS = new Map(
  CATEGORIES.map((category) => [category.id, category.navLabel]),
);

export function getCategoryNavLabel(id: CategoryId): string {
  const label = CATEGORY_NAV_LABELS.get(id);
  if (!label) return '';
  const lang = typeof document !== 'undefined' ? document.documentElement.lang : 'en';
  return lang === 'ar' ? label.ar : label.en;
}