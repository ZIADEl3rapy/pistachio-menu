import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../lib/i18n';
import { useDialog } from '../hooks/useDialog';
import {
  FREE_DELIVERY_THRESHOLD,
  MAX_CART_QUANTITY,
} from '../lib/constants';
import { formatPrice, pluralize, roundMoney } from '../lib/format';
import { getDeliveryFee } from '../lib/pricing';
import {
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  CloseIcon,
  TrashIcon,
  TruckIcon,
} from './Icons';
import { QuantityControl } from './QuantityControl';
import { ResponsivePicture } from './ResponsivePicture';

interface CartDrawerProps {
  onClose: () => void;
  onCheckout: () => void;
  onBrowseMenu: () => void;
}

export function CartDrawer({ onClose, onCheckout, onBrowseMenu }: CartDrawerProps) {
  const { lang } = useLanguage();
  const { items, itemCount, subtotal, setQuantity, removeItem } = useCart();
  const dialogRef = useDialog<HTMLDivElement>({ open: true, onClose });
  const deliveryFee = getDeliveryFee(subtotal);
  const total = roundMoney(subtotal + deliveryFee);
  const remainingForFreeDelivery = roundMoney(Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal));
  const progress = Math.min(1, subtotal / FREE_DELIVERY_THRESHOLD);
  const empty = items.length === 0;

  return createPortal(
    <div
      className="overlay overlay--drawer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="cart-drawer"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <header className="drawer-header">
          <div>
            <p className="eyebrow">{t('Your order', 'طلبك')}</p>
            <h2 className="drawer-title" id="cart-drawer-title">
              {t('Bag', 'السلة')}
              {itemCount > 0 && <span className="drawer-title__count">({itemCount})</span>}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t('Close bag', 'إغلاق السلة')}
            data-autofocus
          >
            <CloseIcon size={20} />
          </button>
        </header>

        {empty ? (
          <div className="cart-empty">
            <span className="cart-empty__icon" aria-hidden="true">
              <BagIcon size={30} />
            </span>
            <h3>{t('Nothing here yet.', 'لا يوجد هنا بعد.')}</h3>
            <p>{t('Add something from the menu.', 'أضف شيء من القائمة.')}</p>
            <button type="button" className="button button--primary" onClick={onBrowseMenu}>
              {t('Browse menu', 'تصفح القائمة')}
              <ArrowRightIcon size={17} />
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <div className="delivery-progress">
                <div className="delivery-progress__copy">
                  <TruckIcon size={18} />
                  {remainingForFreeDelivery > 0 ? (
                    <span>
                      {t('Add', 'أضف')} <strong>{formatPrice(remainingForFreeDelivery)}</strong> {t('for free delivery', 'للتوصيل المجاني')}
                    </span>
                  ) : (
                    <span><strong>{t('Free delivery', 'توصيل مجاني')}</strong> {t('unlocked.', 'مفتوح.')}</span>
                  )}
                </div>
                <div
                  className="delivery-progress__track"
                  role="progressbar"
                  aria-label={t('Free delivery progress', 'تقدم التوصيل المجاني')}
                  aria-valuemin={0}
                  aria-valuemax={FREE_DELIVERY_THRESHOLD}
                  aria-valuenow={Math.min(subtotal, FREE_DELIVERY_THRESHOLD)}
                >
                  <div
                    className="delivery-progress__fill"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
              </div>

              <ul className="cart-list" aria-label={t('Items in your bag', 'العناصر في سلتك')}>
                {items.map((item) => (
                  <li className="cart-item" key={item.productId}>
                    <div className="cart-item__media">
                      <ResponsivePicture
                        base={item.product.imageBase}
                        alt=""
                        widths={[240, 480, 800]}
                        sizes="82px"
                        width={800}
                        height={534}
                      />
                    </div>
                    <div className="cart-item__content">
                      <div className="cart-item__head">
                        <h3>{lang === 'ar' ? item.product.name.ar : item.product.name.en}</h3>
                        <button
                          type="button"
                          className="cart-item__remove"
                          onClick={() => removeItem(item.productId)}
                          aria-label={lang === 'ar' ? `إزالة ${item.product.name.ar} من السلة` : `Remove ${item.product.name.en} from bag`}
                        >
                          <TrashIcon size={15} />
                        </button>
                      </div>
                      <p className="cart-item__price">
                        {formatPrice(item.product.price)}
                        <span> {t('each', 'للوحدة')}</span>
                      </p>
                      <div className="cart-item__bottom">
                        <QuantityControl
                          value={item.quantity}
                          max={MAX_CART_QUANTITY}
                          itemName={lang === 'ar' ? item.product.name.ar : item.product.name.en}
                          onDecrease={() => setQuantity(item.productId, item.quantity - 1)}
                          onIncrease={() => setQuantity(item.productId, item.quantity + 1)}
                        />
                        <strong className="cart-item__line-total">
                          {formatPrice(item.lineTotal)}
                        </strong>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="drawer-footer">
              <div className="cart-summary">
                <div className="cart-summary__row">
                  <span>{t('Subtotal', 'المجموع الفرعي')}</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="cart-summary__row">
                  <span>{t('Delivery', 'التوصيل')}</span>
                  <span>{deliveryFee === 0 ? t('Free', 'مجاني') : formatPrice(deliveryFee)}</span>
                </div>
                <div className="cart-summary__row cart-summary__row--total">
                  <span>{t('Total', 'الإجمالي')}</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
              </div>

              <button type="button" className="button button--primary button--full" onClick={onCheckout}>
                {t('Checkout', 'إتمام الشراء')}
                <span className="button__price">{formatPrice(total)}</span>
                <ArrowRightIcon size={17} />
              </button>
              <p className="drawer-footer__note">
                <CheckIcon size={14} />
                {itemCount} {pluralize(itemCount, lang === 'ar' ? 'عنصر' : 'item', lang === 'ar' ? 'عناصر' : 'items')} · {t('Taxes included', 'الضرائب مشمولة')}
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>,
    document.body,
  );
}
