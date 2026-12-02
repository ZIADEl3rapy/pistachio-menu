import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { useMenuEditor } from '../context/MenuEditorContext';
import type { CategoryFilter } from '../data/menu';
import { useDialog } from '../hooks/useDialog';
import { SPECIAL_ORDERS_URL } from '../lib/constants';
import { formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import {
  ArrowRightIcon,
  BagIcon,
  CloseIcon,
  MapPinIcon,
} from './Icons';
import { Logo } from './Logo';

interface MobileNavProps {
  activeCategory: CategoryFilter;
  onClose: () => void;
  onSelectCategory: (category: CategoryFilter) => void;
  onGoHome: () => void;
  onOpenCart: () => void;
}

export function MobileNav({
  activeCategory,
  onClose,
  onSelectCategory,
  onGoHome,
  onOpenCart,
}: MobileNavProps) {
  const { itemCount, subtotal } = useCart();
  const { lang } = useLanguage();
  const { items, categories } = useMenuEditor();
  const dialogRef = useDialog<HTMLDivElement>({ open: true, onClose });

  const handleCategory = (category: CategoryFilter) => {
    onSelectCategory(category);
    onClose();
  };

  const handleBag = () => {
    onClose();
    onOpenCart();
  };

  return createPortal(
    <div
      className="overlay overlay--nav"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="mobile-nav"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-nav-title"
      >
        <header className="mobile-nav__header">
          <Logo onNavigate={onClose} compact />
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t('Close navigation menu', 'إغلاق قائمة التنقل')}
            data-autofocus
          >
            <CloseIcon size={20} />
          </button>
        </header>

        <div className="mobile-nav__body">
          <p className="eyebrow">{t('Menu', 'القائمة')}</p>
          <h2 className="mobile-nav__title" id="mobile-nav-title">{t('Find your favourite.', 'اعثر على المفضل لديك.')}</h2>

          <nav aria-label={t('Browse the menu', 'تصفح القائمة')}>
            <ul className="mobile-nav__list">
              <li>
                <button
                  type="button"
                  className="mobile-nav__link"
                  aria-pressed={activeCategory === 'all'}
                  onClick={() => {
                    onSelectCategory('all');
                    onClose();
                  }}
                >
                  <span className="mobile-nav__index">00</span>
                  <span className="mobile-nav__label">{t('Everything', 'كل شيء')}</span>
                  <span className="mobile-nav__count">{items.length}</span>
                </button>
              </li>
              {categories.map((category, index) => (
                <li key={category.id}>
                  <button
                    type="button"
                    className="mobile-nav__link"
                    aria-pressed={activeCategory === category.id}
                    onClick={() => handleCategory(category.id)}
                  >
                    <span className="mobile-nav__index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="mobile-nav__label">{lang === 'ar' ? category.label.ar : category.label.en}</span>
                    <span className="mobile-nav__count">
                      {items.filter((item) => item.category === category.id).length}
                    </span>
                    <ArrowRightIcon className="mobile-nav__arrow" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mobile-nav__extras">
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                onGoHome();
              }}
            >
              {t('Home', 'الرئيسية')}
            </a>
            <a
              href={SPECIAL_ORDERS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
            >
              {t('Special orders', 'طلبات خاصة')}
            </a>
            <a href="#story" onClick={onClose}>{t('Our story', 'قصتنا')}</a>
            <a href="#visit" onClick={onClose}>{t('Visit us', 'زورنا')}</a>
          </div>
        </div>

        <footer className="mobile-nav__footer">
          <button
            type="button"
            className="button button--primary button--full"
            onClick={handleBag}
          >
            <BagIcon size={18} />
            {itemCount > 0 ? `${t('View bag ·', 'اعرض السلة ·')} ${formatPrice(subtotal)}` : t('Your bag is empty', 'سلتك فارغة')}
            {itemCount > 0 && <span className="mobile-nav__bag-count">{itemCount}</span>}
          </button>
          <p><MapPinIcon size={14} /> {t('Salmiya, Kuwait · Open daily, 7am–11pm', 'الشريف، الكويت · مفتوح يومياً، 7 صباحاً – 11 مساءً')}</p>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
