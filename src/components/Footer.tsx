import { memo } from 'react';
import { useMenuEditor } from '../context/MenuEditorContext';
import type { CategoryId } from '../data/menu';
import { INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_URL } from '../lib/constants';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import {
  ArrowRightIcon,
  ClockIcon,
  InstagramIcon,
  MapPinIcon,
  TikTokIcon,
  WhatsAppIcon,
} from './Icons';
import { Logo } from './Logo';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
  onOrder: () => void;
}

const YEAR = new Date().getFullYear();

export const Footer = memo(function Footer({ onSelectCategory, onOrder }: FooterProps) {
  const { lang } = useLanguage();
  const { categories } = useMenuEditor();

  return (
    <footer className="site-footer" id="visit">
      <div className="shell">
        <div className="site-footer__cta">
          <div>
            <p className="eyebrow">{t('Visit us', 'زرنا')}</p>
            <h2 className="section-title">{t('See you in Salmiya.', 'نشوفك في السالميه')}</h2>
          </div>
          <div className="site-footer__cta-actions">
            <p>{t('Delivery or pickup. Open daily, 7am–11pm.', 'توصيل أو استلام. مفتوح يومياً، 7 صباحاً – 11 مساءً.')}</p>
            <button type="button" className="button button--primary" onClick={onOrder}>
              {t('Order now', 'اطلب الآن')}
              <ArrowRightIcon size={17} />
            </button>
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Logo compact />
            <p>{t('Pastries, cakes and coffee in Salmiya.', 'معجنات وكعكة وقهوة في السالميه.')}</p>
            <nav className="footer-socials" aria-label={t('Social media', 'وسائل التواصل')}>
              <span className="footer-socials__label">{t('Follow us', 'تابعنا')}</span>
              <div className="footer-socials__buttons">
                <a
                  className="social-button social-button--instagram"
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('Pistachio on Instagram', 'Pistachio على انستغرام')}
                  title={t('Instagram', 'انستغرام')}
                >
                  <InstagramIcon size={18} />
                </a>
                <a
                  className="social-button social-button--whatsapp"
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('Chat with Pistachio on WhatsApp', 'دردشة مع Pistachio على واتساب')}
                  title={t('WhatsApp', 'واتساب')}
                >
                  <WhatsAppIcon size={19} />
                </a>
                <a
                  className="social-button social-button--tiktok"
                  href={TIKTOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('Pistachio on TikTok', 'Pistachio على تيك توك')}
                  title={t('TikTok', 'تيك توك')}
                >
                  <TikTokIcon size={19} />
                </a>
              </div>
            </nav>
          </div>

          <div className="footer-column">
            <h3>{t('Browse', 'تصفح')}</h3>
            <ul>
              {categories.map((category) => (
                <li key={category.id}>
                  <button type="button" onClick={() => onSelectCategory(category.id)}>
                    {lang === 'ar' ? category.label.ar : category.label.en}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-column">
            <h3>{t('Visit', 'زيارة')}</h3>
            <ul className="footer-column__details">
              <li>
                <MapPinIcon size={16} />
                <span>{t('Salmiya, Kuwait', 'السالمية، الكويت')}</span>
              </li>
              <li>
                <ClockIcon size={16} />
                <span>{t('Every day', 'يومياً')}<br />{t('7:00 am — 11:00 pm', '7:00 صباحاً — 11:00 مساءً')}</span>
              </li>
            </ul>
            <a
              className="footer-column__link"
              href="https://www.google.com/maps/search/?api=1&query=Salmiya%2C+Kuwait"
              target="_blank"
              rel="noreferrer"
            >
              {t('Get directions', 'احصل على الاتجاهات')}
              <ArrowRightIcon size={14} />
            </a>
          </div>

          <div className="footer-column footer-column--note">
            <h3>{t('Good to know', 'من المفيد معرفته')}</h3>
            <p>{t('Free delivery over 15 KD. Pickup is free.', 'توصيل مجاني فوق 15 د.ك. الاستلام مجاني.')}</p>
            <p>{t('Allergies? Add a note at checkout.', 'حساسية؟ أضف ملاحظة عند الدفع.')}</p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>© {YEAR} {t('Pistachio Patisserie & Kitchen', 'Pistachio Patisserie & Kitchen')}</p>
          <a href="#top">{t('Back to top ↑', 'أعلى ↑')}</a>
        </div>
      </div>
    </footer>
  );
});
