'use client';
import { useState, useRef, useEffect, useId, useCallback } from 'react';
import { createPortal } from 'react-dom';

// Custom dropdown (replaces the browser's native <select> list so it can use the site's teal style
// and rounded corners). options: ['A','B'] or [['value','Label'], ...] or [{ value, label }]
const norm = (o) => (Array.isArray(o) ? { value: o[0], label: o[1] } : typeof o === 'object' ? o : { value: o, label: o });

export default function Select({ value, onChange, options, ariaLabel, className = '', chevron = true, suffix = '' }) {
  const opts = options.map(norm);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const [act, setAct] = useState(0);
  const btn = useRef(null);
  const list = useRef(null);
  const id = useId();
  const same = (a, b) => String(a) === String(b);
  const cur = opts.find((o) => same(o.value, value)) || opts[0];

  const place = useCallback(() => {
    const r = btn.current.getBoundingClientRect();
    const w = Math.max(r.width, 190);
    const maxH = 280;
    const below = window.innerHeight - r.bottom - 12;
    const up = below < Math.min(maxH, opts.length * 44 + 12) && r.top > below;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    setPos({
      left, width: w, maxHeight: Math.min(maxH, Math.max(140, up ? r.top - 16 : below)),
      ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
    });
  }, [opts.length]);

  const openList = () => { setAct(Math.max(0, opts.findIndex((o) => same(o.value, cur.value)))); place(); setOpen(true); };
  const close = (focus) => { setOpen(false); if (focus) btn.current?.focus(); };
  const pick = (o) => { onChange(o.value); close(true); };

  useEffect(() => {
    if (!open) return;
    const down = (e) => { if (!btn.current?.contains(e.target) && !list.current?.contains(e.target)) close(false); };
    const scroll = (e) => { if (!list.current?.contains(e.target)) close(false); };
    const rs = () => close(false);
    document.addEventListener('mousedown', down);
    document.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', rs);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('touchstart', down);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', rs);
    };
  }, [open]);

  useEffect(() => { // keep the highlighted option visible
    if (open) list.current?.querySelector('[data-act="1"]')?.scrollIntoView({ block: 'nearest' });
  }, [act, open]);

  const key = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openList(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setAct((a) => Math.min(opts.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setAct(0); }
    else if (e.key === 'End') { e.preventDefault(); setAct(opts.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(opts[act]); }
    else if (e.key === 'Tab') close(false);
  };

  return (
    <>
      <button
        type="button" ref={btn} className={`sel-btn ${open ? 'open' : ''} ${className}`}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={ariaLabel}
        onClick={() => (open ? close(false) : openList())} onKeyDown={key}
      >
        <span className="sel-val">{cur?.label}{suffix}</span>
        {chevron && (
          <svg className="sel-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        )}
      </button>
      {open && pos && createPortal(
        <ul id={id} ref={list} role="listbox" className="sel-list" style={pos} onKeyDown={key}>
          {opts.map((o, i) => (
            <li
              key={String(o.value)} role="option" aria-selected={same(o.value, cur.value)}
              data-act={i === act ? '1' : '0'}
              className={`sel-opt${same(o.value, cur.value) ? ' on' : ''}${i === act ? ' act' : ''}`}
              onMouseEnter={() => setAct(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}
            >
              {o.label}{suffix}
            </li>
          ))}
        </ul>,
        document.body
      )}
    </>
  );
}
