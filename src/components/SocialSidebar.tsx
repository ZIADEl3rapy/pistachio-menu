import { memo } from 'react';
import type { ComponentType } from 'react';
import { INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_URL } from '../lib/constants';
import { t } from '../lib/i18n';
import { useLanguage } from '../context/LanguageContext';
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from './Icons';

interface SocialLink {
  label: { en: string; ar: string };
  href: string;
  icon: ComponentType<{ size?: number }>;
  /** Extra classes applied to the link surface. */
  className: string;
  /** TikTok gets a gradient rim with an inset black face. */
  insetFace?: boolean;
}

/**
 * Social links are stacked in a single fixed rail so they remain reachable at
 * any scroll position. Buttons slide left on hover/focus instead of scaling,
 * which keeps the icons crisp and the rail attached to the viewport edge.
 *
 * TikTok's gradient border is a padded wrapper rather than a `background`
 * shorthand: Tailwind's `bg-[…]` emits `background-image`, where box keywords
 * such as `padding-box` are invalid and would be dropped by the browser.
 */
const LINK_BASE_CLASS =
  'group flex h-11 w-11 items-center justify-center rounded-l-2xl transition-[transform,filter] duration-200 ease-out hover:-translate-x-1.5 hover:brightness-105 focus-visible:-translate-x-1.5 focus-visible:ring-2 focus-visible:ring-white/90 focus-visible:ring-inset focus-visible:outline-none active:translate-x-0 motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:focus-visible:translate-x-0 md:h-12 md:w-12';

const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    label: { en: 'WhatsApp', ar: 'واتساب' },
    href: WHATSAPP_URL,
    icon: WhatsAppIcon,
    className:
      'bg-[#25D366] text-white shadow-[0_6px_18px_-6px_rgba(37,211,102,0.85)]',
  },
  {
    label: { en: 'Instagram', ar: 'انستغرام' },
    href: INSTAGRAM_URL,
    icon: InstagramIcon,
    className:
      'bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] text-white shadow-[0_6px_18px_-6px_rgba(214,36,159,0.75)]',
  },
  {
    label: { en: 'TikTok', ar: 'تيك توك' },
    href: TIKTOK_URL,
    icon: TikTokIcon,
    className:
      'bg-[linear-gradient(135deg,#25F4EE_0%,#25F4EE_38%,#FE2C55_100%)] p-px text-white shadow-[0_6px_20px_-6px_rgba(254,44,85,0.65)]',
    insetFace: true,
  },
];

export const SocialSidebar = memo(function SocialSidebar() {
  const { lang } = useLanguage();

  return (
    <nav
      aria-label={t('Social media', 'وسائل التواصل')}
      className="social-sidebar fixed right-0 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-1.5 print:hidden"
    >
      {SOCIAL_LINKS.map(({ label, href, icon: Icon, className, insetFace }) => {
        const labelText = label[lang];
        return (
          <a
            key={label.en}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labelText}
            title={labelText}
            className={`${LINK_BASE_CLASS} ${className}`}
          >
            {insetFace ? (
              <span className="flex h-full w-full items-center justify-center rounded-l-[15px] bg-[#0b0b0f] transition-colors duration-200 group-hover:bg-[#131318] group-focus-visible:ring-2 group-focus-visible:ring-white/90 group-focus-visible:ring-inset">
                <Icon size={21} />
              </span>
            ) : (
              <Icon size={21} />
            )}
          </a>
        );
      })}
    </nav>
  );
});
