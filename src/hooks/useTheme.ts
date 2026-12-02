import { useCallback, useEffect, useState } from 'react';
import { THEME_STORAGE_KEY } from '../lib/constants';

export type Theme = 'light' | 'dark';

function getCurrentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/**
 * Keeps the pre-paint theme decision in sync with the React UI.
 * The short-lived `theme-transitioning` class lets CSS animate only colour
 * properties while the theme mutates, then removes itself so transforms and
 * hover interactions keep their own timings.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getCurrentTheme);

  useEffect(() => {
    const root = document.documentElement;
    let transitionTimer: number | undefined;

    root.classList.add('theme-transitioning');
    // Ensure the browser has a transition available before the attribute
    // changes, without animating layout.
    void root.offsetWidth;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;

    const meta = document.getElementById('theme-color');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#1a1d1a' : '#fafafa');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Private browsing can disable storage; the in-memory theme still works.
    }

    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 460);

    return () => {
      window.clearTimeout(transitionTimer);
      root.classList.remove('theme-transitioning');
    };
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
