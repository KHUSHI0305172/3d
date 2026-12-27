'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Select from './Select';
import { prints, waLink, fdmColours } from '@/data/site';

const CATS = [['all', 'All Products', 'cube'], ['gift', 'Gifts', 'gift'], ['part', 'Spare Parts', 'gear'], ['prototype', 'Prototypes', 'box'], ['model', 'Models', 'cubes']];
const NAME = Object.fromEntries(CATS.map(([k, l]) => [k, l]));
const SORTS = [['feat', 'Featured'], ['az', 'Name A–Z'], ['ts', 'Print time: Short to Long'], ['tl', 'Print time: Long to Short']];
const TIMES = [['any', 'Any'], ['s', 'Under 4 hours'], ['m', '4 – 8 hours'], ['l', 'Over 8 hours']];
const DOTS = fdmColours.groups[0].items.slice(0, 7).map((x) => x[1]);
const FEATURES = [['🧍', 'Single-piece and bulk orders'], ['🧪', 'Multiple material options'], ['🛠️', 'Custom part manufacturing']];

const P = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  sliders: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
  chev: <path d="M6 9l6 6 6-6" />,
  cube: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9" /></>,
  box: <><path d="M4 8l8-4 8 4v8l-8 4-8-4z" /><path d="M4 8l8 4 8-4M12 12v8" /></>,
  gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M5 12v8h14v-8M12 8C9 8 7 7 7 5.5S10 4 12 8c2-4 5-3 5-2.5S15 8 12 8z" /></>,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  cubes: <><path d="M8 3l3.5 2v4L8 11 4.5 9V5z" /><path d="M16 11l3.5 2v4L16 19l-3.5-2v-4z" /><path d="M8 13l3.5 2v4L8 21l-3.5-2v-4z" /></>,
  sort: <path d="M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3" />,
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
};
const Ic = ({ n, s = 20 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);
const mins = (t) => { const h = /(\d+)h/.exec(t), m = /(\d+)m/.exec(t); return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0); };
const MATS = [...new Set(prints.map((p) => p.tags[0]))];

export default function ProductsStore() {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('feat');
  const [mats, setMats] = useState([]);
  const [time, setTime] = useState('any');
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') setOpen(false); if (e.type === 'mousedown' && box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); document.addEventListener('keydown', h);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', h); };
  }, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = prints.filter((p) => {
      const t = mins(p.time);
      return (cat === 'all' || p.cat === cat)
        && (!mats.length || mats.includes(p.tags[0]))
        && (time === 'any' || (time === 's' && t < 240) || (time === 'm' && t >= 240 && t <= 480) || (time === 'l' && t > 480))
        && (!needle || `${p.title} ${p.desc} ${p.tags.join(' ')} ${NAME[p.cat]}`.toLowerCase().includes(needle));
    });
    const by = { az: (a, b) => a.title.localeCompare(b.title), ts: (a, b) => mins(a.time) - mins(b.time), tl: (a, b) => mins(b.time) - mins(a.time) }[sort];
    return by ? [...out].sort(by) : out;
  }, [cat, q, mats, time, sort]);

  const extra = mats.length + (time !== 'any' ? 1 : 0);
  const filtered = cat !== 'all' || q.trim() || extra > 0;
  const clear = () => { setCat('all'); setQ(''); setMats([]); setTime('any'); };

  return (
    <section style={{ paddingTop: 50 }}>
      <div className="wrap">
        <div className="pf" ref={box}>
          <div className="pf-top">
            <div className="pf-title"><i /><div><h2>Explore Our Products</h2><p>Find the perfect 3D printed product for your needs</p></div></div>
            <div className="pf-count"><Ic n="cube" s={22} />{prints.length} Products</div>
          </div>

          <div className="pf-row">
            <label className="pf-search">
              <Ic n="search" s={22} />
              <input placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
            </label>
            <button className={'pf-fbtn' + (open || extra ? ' on' : '')} onClick={() => setOpen(!open)} aria-expanded={open}>
              <Ic n="sliders" />Filters{extra > 0 && <em>{extra}</em>}<span className={'pf-ch' + (open ? ' up' : '')}><Ic n="chev" s={18} /></span>
            </button>
          </div>

          {open && (
            <div className="pf-panel">
              <div><h5>Material</h5>
                {MATS.map((m) => (
                  <label key={m} className={'ck' + (mats.includes(m) ? ' on' : '')}>
                    <input type="checkbox" checked={mats.includes(m)} onChange={() => setMats(mats.includes(m) ? mats.filter((x) => x !== m) : [...mats, m])} /><i />{m}
                    <em>({prints.filter((p) => p.tags[0] === m).length})</em>
                  </label>
                ))}
              </div>
              <div><h5>Print time</h5>
                <div className="pf-opts">{TIMES.map(([k, l]) => <button key={k} className={time === k ? 'on' : ''} onClick={() => setTime(k)}>{l}</button>)}</div>
              </div>
              <button className="pf-clear" onClick={() => { setMats([]); setTime('any'); }}>↻ Clear filters</button>
            </div>
          )}

          <div className="pf-cats" role="tablist">
            {CATS.map(([k, l, ic]) => (
              <button key={k} role="tab" aria-selected={cat === k} className={'pf-pill' + (cat === k ? ' on' : '')} onClick={() => setCat(k)}><Ic n={ic} />{l}</button>
            ))}
          </div>

          <div className="pf-foot">
            <div className="pf-status"><span><Ic n="check" s={14} /></span>
              {filtered ? <>Showing <b>{list.length}</b> of {prints.length} products <button onClick={clear}>Clear all</button></> : 'Showing all products'}
            </div>
            <label className="pf-sort"><b>Sort By:</b>
              <span className="pf-sel"><Ic n="sort" s={18} />
                <Select value={sort} onChange={setSort} options={SORTS} ariaLabel="Sort products" chevron={false} />
                <span className="pf-ch"><Ic n="chev" s={18} /></span>
              </span>
            </label>
          </div>
        </div>

        {list.length ? (
          <div className="pgrid" style={{ marginTop: 30 }}>
            {list.map((p) => (
              <article className="pd" key={p.title}>
                <div className="pd-img" style={{ background: `linear-gradient(135deg,${p.bg})` }}>
                  <span className="pd-badge">Customizable</span>
                  <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: p.svg }} />
                </div>
                <div className="pd-body">
                  <span className="pd-cat">{NAME[p.cat]}</span>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <div className="chips">{p.tags.map((t) => <span key={t}>{t}</span>)}<span>⏱ {p.time}</span></div>
                  <div className="cdots">{DOTS.map((c, i) => <i key={i} style={{ background: c }} />)}<small>+ more colours</small></div>
                  <div className="pd-foot">
                    <div><small>Price</small><b>On request</b></div>
                    <div className="pd-btns">
                      <Link className="btn ghost sm" href="/quote">Customize</Link>
                      <a className="btn sm" href={waLink(`Hi, I want to order: ${p.title}`)} target="_blank" rel="noopener noreferrer">Enquire</a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mx-empty" style={{ marginTop: 30 }}><b>No products match your search.</b><p>Try a different word or clear the filters.</p><button className="btn" onClick={clear}>Clear all</button></div>
        )}

        <div className="fs" style={{ marginTop: 40, marginBottom: 0 }}>
          {FEATURES.map(([ic, t]) => <div key={t}><span>{ic}</span>{t}</div>)}
        </div>
      </div>
    </section>
  );
}
