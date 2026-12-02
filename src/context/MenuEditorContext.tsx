import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { CATEGORIES, PRODUCTS } from '../data/menu';
import type { Badge, CategoryId, Diet, Product } from '../data/menu';

const STORAGE_KEY = 'pistachio-menu-editor-v1';

export type MenuEditorError =
  | 'name-ar-required'
  | 'price-invalid'
  | 'category-required'
  | 'label-en-required'
  | 'label-ar-required';

export type MenuEditorResult =
  | { ok: true }
  | { ok: false; error: MenuEditorError };

export interface MenuItemView {
  id: string;
  name: { en: string; ar: string };
  description: { en: string; ar: string };
  price: number | null;
  category: CategoryId;
  imageBase?: string;
  imageSrc?: string;
  imageAlt: { en: string; ar: string };
  badge?: Badge;
  diet?: Diet;
  isCustom: boolean;
}

export interface MenuCategoryView {
  id: CategoryId;
  label: { en: string; ar: string };
  navLabel: { en: string; ar: string };
  blurb: { en: string; ar: string };
  isCustom: boolean;
}

export interface NewMenuItemInput {
  nameAr: string;
  nameEn: string;
  price: string;
  category: CategoryId;
  descriptionAr: string;
  descriptionEn: string;
  imageSrc?: string;
  badge?: Badge;
  diet?: Diet;
}

export interface NewCategoryInput {
  labelEn: string;
  labelAr: string;
  navEn: string;
  navAr: string;
  blurbEn: string;
  blurbAr: string;
}

interface StoredEditorState {
  hiddenItemIds: string[];
  customItems: MenuItemView[];
  hiddenCategoryIds: string[];
  customCategories: MenuCategoryView[];
  /** Price overrides applied to built-in menu items so admins can edit every
   * element's price from the Manage menu dialog. Values persist locally. */
  priceOverrides: Record<string, number>;
}

interface MenuEditorContextValue {
  items: MenuItemView[];
  categories: MenuCategoryView[];
  addItem: (input: NewMenuItemInput) => MenuEditorResult;
  deleteItem: (id: string) => void;
  /** Set or clear a price override on any menu item, including built-in ones. */
  setItemPrice: (id: string, priceText: string) => MenuEditorResult;
  /** Products with local price overrides applied. Use instead of raw PRODUCTS. */
  effectiveProducts: readonly Product[];
  /** ID -> effective product lookup (with local price overrides applied). */
  effectiveProductMap: ReadonlyMap<string, Product>;
  /** Restore the original imported prices for every item (keeps other local edits). */
  resetPrices: () => void;
  addCategory: (input: NewCategoryInput) => MenuEditorResult;
  deleteCategory: (id: CategoryId) => void;
  reset: () => void;
  storageError: boolean;
}

const EMPTY_STATE: StoredEditorState = {
  hiddenItemIds: [],
  customItems: [],
  hiddenCategoryIds: [],
  customCategories: [],
  priceOverrides: {},
};

const MenuEditorContext = createContext<MenuEditorContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function readStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function normalizeItem(value: unknown): MenuItemView | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.category !== 'string') {
    return null;
  }
  const name = isRecord(value.name) ? value.name : {};
  const description = isRecord(value.description) ? value.description : {};
  const imageAlt = isRecord(value.imageAlt) ? value.imageAlt : {};
  return {
    id: value.id,
    name: { en: readString(name.en), ar: readString(name.ar) },
    description: { en: readString(description.en), ar: readString(description.ar) },
    price: typeof value.price === 'number' && Number.isFinite(value.price) ? value.price : null,
    category: value.category,
    imageBase: typeof value.imageBase === 'string' ? value.imageBase : undefined,
    imageSrc: typeof value.imageSrc === 'string' ? value.imageSrc : undefined,
    imageAlt: { en: readString(imageAlt.en), ar: readString(imageAlt.ar) },
    badge: value.badge === 'Bestseller' || value.badge === 'New' ? value.badge : undefined,
    diet: value.diet === 'Vegetarian' || value.diet === 'Vegan' || value.diet === 'Gluten-free'
      ? value.diet
      : undefined,
    isCustom: true,
  };
}

function normalizeCategory(value: unknown): MenuCategoryView | null {
  if (!isRecord(value) || typeof value.id !== 'string') return null;
  const label = isRecord(value.label) ? value.label : {};
  const navLabel = isRecord(value.navLabel) ? value.navLabel : {};
  const blurb = isRecord(value.blurb) ? value.blurb : {};
  return {
    id: value.id,
    label: { en: readString(label.en), ar: readString(label.ar) },
    navLabel: { en: readString(navLabel.en), ar: readString(navLabel.ar) },
    blurb: { en: readString(blurb.en), ar: readString(blurb.ar) },
    isCustom: true,
  };
}

function readPriceOverrides(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'number' && Number.isFinite(entry) && entry > 0) out[key] = entry;
  }
  return out;
}

function readStoredState(): StoredEditorState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return EMPTY_STATE;
    return {
      hiddenItemIds: readStringList(parsed.hiddenItemIds),
      customItems: Array.isArray(parsed.customItems)
        ? parsed.customItems.map(normalizeItem).filter((item): item is MenuItemView => item !== null)
        : [],
      hiddenCategoryIds: readStringList(parsed.hiddenCategoryIds),
      customCategories: Array.isArray(parsed.customCategories)
        ? parsed.customCategories.map(normalizeCategory).filter((item): item is MenuCategoryView => item !== null)
        : [],
      priceOverrides: readPriceOverrides(parsed.priceOverrides),
    };
  } catch {
    return EMPTY_STATE;
  }
}

const PRICE_PATTERN = /^\d+(\.\d{1,3})?$/;

/**
 * Parse a KD price input. Returns the amount, `null` for a blank value and
 * `undefined` when the text is not a valid positive price.
 */
function parsePriceInput(value: string): number | null | undefined {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!PRICE_PATTERN.test(trimmed)) return undefined;
  const amount = Number(trimmed);
  return amount > 0 ? amount : undefined;
}

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function uniqueId(base: string, used: Set<string>): string {
  const root = base || 'custom';
  let id = root;
  let counter = 2;
  while (used.has(id)) {
    id = `${root}-${counter}`;
    counter += 1;
  }
  return id;
}

export function MenuEditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredEditorState>(readStoredState);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [state]);

  // Products with local price overrides applied. This is the single source for
  // the catalogue, cart totals and hero pricing.
  const effectiveProducts = useMemo<readonly Product[]>(() => (
    PRODUCTS.map((product) => {
      const override = state.priceOverrides[product.id];
      return override ? { ...product, price: override } : product;
    })
  ), [state.priceOverrides]);
  const effectiveProductMap = useMemo(() => (
    new Map(effectiveProducts.map((product) => [product.id, product]))
  ), [effectiveProducts]);

  const baseItems = useMemo<MenuItemView[]>(() => (
    effectiveProducts.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      imageBase: product.imageBase,
      imageAlt: product.imageAlt,
      badge: product.badge,
      diet: product.diet,
      isCustom: false,
    }))
  ), [effectiveProducts]);

  const baseCategories = useMemo<MenuCategoryView[]>(() => (
    CATEGORIES.map((category) => ({
      id: category.id,
      label: category.label,
      navLabel: category.navLabel,
      blurb: { en: '', ar: '' },
      isCustom: false,
    }))
  ), []);

  const items = useMemo(() => {
    const hiddenItems = new Set(state.hiddenItemIds);
    return [
      ...baseItems.filter((item) => !hiddenItems.has(item.id)),
      ...state.customItems,
    ];
  }, [baseItems, state.hiddenItemIds, state.customItems]);

  const categories = useMemo(() => {
    const hiddenCategories = new Set(state.hiddenCategoryIds);
    return [
      ...baseCategories.filter((category) => !hiddenCategories.has(category.id)),
      ...state.customCategories,
    ];
  }, [baseCategories, state.hiddenCategoryIds, state.customCategories]);

  /** Set or clear a price override on any menu item, including built-in ones. */
  const setItemPrice = useCallback((id: string, priceText: string): MenuEditorResult => {
    const price = parsePriceInput(priceText);
    if (price === undefined) return { ok: false, error: 'price-invalid' };
    if (price === null) {
      setState((current) => {
        if (!(id in current.priceOverrides)) return current;
        const { [id]: _removed, ...rest } = current.priceOverrides;
        return { ...current, priceOverrides: rest };
      });
      return { ok: true };
    }
    setState((current) => ({
      ...current,
      priceOverrides: { ...current.priceOverrides, [id]: price },
    }));
    return { ok: true };
  }, []);

  /** Clear every price override and restore the original imported prices. */
  const resetPrices = useCallback(() => {
    setState((current) => ({ ...current, priceOverrides: {} }));
  }, []);

  const addItem = useCallback((input: NewMenuItemInput): MenuEditorResult => {
    const nameAr = input.nameAr.trim();
    if (!nameAr) return { ok: false, error: 'name-ar-required' };
    if (!input.category || !categories.some((category) => category.id === input.category)) {
      return { ok: false, error: 'category-required' };
    }

    const price = parsePriceInput(input.price);
    if (price === undefined) return { ok: false, error: 'price-invalid' };

    const nameEn = input.nameEn.trim();
    const usedIds = new Set([
      ...baseItems.map((item) => item.id),
      ...state.customItems.map((item) => item.id),
    ]);
    const id = uniqueId(`custom-${slugify(nameEn || nameAr)}`, usedIds);

    const item: MenuItemView = {
      id,
      name: { en: nameEn, ar: nameAr },
      description: {
        en: input.descriptionEn.trim(),
        ar: input.descriptionAr.trim(),
      },
      price,
      category: input.category,
      imageSrc: input.imageSrc,
      imageAlt: {
        en: nameEn ? `Photo of ${nameEn}` : nameAr,
        ar: `صورة لـ ${nameAr}`,
      },
      badge: input.badge,
      diet: input.diet,
      isCustom: true,
    };

    setState((current) => ({
      ...current,
      customItems: [...current.customItems, item],
    }));
    return { ok: true };
  }, [baseItems, categories, state.customItems]);

  const deleteItem = useCallback((id: string) => {
    setState((current) => {
      if (current.customItems.some((item) => item.id === id)) {
        return {
          ...current,
          customItems: current.customItems.filter((item) => item.id !== id),
        };
      }
      if (!(id in current.priceOverrides)) {
        return {
          ...current,
          hiddenItemIds: current.hiddenItemIds.includes(id)
            ? current.hiddenItemIds
            : [...current.hiddenItemIds, id],
        };
      }
      const { [id]: _removed, ...rest } = current.priceOverrides;
      return {
        ...current,
        hiddenItemIds: current.hiddenItemIds.includes(id)
          ? current.hiddenItemIds
          : [...current.hiddenItemIds, id],
        priceOverrides: rest,
      };
    });
  }, []);

  const addCategory = useCallback((input: NewCategoryInput): MenuEditorResult => {
    const labelEn = input.labelEn.trim();
    const labelAr = input.labelAr.trim();
    if (!labelEn) return { ok: false, error: 'label-en-required' };
    if (!labelAr) return { ok: false, error: 'label-ar-required' };

    const usedIds = new Set([
      ...baseCategories.map((category) => category.id),
      ...state.customCategories.map((category) => category.id),
    ]);
    const id = uniqueId(`custom-cat-${slugify(labelEn)}`, usedIds);
    const category: MenuCategoryView = {
      id,
      label: { en: labelEn, ar: labelAr },
      navLabel: {
        en: input.navEn.trim() || labelEn,
        ar: input.navAr.trim() || labelAr,
      },
      blurb: {
        en: input.blurbEn.trim(),
        ar: input.blurbAr.trim(),
      },
      isCustom: true,
    };

    setState((current) => ({
      ...current,
      customCategories: [...current.customCategories, category],
    }));
    return { ok: true };
  }, [baseCategories, state.customCategories]);

  const deleteCategory = useCallback((id: CategoryId) => {
    const baseItemIds = baseItems
      .filter((item) => item.category === id)
      .map((item) => item.id);
    setState((current) => {
      const priceOverrides = { ...current.priceOverrides };
      for (const itemId of baseItemIds) delete priceOverrides[itemId];
      return {
        ...current,
        hiddenCategoryIds: current.hiddenCategoryIds.includes(id)
          ? current.hiddenCategoryIds
          : [...current.hiddenCategoryIds, id],
        customCategories: current.customCategories.filter((category) => category.id !== id),
        customItems: current.customItems.filter((item) => item.category !== id),
        hiddenItemIds: [...new Set([...current.hiddenItemIds, ...baseItemIds])],
        priceOverrides,
      };
    });
  }, [baseItems]);

  const reset = useCallback(() => setState(EMPTY_STATE), []);

  const value = useMemo<MenuEditorContextValue>(() => ({
    items,
    categories,
    addItem,
    deleteItem,
    setItemPrice,
    effectiveProducts,
    effectiveProductMap,
    resetPrices,
    addCategory,
    deleteCategory,
    reset,
    storageError,
  }), [
    items,
    categories,
    addItem,
    deleteItem,
    setItemPrice,
    effectiveProducts,
    effectiveProductMap,
    resetPrices,
    addCategory,
    deleteCategory,
    reset,
    storageError,
  ]);

  return <MenuEditorContext.Provider value={value}>{children}</MenuEditorContext.Provider>;
}

export function useMenuEditor(): MenuEditorContextValue {
  const context = useContext(MenuEditorContext);
  if (!context) {
    throw new Error('useMenuEditor must be used inside a MenuEditorProvider.');
  }
  return context;
}
