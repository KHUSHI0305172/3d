'use client';
import { useEffect, useRef, useState } from 'react';
import Select from './Select';

const P = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  sliders: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
  chev: <path d="M6 9l6 6 6-6" />,
  cube: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9" /></>,
  cubes: <><path d="M8 3l3.5 2v4L8 11 4.5 9V5z" /><path d="M16 11l3.5 2v4L16 19l-3.5-2v-4z" /><path d="M8 13l3.5 2v4L8 21l-3.5-2v-4z" /></>,
  gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M5 12v8h14v-8M12 8C9 8 7 7 7 5.5S10 4 12 8c2-4 5-3 5-2.5S15 8 12 8z" /></>,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  spool: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" /><path d="M12 3v3M12 18v3" /></>,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  save: <path d="M6 3h12v18l-6-4-6 4z" />,
  send: <path d="M3 11l18-8-8 18-2-8z" />,
  building: <><path d="M4 21V8l8-5 8 5v13z" /><path d="M9 21v-6h6v6M9 11h.01M15 11h.01" /></>,
  sort: <path d="M8 5v14M5 16l3 3 3-3M16 19V5M13 8l3-3 3 3" />,
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
};
export const Ic = ({ n, s = 20 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
);

// One filter bar used on every listing page: title + count, search + Filters, category pills, status + sort.
export default function FilterBar({
  title, subtitle, count, countLabel,
  showSearch = true, q = '', onQ, placeholder = 'Search...', actions,
  panel, extra = 0,                      // panel: content shown when "Filters" is open, extra: how many filters are on
  onFiltersClick,                        // optional: return true to handle the click yourself (e.g. open a sidebar on mobile)
  pills, active, onPick,
  sub,
  status, filtered = false, onClear,
  showSort = true, sort, onSort, sortOptions = [],
}) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') setOpen(false); if (e.type === 'mousedown' && box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); document.addEventListener('keydown', h);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', h); };
  }, []);
  const hasPanel = panel !== undefined && panel !== null;

  return (
    <div className="pf" ref={box}>
      <div className="pf-top">
        <div className="pf-title"><i /><div><h2>{title}</h2><p>{subtitle}</p></div></div>
        <div className="pf-count"><Ic n="cube" s={22} />{count} {countLabel}</div>
      </div>

      {showSearch && (
        <div className="pf-row">
          <label className="pf-search">
            <Ic n="search" s={22} />
            <input placeholder={placeholder} value={q} onChange={(e) => onQ(e.target.value)} aria-label={placeholder.replace('...', '')} />
          </label>
          {actions}
          {hasPanel && (
            <button className={'pf-fbtn' + (open || extra ? ' on' : '')} onClick={() => { if (!(onFiltersClick && onFiltersClick())) setOpen(!open); }} aria-expanded={open}>
              <Ic n="sliders" />Filters{extra > 0 && <em>{extra}</em>}<span className={'pf-ch' + (open ? ' up' : '')}><Ic n="chev" s={18} /></span>
            </button>
          )}
        </div>
      )}
      {open && hasPanel && showSearch && <div className="pf-panel free"><div className="pf-sh"><b>Filters</b><button onClick={() => setOpen(false)}>Done</button></div>{panel}</div>}

      {pills && (
        <div className={'pf-cats' + (pills.length <= 2 ? ' two' : '')} role="tablist">
          {pills.map((p) => (
            <button key={p.key} role="tab" aria-selected={active === p.key} className={'pf-pill' + (active === p.key ? ' on' : '')} onClick={() => onPick(p.key)}><Ic n={p.icon} />{p.label}</button>
          ))}
        </div>
      )}
      {sub}

      <div className="pf-foot">
        <div className="pf-status"><span><Ic n="check" s={14} /></span>
          {status}{filtered && onClear && <> <button onClick={onClear}>Clear all</button></>}
        </div>
        {showSort && (
          <label className="pf-sort"><b>Sort By:</b>
            <span className="pf-sel"><Ic n="sort" s={18} />
              <Select value={sort} onChange={onSort} options={sortOptions} ariaLabel="Sort" chevron={false} />
              <span className="pf-ch"><Ic n="chev" s={18} /></span>
            </span>
          </label>
        )}
      </div>
    </div>
  );
}
