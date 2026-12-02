import { t } from '../../lib/i18n';
import { TrashIcon } from '../Icons';

interface RowDeleteControlProps {
  pending: boolean;
  onRequest: () => void;
  onCancel: () => void;
  onConfirm: () => void;
  requestLabel: string;
  requestTitle: string;
}

/**
 * Single-row delete affordance shared by the item and category lists: a trash
 * button that swaps to an inline confirm/cancel pair.
 */
export function RowDeleteControl({
  pending,
  onRequest,
  onCancel,
  onConfirm,
  requestLabel,
  requestTitle,
}: RowDeleteControlProps) {
  if (!pending) {
    return (
      <button
        type="button"
        className="menu-editor__row-delete"
        onClick={onRequest}
        aria-label={requestLabel}
        title={requestTitle}
      >
        <TrashIcon size={16} />
      </button>
    );
  }

  return (
    <span className="menu-editor__confirm">
      <button
        type="button"
        className="menu-editor__mini menu-editor__mini--danger"
        onClick={onConfirm}
      >
        {t('Delete', 'حذف')}
      </button>
      <button
        type="button"
        className="menu-editor__mini"
        onClick={onCancel}
      >
        {t('Cancel', 'إلغاء')}
      </button>
    </span>
  );
}
