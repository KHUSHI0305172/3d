'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
const AuthModal = dynamic(() => import('./AuthModal')); // loaded only when someone opens login

const Ctx = createContext({ user: undefined, openAuth: () => {}, logout: () => {}, setUser: () => {} });
export const useAuth = () => useContext(Ctx);

// Holds the logged-in user for the whole site and opens the login/register popup on demand.
export default function AuthProvider({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(undefined); // undefined = loading, null = logged out
  const [modal, setModal] = useState(null);
  const cb = useRef(null);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json()).then((d) => setUser(d.user)).catch(() => setUser(null));
  }, [path]);

  const openAuth = useCallback((o = {}) => { cb.current = o.onSuccess || null; setModal({ mode: o.mode || 'login', reason: o.reason || '' }); }, []);
  const close = useCallback(() => setModal(null), []);
  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null); router.push('/'); router.refresh();
  }, [router]);
  const done = (u) => {
    setUser(u); setModal(null);
    const f = cb.current; cb.current = null;
    router.refresh(); // server components pick up the new session; client state (uploaded parts) is kept
    if (f) f(u);
  };

  return (
    <Ctx.Provider value={{ user, setUser, openAuth, logout }}>
      {children}
      {modal && <AuthModal mode={modal.mode} reason={modal.reason} onClose={close} onDone={done} />}
    </Ctx.Provider>
  );
}
