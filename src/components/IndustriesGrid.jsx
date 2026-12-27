'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import FilterBar from './FilterBar';
import { industries } from '@/data/site';

const SORTS = [['feat', 'Featured'], ['az', 'Name A–Z']];

export default function IndustriesGrid() {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('feat');
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = industries.map((x, i) => ({ ...x, n: i + 1 })).filter((x) => !needle || `${x.title} ${x.desc}`.toLowerCase().includes(needle));
    return sort === 'az' ? [...out].sort((a, b) => a.title.localeCompare(b.title)) : out;
  }, [q, sort]);
  const filtered = !!q.trim();

  return (
    <div className="wrap">
      <FilterBar
        title="Explore Industries" subtitle="Whatever your field, we can print the part you need" count={industries.length} countLabel="Segments"
        q={q} onQ={setQ} placeholder="Search industries..."
        status={filtered ? <>Showing <b>{list.length}</b> of {industries.length} industries</> : 'Showing all industries'}
        filtered={filtered} onClear={() => setQ('')}
        sort={sort} onSort={setSort} sortOptions={SORTS}
      />
      {list.length ? (
        <div className="ig" style={{ marginTop: 30 }}>
          {list.map((i) => (
            <div className="ic2" key={i.title}>
              <span className="ic2-n">{String(i.n).padStart(2, '0')}</span>
              <div className="ic2-i">{i.icon}</div>
              <h3>{i.title}</h3>
              <p>{i.desc}</p>
              <Link href="/quote">Get a quote →</Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="mx-empty" style={{ marginTop: 30 }}><b>No industries match your search.</b><p>We work with many more fields. Tell us what you need.</p><Link className="btn" href="/quote">Get a quote</Link></div>
      )}
    </div>
  );
}
