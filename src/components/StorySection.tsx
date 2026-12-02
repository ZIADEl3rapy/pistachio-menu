import { memo } from 'react';
import { CoffeeIcon, CroissantIcon, LeafIcon } from './Icons';
import { ResponsivePicture } from './ResponsivePicture';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';

interface StorySectionProps {
  onBrowseMenu: () => void;
}

export const StorySection = memo(function StorySection({ onBrowseMenu }: StorySectionProps) {
  useLanguage();
  return (
    <section className="story-section" id="story" aria-labelledby="story-title">
      <div className="shell story-section__inner">
        <div className="story-media">
          <ResponsivePicture
            base="/images/story/story-cafe"
            alt={t("Friends bringing their coffee cups together above a cafe table.", "أصدقاء يجمعون أكواب قهوتهم فوق طاولة مقهى.")}
            widths={[480, 800, 1100]}
            sizes="(max-width: 900px) calc(100vw - 2.5rem), 45vw"
            width={1100}
            height={825}
            className="story-media__picture"
          />
          <div className="story-media__note">
            <span className="story-media__note-label">{t('Out of the oven', 'من الفرن')}</span>
            <strong>{t('6:30 am daily', '6:30 صباحاً يومياً')}</strong>
          </div>
        </div>

        <div className="story-copy">
          <p className="eyebrow eyebrow--light">{t('Since 2019', 'منذ 2019')}</p>
          <h2 className="section-title section-title--light" id="story-title">
            {t('Baked here.', 'مخبوز هنا.')}
            <em>{t('Every morning.', 'كل صباح.')}</em>
          </h2>
          <p>{t('Small-batch pastries, cakes and coffee in Salmiya.', 'معجنات وكعكات وقهوة بكميات صغيرة في السالميه.')}</p>

          <ul className="story-values">
            <li>
              <span className="story-values__icon"><CroissantIcon size={18} /></span>
              <strong>{t('Baked daily', 'مخبوز يومياً')}</strong>
            </li>
            <li>
              <span className="story-values__icon"><CoffeeIcon size={18} /></span>
              <strong>{t('House-roasted', 'محمص في البيت')}</strong>
            </li>
            <li>
              <span className="story-values__icon"><LeafIcon size={18} /></span>
              <strong>{t('Seasonal menu', 'قائمة موسمية')}</strong>
            </li>
          </ul>

          <button type="button" className="button button--light" onClick={onBrowseMenu}>
            {t('View menu', 'عرض القائمة')}
          </button>
        </div>
      </div>
    </section>
  );
});
