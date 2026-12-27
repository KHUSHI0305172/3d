'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FilterBar from './FilterBar';
import { waLink } from '@/data/site';
import { inr, summarise, buildQuoteMessage } from '@/lib/quoteUtils';

const when = (iso) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const PILLS = [{ key: 'all', label: 'All Quotations', icon: 'cube' }, { key: 'saved', label: 'Saved', icon: 'save' }, { key: 'requested', label: 'Requested', icon: 'send' }];
const SORTS = [['new', 'Newest first'], ['old', 'Oldest first'], ['high', 'Highest estimate'], ['low', 'Lowest estimate']];

export default function QuotesList({ quotes, user }) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [st, setSt] = useState('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = quotes.filter((x) => (st === 'all' || x.status === st)
      && (!needle || `${x.ref} ${x.name} ${x.parts.map((p) => p.name + ' ' + p.spec.material).join(' ')}`.toLowerCase().includes(needle)));
    const by = { old: (a, b) => a.updatedAt.localeCompare(b.updatedAt), high: (a, b) => b.totals.hi - a.totals.hi, low: (a, b) => a.totals.hi - b.totals.hi }[sort];
    return by ? [...out].sort(by) : out;
  }, [quotes, st, q, sort]);
  const filtered = st !== 'all' || !!q.trim();
  const clear = () => { setSt('all'); setQ(''); };

  const del = async (x) => {
    if (!window.confirm(`Delete quotation ${x.ref}? This cannot be undone.`)) return;
    setBusy(x.id); setErr('');
    const res = await fetch(`/api/quotes/${x.id}`, { method: 'DELETE' });
    if (res.ok) router.refresh(); else setErr('Could not delete the quotation. Please try again.');
    setBusy('');
  };
  const again = (x) => {
    const parts = x.parts.map((p) => ({ ...p, state: 'ok' }));
    window.open(waLink(buildQuoteMessage(x.contact, user.email, parts, summarise(parts), x.ref)), '_blank');
  };

  return (
    <section className="alt" style={{ paddingTop: 50 }}>
      <div className="wrap">
        {quotes.length === 0 ? (
          <div className="fcard" style={{ textAlign: 'center', padding: 50 }}>
            <h3>No quotations yet</h3>
            <p className="fsub" style={{ margin: '0 0 8px' }}>Upload your first 3D file and save the quotation here for later.</p>
            <div><Link className="btn" href="/quote">Create your first quotation</Link></div>
          </div>
        ) : (
          <>
            <FilterBar
              title="Explore Your Quotations" subtitle="Find, edit and re-send your saved quotations" count={quotes.length} countLabel={quotes.length === 1 ? 'Quotation' : 'Quotations'}
              q={q} onQ={setQ} placeholder="Search by reference, name or file..."
              actions={<Link className="btn" href="/quote" style={{ whiteSpace: 'nowrap' }}>+ New quotation</Link>}
              pills={PILLS} active={st} onPick={setSt}
              status={filtered ? <>Showing <b>{list.length}</b> of {quotes.length} quotations</> : 'Showing all quotations'}
              filtered={filtered} onClear={clear}
              sort={sort} onSort={setSort} sortOptions={SORTS}
            />
            {err && <div className="qerr" style={{ margin: '18px 0 0' }}>{err}</div>}
            <div style={{ marginTop: 30 }}>
              {list.length === 0 && <div className="mx-empty"><b>No quotations match.</b><p>Try another search or clear the filters.</p><button className="btn" onClick={clear}>Clear all</button></div>}
              {list.map((x) => {
                const thumbs = x.parts.map((p) => p.a && p.a.thumb).filter(Boolean).slice(0, 4);
                return (
                  <article className="qc" key={x.id}>
                    <div className="qc-top">
                      <div className="qc-th">{thumbs.length ? thumbs.map((t, i) => <img key={i} src={t} alt="" />) : <span>3D</span>}</div>
                      <div className="qc-info">
                        <div className="qc-ref"><b>{x.ref}</b><span className={'pill2 ' + (x.status === 'requested' ? 'ok' : 'wait')}>{x.status === 'requested' ? 'Requested' : 'Saved'}</span></div>
                        <h3>{x.name || (x.parts[0].name + (x.parts.length > 1 ? ` + ${x.parts.length - 1} more` : ''))}</h3>
                        <small suppressHydrationWarning>Updated {when(x.updatedAt)}{x.requestedAt ? ` · Requested ${when(x.requestedAt)}` : ''}</small>
                      </div>
                      <div className="qc-tot">
                        <small>{x.parts.length} part{x.parts.length > 1 ? 's' : ''} · {x.totals.qty} pcs</small>
                        <b>{x.totals.hi ? `${inr(x.totals.lo)} – ${inr(x.totals.hi)}` : 'To be quoted'}</b>
                      </div>
                    </div>
                    <details className="qc-d">
                      <summary>View parts</summary>
                      <div className="qc-parts">
                        {x.parts.map((p, i) => (
                          <div key={i}><b>{i + 1}. {p.name}</b>
                            <span>{p.spec.tech} · {p.spec.material} · {p.spec.colour}{p.spec.tech === 'FDM' ? ` · ${p.spec.infill}% infill` : ''} · {p.spec.layer} µm</span>
                            <span>Qty {p.qty}{p.a ? ` · ${p.a.size.map((v) => v.toFixed(1)).join(' × ')} mm · ${p.a.volume.toFixed(2)} cm³` : ''}</span>
                            {p.notes && <span>Note: {p.notes}</span>}
                          </div>
                        ))}
                      </div>
                    </details>
                    <div className="qc-act">
                      <Link className="btn sm" href={`/quote?edit=${x.id}`}>Open / Edit</Link>
                      <button className="btn ghost sm" onClick={() => again(x)}>Send on WhatsApp</button>
                      <button className="btn ghost sm del" onClick={() => del(x)} disabled={busy === x.id}>{busy === x.id ? 'Deleting…' : 'Delete'}</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
        <p className="fsub" style={{ marginTop: 18 }}>Your 3D files are not stored on the website. When you send a quotation again, attach the files in the WhatsApp chat.</p>
      </div>
    </section>
  );
}
