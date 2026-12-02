import { MinusIcon, PlusIcon } from './Icons';
import { useLanguage } from '../context/LanguageContext';

interface QuantityControlProps {
  value: number;
  max: number;
  itemName: string;
  onDecrease: () => void;
  onIncrease: () => void;
}

export function QuantityControl({
  value,
  max,
  itemName,
  onDecrease,
  onIncrease,
}: QuantityControlProps) {
  const { lang } = useLanguage();
  return (
    <div className="quantity" role="group" aria-label={lang === 'ar' ? `كمية ${itemName}` : `Quantity for ${itemName}`}>
      <button
        type="button"
        className="quantity__button"
        onClick={onDecrease}
        aria-label={lang === 'ar'
          ? (value === 1 ? `إزالة ${itemName} من السلة` : `تقليل كمية ${itemName}`)
          : (value === 1 ? `Remove ${itemName} from bag` : `Decrease quantity of ${itemName}`)}
      >
        <MinusIcon size={14} />
      </button>
      <span className="quantity__value" aria-live="polite">{value}</span>
      <button
        type="button"
        className="quantity__button"
        onClick={onIncrease}
        disabled={value >= max}
        aria-label={lang === 'ar' ? `زيادة كمية ${itemName}` : `Increase quantity of ${itemName}`}
      >
        <PlusIcon size={14} />
      </button>
    </div>
  );
}
