'use client';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Compare from './Compare';
import Colours from './Colours';
import MaterialCard from './MaterialCard';
import MaterialTile from './MaterialTile';
import FilterBar from './FilterBar';
import {
  fdm, resin, fdmCompare, fdmGuide, fdmUses, resinCompare, resinGuide, resinUses, fdmColours, resinColours,
} from '@/data/site';
import { colourMap } from '@/lib/colours';

const FDM_NOTE = 'Note: All values are typical ranges and may vary by brand, filament grade, print settings, part design and orientation.';
const VALUE_LABELS = ['Tensile Strength', 'Flexural Strength', 'Elongation at Break', 'Heat Resistance (HDT)', 'Hardness (Shore)', 'Density'];
const VIEWS = [['cards', 'Materials'], ['cmp', 'Compare'], ['col', 'Colour Options']];
const SORTS = [['pop', 'Popular'], ['pl', 'Price: Low to High'], ['ph', 'Price: High to Low'], ['str', 'Strength'], ['heat', 'Heat resistance'], ['az', 'Name A–Z']];
const FAMILY = { PLA: 'PLA', 'PLA+': 'PLA', PETG: 'PETG', 'PETG-CF': 'PETG', ABS: 'ABS', ASA: 'ASA', TPU: 'TPU', Nylon: 'Nylon', 'PA-CF': 'Nylon', PC: 'PC' };
const AVAIL = { PLA: 'PLA / PLA+', 'PLA+': 'PLA / PLA+', PETG: 'PETG', ABS: 'ABS', ASA: 'ASA', TPU: 'TPU (95A)', Nylon: 'Nylon (PA)', PC: 'PC', 'PETG-CF': 'CF Filled (PETG-CF / PA-CF)', 'PA-CF': 'CF Filled (PETG-CF / PA-CF)' };
const PROPS = { fdm: ['High Strength', 'Flexible', 'Heat Resistant', 'Impact Resistant', 'UV Resistant'], resin: ['High Strength', 'Flexible', 'Heat Resistant'] };

const nums = (s) => (String(s).match(/\d+(\.\d+)?/g) || []).map(Number);
const mx = (s) => Math.max(0, ...nums(s));

function build(kind) {
  const src = kind === 'fdm' ? fdm : resin, cmp = kind === 'fdm' ? fdmCompare : resinCompare, col = kind === 'fdm' ? fdmColours : resinColours;
  return src.map((m) => {
    const key = kind === 'fdm' ? m.name : m.name.replace(/ Resin$/, '');
    const color = (cmp.find((x) => x.name === key) || {}).color || '#178aa1';
    const pr = nums(m.price), lo = pr[0], hi = pr[1] || pr[0];
    const an = kind === 'fdm' ? AVAIL[m.name] : (m.name === 'Dental / Biocompatible Resin' ? 'Dental / Biocompatible' : m.name);
    const dots = (col.avail.find((a) => a[0] === an) || [0, 0, []])[2];
    const tensile = mx(m.mech[0][1]), hdt = mx(m.therm[0][1]), elong = mx(m.mech[2][1]);
    const props = kind === 'fdm'
      ? { 'High Strength': tensile > 60, Flexible: m.perf[0] === 'High', 'Heat Resistant': hdt >= 100, 'Impact Resistant': m.perf[1] === 'Excellent', 'UV Resistant': m.perf[4] === 'Excellent' }
      : { 'High Strength': tensile > 60, Flexible: elong >= 100, 'Heat Resistant': hdt >= 100 };
    return { m, kind, key, color, lo, hi, dots, tensile, hdt, props, family: kind === 'fdm' ? FAMILY[m.name] : key, hay: `${m.name} ${m.tag} ${m.line} ${m.apps}`.toLowerCase() };
  });
}
const ITEMS = { fdm: build('fdm'), resin: build('resin') };
const BOUNDS = Object.fromEntries(Object.entries(ITEMS).map(([k, v]) => [k, [Math.floor(Math.min(...v.map((i) => i.lo))), Math.ceil(Math.max(...v.map((i) => i.hi)))]]));

function Check({ checked, onChange, children, count }) {
  return (
    <label className={'ck' + (checked ? ' on' : '')}>
      <input type="checkbox" checked={checked} onChange={onChange} /><i />{children}{count !== undefined && <em>({count})</em>}
    </label>
  );
}

function PriceRange({ bounds, value, onChange }) {
  const [lo, hi] = bounds, [a, b] = value, pct = (v) => ((v - lo) / (hi - lo)) * 100;
  return (
    <div className="pr">
      <div className="pr-track"><u style={{ left: pct(a) + '%', right: 100 - pct(b) + '%' }} /></div>
      <input type="range" min={lo} max={hi} value={a} aria-label="Minimum price" onChange={(e) => onChange([Math.min(Number(e.target.value), b), b])} />
      <input type="range" min={lo} max={hi} value={b} aria-label="Maximum price" onChange={(e) => onChange([a, Math.max(Number(e.target.value), a)])} />
      <div className="pr-l"><span>₹{a}/g</span><span>₹{b}/g</span></div>
    </div>
  );
}

export default function MaterialsTabs() {
  const [tech, setTech] = useState('fdm');
  const [view, setView] = useState('cards');
  const [types, setTypes] = useState([]);
  const [cols, setCols] = useState([]);
  const [props, setProps] = useState([]);
  const [pr, setPr] = useState(BOUNDS.fdm);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('pop');
  const [fav, setFav] = useState([]);
  const [favOnly, setFavOnly] = useState(false);
  const [more, setMore] = useState(false);
  const [colMore, setColMore] = useState(false);
  const [colOpen, setColOpen] = useState(true);
  const [fOpen, setFOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const moreRef = useRef(null);
  const items = ITEMS[tech], bounds = BOUNDS[tech];

  const reset = () => { setTypes([]); setCols([]); setProps([]); setPr(BOUNDS[tech]); setQ(''); setFavOnly(false); };
  useEffect(() => { setTypes([]); setCols([]); setProps([]); setPr(BOUNDS[tech]); setQ(''); setFavOnly(false); }, [tech]);
  useEffect(() => { try { setFav(JSON.parse(localStorage.getItem('aqua3d_fav_materials') || '[]')); } catch (e) {} }, []);
  useEffect(() => { try { localStorage.setItem('aqua3d_fav_materials', JSON.stringify(fav)); } catch (e) {} }, [fav]);
  useEffect(() => {
    const h = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setMore(false); if (e.key === 'Escape') { setMore(false); setDetail(null); } };
    document.addEventListener('mousedown', h); document.addEventListener('keydown', h);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', h); };
  }, []);

  const typeOpts = useMemo(() => { const c = new Map(); items.forEach((i) => c.set(i.family, (c.get(i.family) || 0) + 1)); return [...c]; }, [items]);
  const colOpts = useMemo(() => { const c = new Map(); items.forEach((i) => i.dots.forEach((d) => c.set(d, (c.get(d) || 0) + 1))); return [...c].sort((x, y) => y[1] - x[1]).map((x) => x[0]); }, [items]);
  const tog = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const dq = useDeferredValue(q); // keeps typing smooth: the list updates right after the keystroke
  const list = useMemo(() => {
    const needle = dq.trim().toLowerCase();
    const out = items.filter((i) => (!types.length || types.includes(i.family)) && (!cols.length || i.dots.some((d) => cols.includes(d)))
      && i.hi >= pr[0] && i.lo <= pr[1] && props.every((p) => i.props[p]) && (!favOnly || fav.includes(i.m.name)) && (!needle || i.hay.includes(needle)));
    const by = { pl: (a, b) => a.lo - b.lo, ph: (a, b) => b.hi - a.hi, str: (a, b) => b.tensile - a.tensile, heat: (a, b) => b.hdt - a.hdt, az: (a, b) => a.m.name.localeCompare(b.m.name) }[sort];
    return by ? [...out].sort(by) : out;
  }, [items, types, cols, props, pr, dq, sort, fav, favOnly]);

  const active = types.length + cols.length + props.length + (pr[0] !== bounds[0] || pr[1] !== bounds[1] ? 1 : 0) + (favOnly ? 1 : 0) + (q ? 1 : 0);
  const pick = (k) => setTech(k);
  useEffect(() => { document.body.style.overflow = fOpen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [fOpen]);

  return (
    <section style={{ paddingTop: 30 }}>
      <div className="wrap">
        <FilterBar
          title="Explore Our Materials" subtitle="Find the right filament or resin for your application"
          count={view === 'cards' ? list.length : items.length} countLabel="Materials"
          showSearch={view === 'cards'} q={q} onQ={setQ} placeholder="Search materials..."
          onFiltersClick={() => { if (typeof window !== 'undefined' && window.matchMedia('(max-width:1000px)').matches) { setFOpen((o) => !o); return true; } return false; }}
          panel={view === 'cards' ? (
            <div className="mx-fp">
              <Check checked={favOnly} onChange={() => setFavOnly(!favOnly)} count={fav.length}>Favourites only</Check>
              <button className="pf-clear" onClick={reset}>↻ Clear all filters</button>
            </div>
          ) : undefined}
          extra={active}
          pills={[{ key: 'fdm', label: '1. FDM 3D Printing Materials', icon: 'spool' }, { key: 'resin', label: '2. Resin 3D Printing Materials', icon: 'drop' }]}
          active={tech} onPick={pick}
          sub={<div className="pf-sub">{VIEWS.map(([k, l]) => <button key={k} className={'pf-pill sm' + (view === k ? ' on' : '')} onClick={() => setView(k)}>{l}</button>)}</div>}
          status={view === 'cards'
            ? (active > 0 ? <>Showing <b>{list.length}</b> of {items.length} {tech === 'fdm' ? 'filaments' : 'resins'}</> : `Showing all ${items.length} ${tech === 'fdm' ? 'filament' : 'resin'} materials`)
            : view === 'cmp' ? 'Comparing all materials side by side' : 'Browsing the available colour options'}
          filtered={view === 'cards' && active > 0} onClear={reset}
          showSort={view === 'cards'} sort={sort} onSort={setSort} sortOptions={SORTS}
        />

        {view === 'cards' && (
          <div className="mx-main">
            {fOpen && <div className="fs-ov" onClick={() => setFOpen(false)} />}
            <aside className={'fside' + (fOpen ? ' open' : '')}>
              <div className="fs-sh"><b>Filters</b><button onClick={() => setFOpen(false)}>Done</button></div>
              <h3><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 4h18l-7 8v6l-4 2v-8z" /></svg>Filter Products</h3>

              <h4>{tech === 'fdm' ? 'Material Type' : 'Resin Type'}</h4>
              {typeOpts.map(([f, c]) => <Check key={f} checked={types.includes(f)} onChange={() => tog(types, setTypes, f)} count={c}>{f}</Check>)}

              <button className="fs-h" onClick={() => setColOpen(!colOpen)} aria-expanded={colOpen}><span>Colour</span><i className={colOpen ? 'up' : ''}>⌃</i></button>
              {colOpen && (
                <div className="fs-cols">
                  {(colMore ? colOpts : colOpts.slice(0, 9)).map((n) => (
                    <button key={n} className={cols.includes(n) ? 'on' : ''} title={n} aria-label={n} aria-pressed={cols.includes(n)} onClick={() => tog(cols, setCols, n)} style={{ background: colourMap[n] || '#ccc' }} />
                  ))}
                  {colOpts.length > 9 && <button className="fs-more" onClick={() => setColMore(!colMore)}>{colMore ? '− Less' : '+ More'}</button>}
                </div>
              )}

              <h4>Price Range</h4>
              <PriceRange bounds={bounds} value={pr} onChange={setPr} />

              <h4>Properties</h4>
              {PROPS[tech].map((p) => <Check key={p} checked={props.includes(p)} onChange={() => tog(props, setProps, p)}>{p}</Check>)}

              <h4>My list</h4>
              <Check checked={favOnly} onChange={() => setFavOnly(!favOnly)} count={fav.length}>Favourites only</Check>

              <button className="btn fs-apply" onClick={() => { setFOpen(false); document.querySelector('.mg4')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>Show {list.length} result{list.length === 1 ? '' : 's'}</button>
              <button className="fs-clear" onClick={reset}>↻ Clear All</button>
            </aside>

            <div>
              {list.length ? (
                <div className="mg4">
                  {list.map((it, k) => (
                    <MaterialTile key={it.m.name} it={it} idx={k} fav={fav.includes(it.m.name)}
                      onFav={() => setFav((f) => (f.includes(it.m.name) ? f.filter((x) => x !== it.m.name) : [...f, it.m.name]))}
                      onDetails={() => setDetail(it)} />
                  ))}
                </div>
              ) : (
                <div className="mx-empty"><b>No materials match these filters.</b><p>Try removing a filter or searching for something else.</p><button className="btn" onClick={reset}>Clear all filters</button></div>
              )}
              {tech === 'fdm' && <p className="note" style={{ marginTop: 28 }}>{FDM_NOTE}</p>}
            </div>
          </div>
        )}

        {view === 'cmp' && (
          <div style={{ marginTop: 26 }}>
            {tech === 'fdm' ? (
              <>
                <p className="sub" style={{ marginBottom: 20 }}>FDM / FFF (Fused Deposition Modeling) – Material Comparison at a Glance. Choose the right filament for your application. Scroll sideways to see every material.</p>
                <Compare cols={fdmCompare} valueLabels={VALUE_LABELS} dotLabels={['Strength', 'Toughness / Impact', 'Flexibility', 'Chemical Resistance', 'UV / Weather Resistance', 'Wear / Abrasion Resistance']} guide={fdmGuide} uses={fdmUses} />
                <p className="note">{FDM_NOTE}</p>
              </>
            ) : (
              <>
                <p className="sub" style={{ marginBottom: 20 }}>SLA / DLP / MSLA Resins – Properties & Selection Guide. High Detail • Smooth Surface • Wide Range of Functional Resins. Scroll sideways to see every resin.</p>
                <Compare cols={resinCompare} valueLabels={VALUE_LABELS} dotLabels={['Strength', 'Toughness / Impact', 'Flexibility', 'Detail & Accuracy', 'Surface Finish']} guide={resinGuide} uses={resinUses} />
              </>
            )}
          </div>
        )}

        {view === 'col' && (
          <div style={{ marginTop: 26 }}>
            <p className="sub" style={{ marginBottom: 24 }}>{tech === 'fdm' ? 'FDM Filament Colour Options – available colours for PLA / PLA+ / PETG / ABS / ASA / TPU / Nylon / PC / CF.' : 'Resin Colour Options – available colours for SLA / DLP / MSLA 3D printing resins.'}</p>
            <Colours data={tech === 'fdm' ? fdmColours : resinColours} />
          </div>
        )}
      </div>

      {detail && (
        <div className="mdl" onClick={() => setDetail(null)}>
          <div className="md-in" onClick={(e) => e.stopPropagation()}>
            <button className="mdl-x" onClick={() => setDetail(null)} aria-label="Close">✕</button>
            <MaterialCard m={detail.m} kind={detail.kind} color={detail.color} />
          </div>
        </div>
      )}
    </section>
  );
}
