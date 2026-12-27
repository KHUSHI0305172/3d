'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';

// Footer link: "My Quotes" when logged in, otherwise opens the login/register popup.
export default function AccountLink() {
  const { user, openAuth } = useAuth();
  if (user) return <Link href="/account/quotes">My Quotes</Link>;
  return <button type="button" className="flink" onClick={() => openAuth({ mode: 'login' })}>Login / Register</button>;
}
