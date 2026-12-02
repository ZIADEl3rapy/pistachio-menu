import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { AdminProvider } from './context/AdminContext';
import { MenuEditorProvider } from './context/MenuEditorContext';
import './styles/tailwind.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/menu.css';
import './styles/overlays.css';
import './styles/editor.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element was not found.');

createRoot(root).render(
  <StrictMode>
    <LanguageProvider>
      <AdminProvider>
        <MenuEditorProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </MenuEditorProvider>
      </AdminProvider>
    </LanguageProvider>
  </StrictMode>,
);
