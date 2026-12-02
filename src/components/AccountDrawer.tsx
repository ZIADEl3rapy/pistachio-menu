import { useState } from 'react';
import { Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../lib/i18n';
import { createPortal } from 'react-dom';
import { useDialog } from '../hooks/useDialog';
import {
  MenuIcon,
  AppleIcon,
  GoogleIcon,
  CloseIcon,
  BagIcon,
  ClockIcon,
  UserIcon,
  ArrowRightIcon,
} from './Icons';

interface AccountDrawerProps {
  onClose: () => void;
  onOpenCart?: () => void;
  onOpenMenu?: () => void;
  onOpenOrders?: () => void;
  onLoginEmail?: () => void;
  onLoginApple?: () => void;
  onLoginGoogle?: () => void;
  onLogOut?: () => void;
}

const AUTH_KEY = 'pistachio-auth';

function readLoggedIn(): boolean {
  try {
    return window.localStorage.getItem(AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

function persistLoggedIn(loggedIn: boolean): void {
  try {
    window.localStorage.setItem(AUTH_KEY, loggedIn ? '1' : '0');
  } catch {
    // Auth is simulated; the in-memory state still updates.
  }
}

export function AccountDrawer({
  onClose,
  onOpenCart,
  onOpenMenu,
  onOpenOrders,
  onLoginEmail,
  onLoginApple,
  onLoginGoogle,
  onLogOut,
}: AccountDrawerProps) {
  useLanguage();
  const dialogRef = useDialog<HTMLDivElement>({ open: true, onClose });

  // Simulated auth persisted locally so the logged-in state survives closing
  // the drawer; replace with a real auth context in production.
  const [isLoggedIn, setIsLoggedIn] = useState(readLoggedIn);
  const userName = t('Amina Khalid', 'أمينة خالد');

  const handleLogin = (callback?: () => void) => {
    setIsLoggedIn(true);
    persistLoggedIn(true);
    callback?.();
    onClose();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    persistLoggedIn(false);
    onLogOut?.();
    onClose();
  };

  const handleNavSelect = (action?: () => void) => {
    action?.();
    onClose();
  };

  const navItems = [
    { label: t('My cart', 'سلة التسوق'), Icon: BagIcon, onSelect: () => handleNavSelect(onOpenCart) },
    { label: t('Menu', 'القائمة'), Icon: MenuIcon, onSelect: () => handleNavSelect(onOpenMenu) },
    { label: t('My orders', 'طلباتي'), Icon: ClockIcon, onSelect: () => handleNavSelect(onOpenOrders) },
  ];

  return createPortal(
    <div
      className="overlay overlay--drawer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="cart-drawer account-drawer-account"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-drawer-title"
      >
        <header className="drawer-header account-drawer-header">
          <div className="account-drawer-head">
            {isLoggedIn ? (
              <div className="account-user">
                <span className="account-avatar" aria-hidden="true">
                  <UserIcon size={22} />
                </span>
                <div>
                  <p className="eyebrow">{t('Your account', 'حسابك')}</p>
                  <h2 className="drawer-title account-heading" id="account-drawer-title">
                    {t(`Welcome, ${userName}`, `مرحباً، ${userName}`)}
                  </h2>
                </div>
              </div>
            ) : (
              <div className="account-guest">
                <p className="eyebrow">{t('Your account', 'حسابك')}</p>
                <h2 className="drawer-title account-heading" id="account-drawer-title">{t('Welcome', 'مرحباً')}</h2>
              </div>
            )}
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t('Close account', 'إغلاق الحساب')}
            data-autofocus
          >
            <CloseIcon size={20} />
          </button>
        </header>

        <div className="drawer-body account-drawer-body">
          <nav className="nav-list" aria-label={t('Account navigation', 'تنقل الحساب')}>
            <h4 className="nav-list__heading">{t('Quick links', 'روابط سريعة')}</h4>
            <ul className="nav-list__items">
              {navItems.map((item) => (
                <li key={item.label} className="nav-list__item">
                  <button
                    type="button"
                    className="nav-list__link"
                    onClick={item.onSelect}
                  >
                    <item.Icon size={18} />
                    <span className="nav-list__label">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="auth-cards">
            <button type="button" className="auth-card-btn" onClick={() => handleLogin(onLoginEmail)} aria-label={t('Continue with Email', 'متابعة بالبريد')} style={{ cursor: 'pointer' }}>
              <span className="auth-card-icon"><Mail size={20} className="w-5 h-5" /></span>
              <span className="auth-card-label">{t('Continue with Email', 'متابعة بالبريد')}</span>
            </button>
            <button type="button" className="auth-card-btn" onClick={() => handleLogin(onLoginApple)} aria-label={t('Continue with Apple', 'متابعة بأبل')} style={{ cursor: 'pointer' }}>
              <span className="auth-card-icon"><AppleIcon size={20} className="w-5 h-5" /></span>
              <span className="auth-card-label">{t('Continue with Apple', 'متابعة بأبل')}</span>
            </button>
            <button type="button" className="auth-card-btn" onClick={() => handleLogin(onLoginGoogle)} aria-label={t('Continue with Google', 'متابعة بجوجل')} style={{ cursor: 'pointer' }}>
              <span className="auth-card-icon"><GoogleIcon size={20} className="w-5 h-5" /></span>
              <span className="auth-card-label">{t('Continue with Google', 'متابعة بجوجل')}</span>
            </button>
          </div>

          <div className="account-logout-footer">
            {isLoggedIn ? (
              <button
                type="button"
                className="account-logout-btn"
                onClick={handleLogout}
                aria-label={t('Log out', 'تسجيل الخروج')}
                style={{ cursor: 'pointer' }}
              >
                <span>{t('Log Out', 'تسجيل الخروج')}</span>
              </button>
            ) : (
              <button
                type="button"
                className="auth-card-btn"
                onClick={() => handleLogin()}
                aria-label={t('Log In / Sign Up', 'تسجيل الدخول')}
                style={{ cursor: 'pointer', borderColor: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.08)' }}
              >
                <ArrowRightIcon size={20} className="w-5 h-5" />
                <span className="auth-card-label">{t('Log In / Sign Up', 'تسجيل الدخول')}</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
