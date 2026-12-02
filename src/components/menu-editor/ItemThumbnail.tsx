import type { MenuItemView } from '../../context/MenuEditorContext';
import { itemThumbnail } from './view';

export function ItemThumbnail({ item, label }: { item: MenuItemView; label: string }) {
  const thumbnail = itemThumbnail(item);
  return (
    <span className="menu-editor__thumb" aria-hidden="true">
      {thumbnail
        ? <img src={thumbnail} alt="" loading="lazy" />
        : <span>{label.slice(0, 1)}</span>}
    </span>
  );
}
