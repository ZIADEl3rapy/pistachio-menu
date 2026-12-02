import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRightIcon, CheckIcon } from './Icons';

interface ToastProps {
  toast: { id: number; message: string };
  onDismiss: () => void;
  onViewBag: () => void;
}

export function Toast({ toast, onDismiss, onViewBag }: ToastProps) {
  useLanguage();
  const dismissRef = useRef(onDismiss);
  const viewBagRef = useRef(onViewBag);

  useEffect(() => {
    dismissRef.current = onDismiss;
    viewBagRef.current = onViewBag;
  });

  useEffect(() => {
    const timer = window.setTimeout(() => dismissRef.current(), 3200);
    return () => window.clearTimeout(timer);
  }, [toast.id]);

  return createPortal(
    <div className="toast" role="status" aria-live="polite">
      <span className="toast__icon" aria-hidden="true">
        <CheckIcon size={15} />
      </span>
      <span className="toast__message">{toast.message}</span>
      <button
        type="button"
        className="toast__action"
        onClick={() => {
          dismissRef.current();
          viewBagRef.current();
        }}
      >
        {t('View bag', 'اعرض السلة')}
        <ArrowRightIcon size={14} />
      </button>
    </div>,
    document.body,
  );
}
