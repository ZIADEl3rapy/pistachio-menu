import { createContext, useContext, useState } from 'react';

const ADMIN_CONTEXT_KEY = 'pistachio-admin';

export interface AdminContextValue {
  isAdmin: boolean;
}

const AdminContext = createContext<AdminContextValue | null>(null);

function readIsAdmin(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_CONTEXT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin] = useState(readIsAdmin);

  return (
    <AdminContext.Provider value={{ isAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}