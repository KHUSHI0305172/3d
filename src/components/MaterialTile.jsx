import Link from 'next/link';
import { SpoolArt, BottleArt } from './SpoolArt';
import { colourMap } from '@/lib/colours';

const I = {
  price: <path d="M3 12l9-9h8v8l-9 9zM16 8h.01" />,
  flex: <path d="M3 12c3-6 6 6 9 0s6 6 9 0" />,
  heat: <path d="M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z" />,
  strength: <path d="M4 12h3M17 12h3M7 8v8M17 8v8M7 12h10" />,
};
const Ico = ({ d }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;

export default function MaterialTile({ it, idx, fav, onFav, onDetails }) {
  const { m, kind, color, dots } = it;
  const bg = `linear-gradient(150deg,color-mix(in srgb,${color} 76%,#fff),${color} 55%,color-mix(in srgb,${color} 72%,#000))`;
  const rows = kind === 'fdm'
    ? [['price', 'Price', m.price], ['flex', 'Flexibility', m.perf[0]], ['heat', 'Heat resistance', m.therm[0][1]]]
    : [['price', 'Price', m.price], ['strength', 'Tensile strength', m.mech[0][1]], ['heat', 'Heat resistance', m.therm[0][1]]];
  const quote = `/quote?tech=${kind === 'fdm' ? 'FDM' : 'Resin'}&material=${encodeURIComponent(m.name)}`;
  return (
    <article className="mt-card">
      <div className="mt-img" style={{ background: bg }}>
        <span className="mt-badge">{m.tag}</span>
        <button className={'mt-heart' + (fav ? ' on' : '')} onClick={onFav} aria-label={fav ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={fav}>♥</button>
        {kind === 'fdm' ? <SpoolArt c={color} id={idx} /> : <BottleArt c={color} />}
      </div>
      <div className="mt-b">
        <h3>{m.name}{m.sub && <small> {m.sub}</small>}</h3>
        <p className="mt-tl">{m.line}</p>
        <div className="mt-rows">
          {rows.map(([k, l, v]) => <div key={k}><span><Ico d={I[k]} />{l}</span><b>{v}</b></div>)}
        </div>
        <div className="mt-dots">
          {dots.length ? dots.slice(0, 6).map((n) => <i key={n} title={n} style={{ background: colourMap[n] || '#ccc' }} />) : <small>Colours on request</small>}
        </div>
        <div className="mt-btns">
          <button className="btn ghost" onClick={onDetails}>Details →</button>
          <Link className="btn" href={quote}>🛒 Add to Quote</Link>
        </div>
      </div>
    </article>
  );
}
