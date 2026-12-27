'use client';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import FilterBar from './FilterBar';
import { projects, projectCats } from '@/data/projects';
import { waLink } from '@/data/site';

const CAT = Object.fromEntries(projectCats);
const ICONS = { all: 'cube', model: 'cubes', figure: 'gift', part: 'gear', special: 'sparkle' };
const PILLS = projectCats.map(([key, label]) => ({ key, label: key === 'all' ? 'All Projects' : label, icon: ICONS[key] || 'cube' }));
const SORTS = [['feat', 'Featured'], ['photos', 'Most photos'], ['az', 'Name A–Z']];
const PHOTOS = [['any', 'Any'], ['2', '2 or more'], ['4', '4 or more']];

const PER = 6; // projects per page
const pageNums = (cur, n) => {
  const set = [...new Set([1, cur - 1, cur, cur + 1, n].filter((x) => x >= 1 && x <= n))].sort((a, b) => a - b);
  return set.flatMap((x, i) => (i && x - set[i - 1] > 1 ? ['…' + x, x] : [x]));
};

export default function Gallery() {
  const [f, setF] = useState('all');
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q);
  const [sort, setSort] = useState('feat');
  const [ph, setPh] = useState('any');
  const [open, setOpen] = useState(null); // { p: project, i: photo index }
  const [page, setPage] = useState(1);
  const top = useRef(null);

  const list = useMemo(() => {
    const needle = dq.trim().toLowerCase();
    const out = projects.filter((p) => (f === 'all' || p.cat === f) && (ph === 'any' || p.photos.length >= Number(ph))
      && (!needle || `${p.title} ${p.desc} ${CAT[p.cat]}`.toLowerCase().includes(needle)));
    const by = { photos: (a, b) => b.photos.length - a.photos.length, az: (a, b) => a.title.localeCompare(b.title) }[sort];
    return by ? [...out].sort(by) : out;
  }, [f, dq, sort, ph]);
  useEffect(() => { setPage(1); }, [f, dq, sort, ph]);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PER, cur * PER);
  const go = (n) => { setPage(n); top.current && top.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const extra = ph !== 'any' ? 1 : 0;
  const filtered = f !== 'all' || !!q.trim() || extra > 0;
  const clear = () => { setF('all'); setQ(''); setPh('any'); };

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d) => setOpen((o) => (o ? { ...o, i: (o.i + d + o.p.photos.length) % o.p.photos.length } : o)), []);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [open, close, step]);

  return (
    <section style={{ paddingTop: 50 }}>
      <div className="wrap">
        <FilterBar
          title="Explore Our Projects" subtitle="Real 3D printed projects made at Aqua 3D" count={projects.length} countLabel="Projects"
          q={q} onQ={setQ} placeholder="Search projects..."
          panel={(
            <div><h5>Photos</h5>
              <div className="pf-opts">{PHOTOS.map(([k, l]) => <button key={k} className={ph === k ? 'on' : ''} onClick={() => setPh(k)}>{l}</button>)}</div>
            </div>
          )}
          extra={extra}
          pills={PILLS} active={f} onPick={setF}
          status={filtered ? <>Showing <b>{list.length}</b> of {projects.length} projects</> : 'Showing all projects'}
          filtered={filtered} onClear={clear}
          sort={sort} onSort={setSort} sortOptions={SORTS}
        />

        {list.length ? (
          <div className="pj" ref={top} style={{ marginTop: 30 }}>
            {shown.map((p) => (
              <article key={p.slug} className="pjc" tabIndex={0} onClick={() => setOpen({ p, i: 0 })} onKeyDown={(e) => e.key === 'Enter' && setOpen({ p, i: 0 })}>
                <div className="pjc-img">
                  <img src={p.photos[0].thumb} alt={p.title} loading="lazy" decoding="async" />
                  <span className="pjc-n">📷 {p.photos.length}</span>
                  <span className="pjc-v">View photos</span>
                </div>
                <div className="pjc-b">
                  <span className="gt-cat dark">{CAT[p.cat]}</span>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mx-empty" style={{ marginTop: 30 }}><b>No projects match your search.</b><p>Try another word or clear the filters.</p><button className="btn" onClick={clear}>Clear all</button></div>
        )}

        {pages > 1 && (
          <nav className="pgn" aria-label="Pagination">
            <button disabled={cur === 1} onClick={() => go(cur - 1)} aria-label="Previous page">‹ Prev</button>
            {pageNums(cur, pages).map((x) => (typeof x === 'string'
              ? <span key={x} className="pgn-d">…</span>
              : <button key={x} className={x === cur ? 'on' : ''} aria-current={x === cur ? 'page' : undefined} onClick={() => go(x)}>{x}</button>))}
            <button disabled={cur === pages} onClick={() => go(cur + 1)} aria-label="Next page">Next ›</button>
          </nav>
        )}
        {list.length > 0 && <p className="pgn-i">Showing {(cur - 1) * PER + 1}–{Math.min(cur * PER, list.length)} of {list.length} projects</p>}
      </div>

      {open && (() => {
        const { p, i } = open, n = p.photos.length;
        return (
          <div className="lb" onClick={close}>
            <div className="lb-in" onClick={(e) => e.stopPropagation()}>
              <button className="lb-x" onClick={close} aria-label="Close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
              <div className="lb-main">
                <img className="lb-bg" src={p.photos[i].src} alt="" aria-hidden="true" />
                <img className="lb-img" src={p.photos[i].src} alt={`${p.title} photo ${i + 1}`} />
                <span className="lb-c">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 9" /></svg>
                  {i + 1} / {n}
                </span>
                {n > 1 && (
                  <div className="lb-nav">
                    <button className="lb-n prev" onClick={() => step(-1)} aria-label="Previous photo">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
                    </button>
                    <button className="lb-n next" onClick={() => step(1)} aria-label="Next photo">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
                    </button>
                  </div>
                )}
              </div>
              <div className="lb-side">
                <span className="lb-cat">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l9 5v10l-9 5-9-5V7l9-5zm0 2.3L5.6 7.9 12 11.5l6.4-3.6L12 4.3zM5 9.6v6.2l6 3.4v-6.2L5 9.6zm14 0l-6 3.4v6.2l6-3.4V9.6z" /></svg>
                  {CAT[p.cat]}
                </span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
                <div className="lb-th">
                  {p.photos.map((x, k) => (
                    <button key={x.thumb} className={k === i ? 'on' : ''} onClick={() => setOpen({ p, i: k })} aria-label={`Photo ${k + 1}`}>
                      <img src={x.thumb} alt="" />
                      {k === i && (
                        <span className="lb-ck"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="lb-cta">
                  <Link className="btn lb-req" href="/quote">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21.5 3.2L2.9 10.4c-.8.3-.8 1.4 0 1.7l4.7 1.8 1.8 5.4c.2.7 1.1.9 1.6.3l2.6-2.8 4.6 3.4c.6.4 1.4.1 1.6-.6L22.9 4.4c.2-.9-.6-1.5-1.4-1.2zM9.2 13.3l9.1-6.2-7.2 7.4-.4 3-1.5-4.2z" /></svg>
                    <span>Request a similar project</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
                  </Link>
                  <a className="btn ghost lb-wa" href={waLink(`Hi, I want a project similar to: ${p.title}`)} target="_blank" rel="noopener noreferrer">
                    <svg width="22" height="22" viewBox="0 0 24 24" style={{ color: '#25d366' }}><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z" fill="currentColor" /></svg>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
