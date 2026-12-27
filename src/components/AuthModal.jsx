'use client';
import { useEffect, useRef, useState } from 'react';

const REASON = {
  save: 'Login or register to save your quotation. Your uploaded parts and options will stay here.',
  send: 'Login or register to request your quotation. Your uploaded parts and options will stay here.',
};

// Login / register popup. It does not change the page, so nothing the visitor entered is lost.
export default function AuthModal({ mode: m0 = 'login', reason = '', onClose, onDone }) {
  const [mode, setMode] = useState(m0);
  const reg = mode === 'register';
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const first = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [onClose]);
  useEffect(() => { first.current && first.current.focus(); }, [mode]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (reg && f.password !== f.confirm) return setErr('Passwords do not match.');
    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${reg ? 'register' : 'login'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reg ? f : { email: f.email, password: f.password }),
      });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || 'Something went wrong.'); setBusy(false); return; }
      onDone(d.user);
    } catch {
      setErr('Network error. Please try again.'); setBusy(false);
    }
  };

  return (
    <div className="mdl" onClick={onClose}>
      <div className="am-in" role="dialog" aria-modal="true" aria-label="Login or register" onClick={(e) => e.stopPropagation()}>
        <button className="am-x" onClick={onClose} aria-label="Close">✕</button>
        <img className="am-logo" src="/logo-mark.png" alt="" />
        <h2>{reg ? 'Create your account' : 'Welcome back'}</h2>
        <p className="am-sub">{REASON[reason] || 'Login or register to continue with your quotation.'}</p>
        <div className="am-tabs">
          <button type="button" className={!reg ? 'on' : ''} onClick={() => { setMode('login'); setErr(''); }}>Login</button>
          <button type="button" className={reg ? 'on' : ''} onClick={() => { setMode('register'); setErr(''); }}>Register</button>
        </div>
        <form onSubmit={submit} className="am-form">
          {reg && <input ref={first} placeholder="Full name" required autoComplete="name" value={f.name} onChange={set('name')} />}
          <input ref={reg ? null : first} type="email" placeholder="Email address" required autoComplete="email" value={f.email} onChange={set('email')} />
          {reg && <input placeholder="Phone number" required inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} />}
          <div className="pw">
            <input type={show ? 'text' : 'password'} placeholder={reg ? 'Password (min 8 characters)' : 'Password'} required
              autoComplete={reg ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
          {reg && <input type={show ? 'text' : 'password'} placeholder="Confirm password" required autoComplete="new-password" value={f.confirm} onChange={set('confirm')} />}
          {err && <div className="qerr" role="alert">{err}</div>}
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Create account & continue' : 'Login & continue'}</button>
        </form>
      </div>
    </div>
  );
}
