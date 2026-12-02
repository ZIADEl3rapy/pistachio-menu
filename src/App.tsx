import { Fragment, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { AccountDrawer } from './components/AccountDrawer';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutDialog } from './components/CheckoutDialog';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { MenuEditor } from './components/MenuEditor';
import { MobileNav } from './components/MobileNav';
import { SocialSidebar } from './components/SocialSidebar';
import { StorySection } from './components/StorySection';
import { Toast } from './components/Toast';
import { useCart } from './context/CartContext';
import { useLanguage } from './context/LanguageContext';
import { useMenuEditor } from './context/MenuEditorContext';
import type {
  CategoryFilter,
  Product,
  SortOption,
} from './data/menu';
import { useTheme } from './hooks/useTheme';

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

const TRUST_ITEMS = [
  { en: 'Baked daily', ar: 'مخبوز يومياً' },
  { en: 'Specialty coffee', ar: 'قهوة مختصة' },
  { en: 'Free delivery over KD 15', ar: 'توصيل مجاني فوق 15 د.ك' },
] as const;

export default function App() {
  const { addItem } = useCart();
  const { lang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  // effectiveProducts = built-in products with any Manage-menu price overrides.
  const { items: editorItems, categories, effectiveProducts } = useMenuEditor();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('recommended');
  const deferredQuery = useDeferredValue(query);

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastId = useRef(0);

  // Toast copy is a snapshot, so clear it rather than show the previous
  // language for a few seconds after switching.
  useEffect(() => {
    setToast(null);
  }, [lang]);

  // A category can be deleted in the local editor while it is active.
  useEffect(() => {
    if (activeCategory === 'all') return;
    if (!categories.some((category) => category.id === activeCategory)) {
      setActiveCategory('all');
    }
  }, [activeCategory, categories]);

  const visibleProductIds = useMemo(() => (
    new Set(editorItems.filter((item) => !item.isCustom).map((item) => item.id))
  ), [editorItems]);

  // Lower-cased search text per product, rebuilt only when products or the
  // active language change — keeps every keystroke O(products).
  const searchIndex = useMemo(() => (
    new Map(effectiveProducts.map((product) => [
      product.id,
      `${product.name[lang]} ${product.description[lang]}`.toLocaleLowerCase(),
    ]))
  ), [effectiveProducts, lang]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLocaleLowerCase();
    const filtered = effectiveProducts.filter((product) => {
      if (!visibleProductIds.has(product.id)) return false;
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchesQuery = normalizedQuery.length === 0
        || (searchIndex.get(product.id) ?? '').includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    if (sort === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sort === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sort === 'name-asc') {
      return [...filtered].sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
    }
    return filtered;
  }, [activeCategory, deferredQuery, sort, lang, effectiveProducts, visibleProductIds, searchIndex]);

  // Locally added items render as cards but stay outside checkout until their
  // data is exported into the generated menu.
  const filteredPreview = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLocaleLowerCase();
    const filtered = editorItems.filter((item) => {
      if (!item.isCustom) return false;
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const haystack = `${item.name.en} ${item.name.ar} ${item.description.en} ${item.description.ar}`
        .toLocaleLowerCase();
      const matchesQuery = normalizedQuery.length === 0 || haystack.includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    if (sort === 'name-asc') {
      return [...filtered].sort((a, b) => (
        (a.name[lang] || a.name.ar).localeCompare(b.name[lang] || b.name.ar)
      ));
    }
    return filtered;
  }, [activeCategory, deferredQuery, editorItems, sort, lang]);

  const handleAddToCart = useCallback((product: Product) => {
    addItem(product.id);
    toastId.current += 1;
    setToast({
      id: toastId.current,
      message: lang === 'ar'
        ? `تمت إضافة ${product.name.ar} إلى سلتك.`
        : `${product.name.en} added to your bag.`,
    });
  }, [addItem, lang]);

  const resetCatalogFilters = useCallback(() => {
    setActiveCategory('all');
    setQuery('');
    setSort('recommended');
  }, []);

  const handleExploreMenu = useCallback(() => {
    resetCatalogFilters();
    scrollToSection('menu');
  }, [resetCatalogFilters]);

  const handleGoHome = useCallback(() => {
    resetCatalogFilters();
    setMobileNavOpen(false);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [resetCatalogFilters]);

  const handleHeaderQueryChange = useCallback((value: string) => {
    setQuery(value);
    if (value.trim().length > 0) {
      setActiveCategory('all');
    }
  }, []);

  const handleHeaderSearchSubmit = useCallback(() => {
    if (query.trim().length > 0) {
      setActiveCategory('all');
      scrollToSection('menu-results');
      return;
    }
    scrollToSection('menu');
  }, [query]);

  const handleCategoryChange = useCallback((category: CategoryFilter) => {
    setActiveCategory(category);
    setQuery('');
    window.requestAnimationFrame(() => scrollToSection('menu-results'));
  }, []);

  const handleNavCategory = useCallback((category: CategoryFilter) => {
    setActiveCategory(category);
    setQuery('');
    setMobileNavOpen(false);
    window.requestAnimationFrame(() => scrollToSection('menu-results'));
  }, []);

  const handleResetFilters = resetCatalogFilters;

  const openCart = useCallback(() => {
    setMobileNavOpen(false);
    setCartOpen(true);
  }, []);

  const closeCart = useCallback(() => setCartOpen(false), []);

  const openCheckout = useCallback(() => {
    setCartOpen(false);
    setCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutOpen(false);
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('[data-cart-button]')?.focus({ preventScroll: true });
    });
  }, []);

  const openAccount = useCallback(() => {
    setAccountOpen(true);
  }, []);

  const closeAccount = useCallback(() => {
    setAccountOpen(false);
  }, []);

  const backToBag = useCallback(() => {
    setCheckoutOpen(false);
    setCartOpen(true);
  }, []);

  const browseMenuFromOverlay = useCallback(() => {
    setCartOpen(false);
    setMobileNavOpen(false);
    window.requestAnimationFrame(() => scrollToSection('menu'));
  }, []);

  const orderFromFooter = useCallback(() => {
    resetCatalogFilters();
    scrollToSection('menu');
  }, [resetCatalogFilters]);

  return (
    <>
        <div className="app" id="top">
        <Header
          theme={theme}
          query={query}
          onQueryChange={handleHeaderQueryChange}
          onSubmitSearch={handleHeaderSearchSubmit}
          onToggleTheme={toggleTheme}
          onGoMenu={handleExploreMenu}
          onGoHome={handleGoHome}
          onOpenCart={openCart}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenAccount={openAccount}
        />

        <main id="main-content">
          <Hero onExploreMenu={handleExploreMenu} />

          <div className="trust-strip" aria-label={lang === 'ar' ? 'لماذا يطلب الناس من Pistachio' : 'Why people order from Pistachio'}>
            <div className="shell trust-strip__inner">
              {TRUST_ITEMS.map((item, index) => (
                <Fragment key={item.en}>
                  {index > 0 && (
                    <span className="trust-strip__dot" aria-hidden="true">·</span>
                  )}
                  <span>{lang === 'ar' ? item.ar : item.en}</span>
                </Fragment>
              ))}
            </div>
          </div>

          <MenuSection
            products={filteredProducts}
            previewItems={filteredPreview}
            activeCategory={activeCategory}
            query={query}
            sort={sort}
            onCategoryChange={handleCategoryChange}
            onSortChange={setSort}
            onAdd={handleAddToCart}
            onResetFilters={handleResetFilters}
          />

          <StorySection onBrowseMenu={handleExploreMenu} />
        </main>

        <Footer
          onSelectCategory={handleNavCategory}
          onOrder={orderFromFooter}
        />
      </div>

      <SocialSidebar />
      <MenuEditor />

      {mobileNavOpen && (
        <MobileNav
          activeCategory={activeCategory}
          onClose={() => setMobileNavOpen(false)}
          onSelectCategory={handleNavCategory}
          onGoHome={handleGoHome}
          onOpenCart={openCart}
        />
      )}

      {cartOpen && (
        <CartDrawer
          onClose={closeCart}
          onCheckout={openCheckout}
          onBrowseMenu={browseMenuFromOverlay}
        />
      )}

      {accountOpen && (
        <AccountDrawer
          onClose={closeAccount}
        />
      )}

      {checkoutOpen && (
        <CheckoutDialog
          onClose={closeCheckout}
          onBackToBag={backToBag}
        />
      )}

      {toast && (
        <Toast
          key={toast.id}
          toast={toast}
          onDismiss={() => setToast(null)}
          onViewBag={() => {
            setToast(null);
            openCart();
          }}
        />
      )}
      </>
  );
}
