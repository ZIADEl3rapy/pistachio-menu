import { useEffect, useRef, useState } from 'react';
import type { FormEvent, MouseEvent as ReactMouseEvent } from 'react';
import { useCart } from '../context/CartContext';
import type { Theme } from '../hooks/useTheme';
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from './Icons';
import { ThemeToggle } from './ThemeToggle';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../lib/i18n';

interface HeaderProps {
  theme: Theme;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmitSearch: () => void;
  onToggleTheme: () => void;
  onGoMenu: () => void;
  onGoHome: () => void;
  onOpenCart: () => void;
  onOpenMobileNav: () => void;
  onOpenAccount: () => void;
}

const NAV_LINK_CLASS =
  'relative rounded-full px-3 py-2 text-[0.78rem] font-semibold tracking-[0.01em] text-charcoal/65 transition-colors duration-200 hover:text-charcoal dark:text-ivory/65 dark:hover:text-ivory after:pointer-events-none after:absolute after:inset-x-3 after:bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-gold after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:after:scale-x-100 lg:px-4';

const ICON_BUTTON_CLASS =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-charcoal/70 transition-[background-color,color,transform] duration-200 hover:bg-charcoal/[0.06] hover:text-charcoal active:scale-95 dark:text-ivory/70 dark:hover:bg-white/10 dark:hover:text-ivory min-[380px]:h-10 min-[380px]:w-10';

const SEARCH_INPUT_CLASS =
  'header-search__input h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-[0.78rem] font-medium text-charcoal outline-none dark:text-ivory';

/**
 * The sticky bar is a 64px/72px surface plus a 20px SVG curve, so its height
 * stays at the shared `--header-height` values used by the menu toolbar and
 * anchor scroll padding. Tailwind utilities own the layout; the few remaining
 * hooks (`site-header`, `header-search__input`) exist only for the 200ms
 * theme-transition overrides in `base.css`.
 */
export function Header({
  theme,
  query,
  onQueryChange,
  onSubmitSearch,
  onToggleTheme,
  onGoMenu,
  onGoHome,
  onOpenCart,
  onOpenMobileNav,
  onOpenAccount,
}: HeaderProps) {
  const { lang, toggleLang } = useLanguage();
  const { itemCount } = useCart();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const mobileSearchPanelRef = useRef<HTMLDivElement>(null);
  const mobileSearchButtonRef = useRef<HTMLButtonElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!mobileSearchOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileSearchOpen(false);
      mobileSearchButtonRef.current?.focus();
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (mobileSearchPanelRef.current?.contains(target)) return;
      if (mobileSearchButtonRef.current?.contains(target)) return;
      setMobileSearchOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (!mobileSearchOpen) return;
    const frame = window.requestAnimationFrame(() => {
      mobileSearchInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [mobileSearchOpen]);

  const handleLogoClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onGoHome();
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMobileSearchOpen(false);
    onSubmitSearch();
  };

  return (
    <header className="site-header sticky top-0 z-50">
      {/* The bar and curved edge stay separate so the SVG can own the gold
          rule and diffused shadow. Both paint the same --header-bg token with
          one timing, so the theme cross-fade cannot split into two colours. */}
      <div
        aria-hidden="true"
        className="site-header__bar absolute inset-x-0 top-0 h-16 md:h-[72px]"
      />

      <div className="relative z-10 mx-auto flex h-16 w-full max-w-[1260px] items-center justify-between gap-2 px-4 text-charcoal dark:text-ivory sm:px-6 md:grid md:h-[72px] md:grid-cols-[1fr_auto_1fr] md:gap-4 lg:px-8 xl:px-12">
        <a
          href="#top"
          onClick={handleLogoClick}
          aria-label={t('Pistachio Patisserie & Kitchen — back to top', 'Pistachio Patisserie & Kitchen — إلى الأعلى')}
          className="group inline-flex min-w-0 items-center gap-2 justify-self-start sm:gap-2.5"
        >
          <img
            src="/images/logo.jfif"
            alt="Pistachio"
            width={144}
            height={140}
            fetchPriority="high"
            decoding="async"
            className="brand-logo shrink-0 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="flex min-w-0 flex-col gap-[3px]">
            <span className="font-brand text-[1.35rem] font-medium leading-[0.78] tracking-[-0.055em] min-[380px]:text-[1.45rem] sm:text-[1.55rem] md:text-[1.62rem]">
              pistachio
              <span className="text-gold">.</span>
            </span>
            <span className="text-[0.36rem] font-bold uppercase leading-none tracking-[0.21em] text-charcoal/55 dark:text-ivory/55 sm:text-[0.38rem]">
              patisserie &amp; kitchen
            </span>
          </span>
        </a>

        <nav
          className="hidden items-center justify-center gap-0.5 md:flex lg:gap-1"
          aria-label={t('Primary', 'الرئيسي')}
        >
          <button type="button" onClick={onGoMenu} className={NAV_LINK_CLASS}>
            {t('Menu', 'القائمة')}
          </button>
          <a href="#story" className={NAV_LINK_CLASS}>
            {t('Our story', 'قصتنا')}
          </a>
          <a href="#visit" className={NAV_LINK_CLASS}>
            {t('Locations', 'الفروع')}
          </a>
        </nav>

        <div className="flex items-center justify-self-end gap-0.5 sm:gap-1">
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="group hidden self-end mb-1 h-10 w-[200px] items-center gap-2 rounded-full border border-charcoal/15 bg-white px-3 pb-2 shadow-[inset_0_0_0_1px_rgba(212,175,55,0.12)] transition-[background-color,border-color,box-shadow] duration-200 focus-within:border-gold/70 focus-within:shadow-[0_0_0_3px_rgba(212,175,55,0.16)] border-b-2 border-b-gold/40 dark:border-white/15 dark:bg-white/[0.06] lg:flex xl:w-[236px]"
          >
            <button
              type="submit"
              aria-label={t('Search the menu', 'ابحث في القائمة')}
              title={t('Search', 'بحث')}
              className="grid size-6 shrink-0 place-items-center rounded-full text-charcoal/45 transition-colors duration-200 hover:text-charcoal dark:text-ivory/45 dark:hover:text-ivory"
            >
              <SearchIcon size={17} />
            </button>
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t('Search the menu', 'ابحث في القائمة')}
              aria-label={t('Search the menu', 'ابحث في القائمة')}
              autoComplete="off"
              className={SEARCH_INPUT_CLASS}
            />
          </form>

          <button
            ref={mobileSearchButtonRef}
            type="button"
            className={`${ICON_BUTTON_CLASS} lg:hidden`}
            onClick={() => setMobileSearchOpen((open) => !open)}
            aria-label={mobileSearchOpen ? t('Close search', 'إغلاق البحث') : t('Search the menu', 'ابحث في القائمة')}
            aria-expanded={mobileSearchOpen}
            aria-controls="header-mobile-search"
            title={t('Search', 'بحث')}
          >
            {mobileSearchOpen ? <CloseIcon size={19} /> : <SearchIcon size={19} />}
          </button>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} className={ICON_BUTTON_CLASS} />

          <button
            type="button"
            className={`${ICON_BUTTON_CLASS} cursor-pointer`}
            onClick={toggleLang}
            aria-label={lang === 'ar' ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic'}
            title={lang === 'ar' ? 'الإنجليزية' : 'العربية'}
          >
            <span className="text-[0.75rem] font-bold leading-none">{lang === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            className={`${ICON_BUTTON_CLASS}`}
            onClick={() => {
              setMobileSearchOpen(false);
              onOpenAccount();
            }}
            aria-label={t('Open account menu', 'فتح قائمة الحساب')}
            title={t('Account', 'الحساب')}
          >
            <MenuIcon size={19} />
          </button>

          <button
            type="button"
            data-cart-button
            onClick={() => {
              setMobileSearchOpen(false);
              onOpenCart();
            }}
            aria-label={lang === 'ar'
              ? `فتح السلة${itemCount > 0 ? `، ${itemCount} ${itemCount === 1 ? 'عنصر' : 'عناصر'}` : '، فارغة'}`
              : `Open bag${itemCount > 0 ? `, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : ', empty'}`}
            title={t('Open bag', 'فتح السلة')}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2 text-charcoal/80 transition-[background-color,color,transform] duration-200 hover:bg-charcoal/[0.06] hover:text-charcoal active:scale-95 dark:text-ivory/75 dark:hover:bg-white/10 dark:hover:text-ivory min-[380px]:h-10 md:gap-2 md:px-3"
          >
            <span className="relative grid place-items-center">
              <BagIcon size={19} />
              {itemCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.52rem] font-extrabold leading-none text-[#1a1d1a] ring-2 ring-paper dark:ring-night"
                >
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </span>
            <span className="hidden text-[0.72rem] font-bold tracking-[0.02em] md:inline">
              {t('Bag', 'السلة')}
            </span>
          </button>

          <button
            type="button"
            className={`${ICON_BUTTON_CLASS} md:hidden`}
            onClick={() => {
              setMobileSearchOpen(false);
              onOpenMobileNav();
            }}
            aria-label={t('Open navigation menu', 'فتح قائمة التنقل')}
            aria-haspopup="dialog"
            title={t('Menu', 'القائمة')}
          >
            <MenuIcon size={20} />
          </button>
        </div>
      </div>

      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 20"
        preserveAspectRatio="none"
        className="site-header__curve relative z-0 block h-5 w-full overflow-visible drop-shadow-[0_10px_18px_rgba(45,55,72,0.18)] dark:drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]"
      >
        <path
          className="site-header__curve-fill"
          d="M0 -1H1440V20C1260 20 1080 4 720 4C360 4 180 20 0 20Z"
        />
        <path
          d="M0 20C180 20 360 4 720 4C1080 4 1260 20 1440 20"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {mobileSearchOpen && (
        <div
          ref={mobileSearchPanelRef}
          id="header-mobile-search"
          className="header-mobile-search lg:hidden"
        >
          <form role="search" onSubmit={handleSearchSubmit} className="header-mobile-search__form">
            <SearchIcon className="header-mobile-search__icon" size={18} />
            <input
              ref={mobileSearchInputRef}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t('Search the menu', 'ابحث في القائمة')}
              aria-label={t('Search the menu', 'ابحث في القائمة')}
              autoComplete="off"
              className={`${SEARCH_INPUT_CLASS} header-mobile-search__input`}
            />
            {query && (
              <button
                type="button"
                className="header-mobile-search__clear"
                onClick={() => onQueryChange('')}
                aria-label={t('Clear search', 'مسح البحث')}
              >
                <CloseIcon size={15} />
              </button>
            )}
            <button type="submit" className="header-mobile-search__submit">
              {t('Search', 'بحث')}
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
