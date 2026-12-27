'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { navLinks } from '@/data/site';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  // On phones the menu links are hidden, so Next.js does not prefetch them. Do it ourselves once the page is idle,
  // so every menu click opens instantly from the already-downloaded page.
  useEffect(() => {
    const go = () => [...navLinks.map(([, h]) => h), '/quote'].forEach((h) => router.prefetch(h));
    const id = 'requestIdleCallback' in window ? window.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 600);
    return () => ('cancelIdleCallback' in window ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, [router]);
  const { user, logout } = useAuth(); // undefined = loading, null = logged out
  const [menu, setMenu] = useState(false);
  const out = async () => { setMenu(false); setOpen(false); await logout(); };
  return (
    <header className="nav">
      <div className="wrap">
        <Link className="logo" href="/" aria-label="Aqua 3D">
          <img className="mk" src="/logo-mark.png" alt="" />
          <img className="wd" src="/logo-word.png" alt="Aqua 3D" />
        </Link>
        <nav className={'links' + (open ? ' open' : '')} onClick={(e) => e.target.tagName === 'A' && setOpen(false)}>
          {navLinks.filter(([, href]) => href !== '/').map(([label, href]) => (
            <Link key={href} href={href} className={path === href ? 'act' : ''}>{label}</Link>
          ))}
          {user === undefined ? null : user ? (
            <div className="um">
              <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu}>
                <span className="uav">{user.name.trim()[0].toUpperCase()}</span>{user.name.split(' ')[0]}
              </button>
              {menu && (
                <div className="umd">
                  <b>{user.name}</b><small>{user.email}</small>
                  <Link href="/quote">New quotation</Link>
                  <Link href="/account/quotes">My Quotes</Link>
                  <button type="button" onClick={out}>Logout</button>
                </div>
              )}
            </div>
          ) : null}
          {user && (
            <>
              <Link className="mob-only" href="/account/quotes">My Quotes</Link>
              <button type="button" className="mob-only" onClick={out}>Logout ({user.name.split(' ')[0]})</button>
            </>
          )}
          <Link className="btn" href="/quote">Get Instant Quote</Link>
        </nav>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
    </header>
  );
}
