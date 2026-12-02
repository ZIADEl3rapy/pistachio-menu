import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { CART_STORAGE_KEY, MAX_CART_QUANTITY } from '../lib/constants';
import { roundMoney } from '../lib/format';
import type { Product } from '../data/menu';
import { useMenuEditor } from './MenuEditorContext';

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartItem extends CartLine {
  product: Product;
  lineTotal: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(map: ReadonlyMap<string, unknown>): CartLine[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    return parsed.flatMap((entry): CartLine[] => {
      if (
        typeof entry !== 'object'
        || entry === null
        || typeof (entry as CartLine).productId !== 'string'
        || typeof (entry as CartLine).quantity !== 'number'
      ) {
        return [];
      }

      const { productId, quantity } = entry as CartLine;
      if (!map.has(productId) || seen.has(productId)) return [];

      const safeQuantity = Math.min(MAX_CART_QUANTITY, Math.max(1, Math.floor(quantity)));
      seen.add(productId);
      return [{ productId, quantity: safeQuantity }];
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { effectiveProductMap } = useMenuEditor();
  const [lines, setLines] = useState<CartLine[]>(() => readStoredCart(effectiveProductMap));

  // Persist only the lean identifiers and quantities; product details always
  // come from the menu data so stale prices can never be restored.
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage is an enhancement, not a requirement.
    }
  }, [lines]);

  const addItem = useCallback((productId: string, quantity = 1) => {
    if (!effectiveProductMap.has(productId)) return;

    setLines((current) => {
      const existing = current.find((line) => line.productId === productId);
      if (existing) {
        return current.map((line) => (
          line.productId === productId
            ? { ...line, quantity: Math.min(MAX_CART_QUANTITY, line.quantity + quantity) }
            : line
        ));
      }
      return [...current, {
        productId,
        quantity: Math.min(MAX_CART_QUANTITY, Math.max(1, Math.floor(quantity))),
      }];
    });
  }, [effectiveProductMap]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) => {
      if (quantity <= 0) return current.filter((line) => line.productId !== productId);
      return current.map((line) => (
        line.productId === productId
          ? { ...line, quantity: Math.min(MAX_CART_QUANTITY, Math.floor(quantity)) }
          : line
      ));
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setLines((current) => current.filter((line) => line.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const items = useMemo<CartItem[]>(() => (
    lines.flatMap((line) => {
      const product = effectiveProductMap.get(line.productId);
      if (!product) return [];
      return [{
        ...line,
        product,
        lineTotal: roundMoney(product.price * line.quantity),
      }];
    })
  ), [lines, effectiveProductMap]);

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => roundMoney(items.reduce((total, item) => total + item.lineTotal, 0)),
    [items],
  );

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount,
    subtotal,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }), [items, itemCount, subtotal, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside a CartProvider.');
  }
  return context;
}
