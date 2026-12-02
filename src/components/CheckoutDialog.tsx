import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import type {
  FormEvent,
  InputHTMLAttributes,
  ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { useDialog } from '../hooks/useDialog';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../lib/constants';
import { formatPrice, formatTime, pluralize, roundMoney } from '../lib/format';
import { getDeliveryFee } from '../lib/pricing';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BanknoteIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  CreditCardIcon,
  MapPinIcon,
  TruckIcon,
} from './Icons';

type Fulfilment = 'delivery' | 'pickup';
type PaymentMethod = 'cash' | 'card-on-delivery';
type Phase = 'details' | 'submitting' | 'success';

interface CheckoutFields {
  fullName: string;
  phone: string;
  email: string;
  area: string;
  block: string;
  street: string;
  building: string;
  notes: string;
}

type FieldErrors = Partial<Record<keyof CheckoutFields, string>>;

interface PlacedOrder {
  number: string;
  firstName: string;
  fulfilment: Fulfilment;
  payment: PaymentMethod;
  etaLabelEn: string;
  etaLabelAr: string;
  addressEn: string;
  addressAr: string;
  items: Array<{ nameEn: string; nameAr: string; quantity: number; lineTotal: number }>;
  total: number;
  itemCount: number;
}

interface CheckoutDialogProps {
  onClose: () => void;
  onBackToBag: () => void;
}

const EMPTY_FIELDS: CheckoutFields = {
  fullName: '',
  phone: '',
  email: '',
  area: '',
  block: '',
  street: '',
  building: '',
  notes: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateDetails(fields: CheckoutFields, fulfilment: Fulfilment): FieldErrors {
  const errors: FieldErrors = {};

  if (!fields.fullName.trim()) {
    errors.fullName = t('Enter your name.', 'أدخل اسمك.');
  } else if (fields.fullName.trim().length < 2) {
    errors.fullName = t('Name is too short.', 'الاسم قصير جداً.');
  }

  const phoneDigits = fields.phone.replace(/\D/g, '');
  if (!fields.phone.trim()) {
    errors.phone = t('Enter a phone number.', 'أدخل رقم الهاتف.');
  } else if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    errors.phone = t('Enter a valid phone number.', 'أدخل رقم هاتف صالح.');
  }

  if (fields.email.trim() && !EMAIL_PATTERN.test(fields.email.trim())) {
    errors.email = t('Check the email address.', 'تحقق من عنوان البريد الإلكتروني.');
  }

  if (fulfilment === 'delivery') {
    if (!fields.area.trim()) errors.area = t('Enter your area.', 'أدخل منطقتك.');
    if (!fields.block.trim()) errors.block = t('Enter your block.', 'أدخل قطعتك.');
    if (!fields.street.trim()) errors.street = t('Enter your street.', 'أدخل شارعك.');
    if (!fields.building.trim()) errors.building = t('Enter your building or villa.', 'أدخل مبنىك أو فيلتك.');
  }

  return errors;
}

function makeOrderNumber(): string {
  // A real checkout should receive its order number from the server.
  return `PST-${Math.floor(1000 + Math.random() * 9000)}`;
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  containerClassName?: string;
}

function TextField({
  id,
  label,
  error,
  optional = false,
  containerClassName = '',
  ...props
}: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={`field ${containerClassName}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional">{t('Optional', 'اختياري')}</span>}
      </label>
      <input
        id={id}
        className={`field__input${error ? ' field__input--error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <p className="field__error" id={errorId}>{error}</p>}
    </div>
  );
}

function FormSection({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="form-section" aria-labelledby={`form-section-${number}`}>
      <div className="form-section__heading">
        <span className="form-section__number" aria-hidden="true">{number}</span>
        <div>
          <h3 id={`form-section-${number}`}>{title}</h3>
        </div>
      </div>
      {children}
    </section>
  );
}

export function CheckoutDialog({ onClose, onBackToBag }: CheckoutDialogProps) {
  const { lang } = useLanguage();
  const { items, itemCount, subtotal, clearCart } = useCart();
  const [phase, setPhase] = useState<Phase>('details');
  const [fulfilment, setFulfilment] = useState<Fulfilment>('delivery');
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [fields, setFields] = useState<CheckoutFields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const submitTimer = useRef<number | null>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const dialogRef = useDialog<HTMLDivElement>({
    open: true,
    onClose,
    closeOnEscape: phase !== 'submitting',
  });

  const deliveryFee = getDeliveryFee(subtotal, fulfilment === 'pickup');
  const total = roundMoney(subtotal + deliveryFee);

  useEffect(() => () => {
    if (submitTimer.current) window.clearTimeout(submitTimer.current);
  }, []);

  useEffect(() => {
    if (phase !== 'success') return;
    const timer = window.requestAnimationFrame(() => successTitleRef.current?.focus());
    return () => window.cancelAnimationFrame(timer);
  }, [phase]);

  // Validation messages are stored as rendered strings; recompute them in the
  // newly selected language so a half-filled form never mixes languages.
  useEffect(() => {
    setErrors((current) => (
      Object.keys(current).length > 0 ? validateDetails(fields, fulfilment) : current
    ));
    setFormError((current) => (
      current ? t('Please check the highlighted fields.', 'يرجى التحقق من الحقول المحددة.') : current
    ));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const updateField = (field: keyof CheckoutFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setFormError('');
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  };

  const chooseFulfilment = (next: Fulfilment) => {
    setFulfilment(next);
    setFormError('');
    if (next === 'pickup') {
      setErrors((current) => {
        const nextErrors = { ...current };
        delete nextErrors.area;
        delete nextErrors.block;
        delete nextErrors.street;
        delete nextErrors.building;
        return nextErrors;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase !== 'details') return;

    const nextErrors = validateDetails(fields, fulfilment);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError(t('Please check the highlighted fields.', 'يرجى التحقق من الحقول المحددة.'));
      const firstField = Object.keys(nextErrors)[0];
      window.requestAnimationFrame(() => {
        document.getElementById(`checkout-${firstField}`)?.focus();
      });
      return;
    }

    setErrors({});
    setFormError('');
    setPhase('submitting');

    submitTimer.current = window.setTimeout(() => {
      const etaMinutes = fulfilment === 'delivery' ? 45 : 20;
      const etaTime = new Date(Date.now() + etaMinutes * 60_000);
      const order: PlacedOrder = {
        number: makeOrderNumber(),
        firstName: fields.fullName.trim().split(/\s+/)[0] ?? 'friend',
        fulfilment,
        payment,
        etaLabelEn: fulfilment === 'delivery'
          ? `Estimated arrival by ${formatTime(etaTime, 'en')}`
          : `Ready at the counter by ${formatTime(etaTime, 'en')}`,
        etaLabelAr: fulfilment === 'delivery'
          ? `الوصول المتوقع بحلول ${formatTime(etaTime, 'ar')}`
          : `جاهز عند الكاونتر بحلول ${formatTime(etaTime, 'ar')}`,
        addressEn: fulfilment === 'delivery'
          ? `${fields.area.trim()}, Block ${fields.block.trim()}, ${fields.street.trim()}, Building ${fields.building.trim()}`
          : 'Pistachio, Salmiya',
        addressAr: fulfilment === 'delivery'
          ? `${fields.area.trim()}, قطعة ${fields.block.trim()}, ${fields.street.trim()}, مبنى ${fields.building.trim()}`
          : 'Pistachio، السالميه',
        items: items.map((item) => ({
          nameEn: item.product.name.en,
          nameAr: item.product.name.ar,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
        total,
        itemCount,
      };

      setPlacedOrder(order);
      clearCart();
      setPhase('success');
      submitTimer.current = null;
    }, 650);
  };

  const handleClose = () => {
    if (phase === 'submitting') return;
    onClose();
  };

  return createPortal(
    <div
      className="overlay overlay--modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        className={`checkout-dialog${phase === 'success' ? ' checkout-dialog--success' : ''}`}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="checkout-header">
          {phase === 'details' ? (
            <button
              type="button"
              className="icon-button checkout-header__back"
              onClick={onBackToBag}
              aria-label={t('Back to bag', 'العودة إلى السلة')}
            >
              <ArrowLeftIcon size={19} />
            </button>
          ) : (
            <span className="checkout-header__back-placeholder" aria-hidden="true" />
          )}

          <div className="checkout-header__title">
            <p className="eyebrow">{t('Checkout', 'إتمام الشراء')}</p>
            <h2 id={titleId}>
              {phase === 'success'
                ? (lang === 'ar' ? `شكراً، ${placedOrder?.firstName ?? ''}` : `Thank you, ${placedOrder?.firstName ?? 'friend'}`)
                : phase === 'submitting'
                  ? t('Placing order…', 'جارٍ الطلب…')
                  : t('Delivery or pickup', 'التوصيل أو الاستلام')}
            </h2>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={handleClose}
            aria-label={t('Close checkout', 'إغلاق الدفع')}
            data-autofocus
            disabled={phase === 'submitting'}
          >
            <CloseIcon size={20} />
          </button>
        </header>

        {phase === 'success' && placedOrder ? (
          <div className="checkout-success">
            <div className="checkout-success__mark" aria-hidden="true">
              <CheckIcon size={34} />
            </div>
            <h3
              className="checkout-success__title"
              tabIndex={-1}
              ref={successTitleRef}
            >
              {t('Order placed.', 'تم الطلب.')}
            </h3>
            <p className="checkout-success__lead" role="status">
              {t('Order', 'الطلب')} <strong>{placedOrder.number}</strong> {t('confirmed.', 'مؤكد.')}
            </p>

            <div className="success-card">
              <div className="success-card__row">
                <span>{t('Method', 'الطريقة')}</span>
                <strong>
                  {placedOrder.fulfilment === 'delivery' ? t('Delivery', 'التوصيل') : t('Pickup', 'الاستلام')}
                </strong>
              </div>
              <div className="success-card__row">
                <span>{placedOrder.fulfilment === 'delivery' ? t('Delivering to', 'التوصيل إلى') : t('Pickup at', 'الاستلام من')}</span>
                <strong>{lang === 'ar' ? placedOrder.addressAr : placedOrder.addressEn}</strong>
              </div>
              <div className="success-card__row">
                <span>{t('Payment', 'الدفع')}</span>
                <strong>
                  {placedOrder.payment === 'cash'
                    ? (placedOrder.fulfilment === 'delivery' ? t('Cash on delivery', 'نقداً عند التوصيل') : t('Cash at pickup', 'نقداً عند الاستلام'))
                    : (placedOrder.fulfilment === 'delivery' ? t('Card on delivery', 'بطاقة عند التوصيل') : t('Card at pickup', 'بطاقة عند الاستلام'))}
                </strong>
              </div>
              <div className="success-card__row success-card__row--eta">
                <ClockIcon size={17} />
                <span>{lang === 'ar' ? placedOrder.etaLabelAr : placedOrder.etaLabelEn}</span>
              </div>
            </div>

            <div className="success-order">
              <div className="success-order__head">
                <span>{t('Your order', 'طلبك')}</span>
                <span>{placedOrder.itemCount}</span>
              </div>
              <ul>
                {placedOrder.items.map((item) => (
                  <li key={lang === 'ar' ? item.nameAr : item.nameEn}>
                    <span><strong>{item.quantity}×</strong> {lang === 'ar' ? item.nameAr : item.nameEn}</span>
                    <span>{formatPrice(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="success-order__total">
                <span>{t('Total', 'الإجمالي')}</span>
                <strong>{formatPrice(placedOrder.total)}</strong>
              </div>
            </div>

            <button type="button" className="button button--primary" onClick={onClose}>
              {t('Back to menu', 'العودة إلى القائمة')}
              <ArrowRightIcon size={17} />
            </button>
            <p className="checkout-success__note">
              {t('No payment taken online.', 'لا يتم الدفع عبر الإنترنت.')}
            </p>
          </div>
        ) : (
          <div className="checkout-layout">
            <div className="checkout-main">
              <ol className="checkout-progress" aria-label={t('Checkout progress', 'تقدم الدفع')}>
                <li className="is-complete">
                  <span className="checkout-progress__dot"><CheckIcon size={12} /></span>
                  {t('Bag', 'السلة')}
                </li>
                <li className={phase === 'details' || phase === 'submitting' ? 'is-active' : ''}>
                  <span className="checkout-progress__dot">2</span>
                  {t('Details', 'البيانات')}
                </li>
                <li>
                  <span className="checkout-progress__dot">3</span>
                  {t('Done', 'تم')}
                </li>
              </ol>

              {formError && (
                <p className="form-alert" role="alert">{formError}</p>
              )}

              <form id="checkout-form" className="checkout-form" onSubmit={handleSubmit} noValidate aria-busy={phase === 'submitting'}>
                <fieldset className="segmented-field">
                  <legend className="sr-only">{t('Choose delivery or pickup', 'اختر التوصيل أو الاستلام')}</legend>
                  <div className="segmented">
                    <label className={`segment${fulfilment === 'delivery' ? ' is-selected' : ''}`}>
                      <input
                        className="sr-only"
                        type="radio"
                        name="fulfilment"
                        value="delivery"
                        checked={fulfilment === 'delivery'}
                        onChange={() => chooseFulfilment('delivery')}
                      />
                      <TruckIcon size={20} />
                      <span>
                        <strong>{t('Delivery', 'التوصيل')}</strong>
                        <small>
                          {subtotal >= FREE_DELIVERY_THRESHOLD ? t('Free', 'مجاني') : formatPrice(DELIVERY_FEE)}
                          {' · '}{t('35–45 min', '35–45 دقيقة')}
                        </small>
                      </span>
                    </label>
                    <label className={`segment${fulfilment === 'pickup' ? ' is-selected' : ''}`}>
                      <input
                        className="sr-only"
                        type="radio"
                        name="fulfilment"
                        value="pickup"
                        checked={fulfilment === 'pickup'}
                        onChange={() => chooseFulfilment('pickup')}
                      />
                      <MapPinIcon size={20} />
                      <span>
                        <strong>{t('Pickup', 'الاستلام')}</strong>
                        <small>{t('Free · 20–25 min', 'مجاني · 20–25 دقيقة')}</small>
                      </span>
                    </label>
                  </div>
                </fieldset>

                <FormSection
                  number="01"
                  title={t('Your details', 'بياناتك')}
                >
                  <div className="form-grid">
                    <TextField
                      id="checkout-fullName"
                      name="fullName"
                      label={t('Full name', 'الاسم الكامل')}
                      autoComplete="name"
                      value={fields.fullName}
                      onChange={(event) => updateField('fullName', event.target.value)}
                      error={errors.fullName}
                      required
                      containerClassName="form-grid__full"
                    />
                    <TextField
                      id="checkout-phone"
                      name="phone"
                      label={t('Phone number', 'رقم الهاتف')}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder={t('+965 5555 1234', '+965 5555 1234')}
                      value={fields.phone}
                      onChange={(event) => updateField('phone', event.target.value)}
                      error={errors.phone}
                      required
                    />
                    <TextField
                      id="checkout-email"
                      name="email"
                      label={t('Email', 'البريد الإلكتروني')}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder={t('you@example.com', 'you@example.com')}
                      value={fields.email}
                      onChange={(event) => updateField('email', event.target.value)}
                      error={errors.email}
                      optional
                    />
                  </div>
                </FormSection>

                {fulfilment === 'delivery' && (
                  <FormSection
                    number="02"
                    title={t('Delivery address', 'عنوان التوصيل')}
                  >
                    <div className="form-grid form-grid--address">
                      <TextField
                        id="checkout-area"
                        name="area"
                        label={t('Area', 'المنطقة')}
                        autoComplete="address-level2"
                        placeholder={t('Salmiya', 'السالميه')}
                        value={fields.area}
                        onChange={(event) => updateField('area', event.target.value)}
                        error={errors.area}
                        required
                      />
                      <TextField
                        id="checkout-block"
                        name="block"
                        label={t('Block', 'القطعة')}
                        inputMode="numeric"
                        value={fields.block}
                        onChange={(event) => updateField('block', event.target.value)}
                        error={errors.block}
                        required
                      />
                      <TextField
                        id="checkout-street"
                        name="street"
                        label={t('Street', 'الشارع')}
                        autoComplete="address-line1"
                        value={fields.street}
                        onChange={(event) => updateField('street', event.target.value)}
                        error={errors.street}
                        required
                      />
                      <TextField
                        id="checkout-building"
                        name="building"
                        label={t('Building / villa', 'المبنى / الفيلا')}
                        autoComplete="address-line2"
                        value={fields.building}
                        onChange={(event) => updateField('building', event.target.value)}
                        error={errors.building}
                        required
                      />
                    </div>
                  </FormSection>
                )}

                <FormSection number={fulfilment === 'delivery' ? '03' : '02'} title={t('Payment', 'الدفع')}>
                  <fieldset className="payment-field">
                    <legend className="sr-only">{t('Choose a payment method', 'اختر طريقة الدفع')}</legend>
                    <div className="payment-options">
                      <label className={`payment-option${payment === 'cash' ? ' is-selected' : ''}`}>
                        <input
                          className="sr-only"
                          type="radio"
                          name="payment"
                          value="cash"
                          checked={payment === 'cash'}
                          onChange={() => setPayment('cash')}
                        />
                        <BanknoteIcon size={20} />
                        <span>
                          <strong>{t('Cash', 'نقداً')}</strong>
                          <small>{fulfilment === 'pickup' ? t('Pay at counter', 'الدفع عند الكاونتر') : t('Pay on arrival', 'الدفع عند الوصول')}</small>
                        </span>
                        <span className="payment-option__check" aria-hidden="true" />
                      </label>
                      <label className={`payment-option${payment === 'card-on-delivery' ? ' is-selected' : ''}`}>
                        <input
                          className="sr-only"
                          type="radio"
                          name="payment"
                          value="card-on-delivery"
                          checked={payment === 'card-on-delivery'}
                          onChange={() => setPayment('card-on-delivery')}
                        />
                        <CreditCardIcon size={20} />
                        <span>
                          <strong>{fulfilment === 'pickup' ? t('Card at pickup', 'بطاقة عند الاستلام') : t('Card on delivery', 'بطاقة عند التوصيل')}</strong>
                          <small>
                            {fulfilment === 'pickup'
                              ? t('Pay at counter', 'الدفع عند الكاونتر')
                              : t('Machine at the door', 'جهاز الدفع عند الباب')}
                          </small>
                        </span>
                        <span className="payment-option__check" aria-hidden="true" />
                      </label>
                    </div>
                  </fieldset>
                </FormSection>

                <FormSection number={fulfilment === 'delivery' ? '04' : '03'} title={t('Notes (optional)', 'ملاحظات (اختياري)')}>
                  <div className="field">
                    <label className="sr-only" htmlFor="checkout-notes">
                      {t('Order notes', 'ملاحظات الطلب')}
                    </label>
                    <textarea
                      id="checkout-notes"
                      name="notes"
                      className="field__input field__textarea"
                      placeholder={t('Allergies, gate code, anything else.', 'حساسية، رمز الباب، أي شيء آخر.')}
                      rows={3}
                      maxLength={300}
                      value={fields.notes}
                      onChange={(event) => updateField('notes', event.target.value)}
                    />
                  </div>
                </FormSection>
              </form>
            </div>

            <aside className="checkout-summary" aria-labelledby="order-summary-title">
              <div className="checkout-summary__head">
                <div>
                  <p className="eyebrow">{t('Your bag', 'سلتك')}</p>
                  <h3 id="order-summary-title">{t('Summary', 'الملخص')}</h3>
                </div>
                <button type="button" className="text-link" onClick={onBackToBag}>
                  {t('Edit', 'تعديل')}
                </button>
              </div>

              <ul className="checkout-summary__items">
                {items.map((item) => (
                  <li key={item.productId}>
                    <span className="checkout-summary__qty">{item.quantity}×</span>
                    <span className="checkout-summary__item-name">{lang === 'ar' ? item.product.name.ar : item.product.name.en}</span>
                    <span>{formatPrice(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="checkout-summary__totals">
                <div>
                  <span>{t('Subtotal', 'المجموع الفرعي')}</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div>
                  <span>{fulfilment === 'pickup' ? t('Pickup', 'الاستلام') : t('Delivery', 'التوصيل')}</span>
                  <span>
                    {fulfilment === 'pickup' || deliveryFee === 0
                      ? t('Free', 'مجاني')
                      : formatPrice(deliveryFee)}
                  </span>
                </div>
                <div className="checkout-summary__total">
                  <span>{t('Total', 'الإجمالي')}</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
              </div>

              <div className="checkout-summary__eta">
                <ClockIcon size={17} />
                <span>
                  {fulfilment === 'delivery'
                    ? t('Estimated delivery · 35–45 min', 'التوصيل المتوقع · 35–45 دقيقة')
                    : t('Ready for pickup · 20–25 min', 'جاهز للاستلام · 20–25 دقيقة')}
                </span>
              </div>

              <button
                type="submit"
                form="checkout-form"
                className="button button--primary button--full"
                disabled={phase === 'submitting'}
              >
                {phase === 'submitting' ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    {t('Placing order…', 'جارٍ الطلب…')}
                  </>
                ) : (
                  <>
                    {t('Place order', 'تأكيد الطلب')}
                    <span className="button__price">{formatPrice(total)}</span>
                    <ArrowRightIcon size={17} />
                  </>
                )}
              </button>
              <p className="checkout-summary__fineprint">
                <CheckIcon size={14} />
                {itemCount} {pluralize(itemCount, lang === 'ar' ? 'عنصر' : 'item', lang === 'ar' ? 'عناصر' : 'items')} · {t('Taxes included', 'الضرائب مشمولة')}
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
