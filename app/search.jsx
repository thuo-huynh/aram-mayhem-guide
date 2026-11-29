'use client';
import { useState } from 'react';
import Link from 'next/link';
import { plain } from '../lib/text.mjs';

export default function Search({ champions }) {
  const [q, setQ] = useState('');
  const shown = champions.filter(c => plain(c.name).includes(plain(q)) || c.slug.includes(plain(q)));
  return (
    <>
      <label className="search">
        Tìm tướng
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Ví dụ: Yasuo" />
      </label>
      <p className="muted" role="status">{shown.length ? '' : `Không có tướng nào tên “${q}”.`}</p>
      <div className="grid">
        {shown.map(c => (
          <Link key={c.slug} className="champ" href={`/tuong/${c.slug}`} prefetch={false}>
            <img src={`/img/champion/${c.id}.png`} alt="" width="72" height="72" loading="lazy" />
            <span>{c.name}</span>
            <b>{(c.winRate * 100).toFixed(1)}%</b>
          </Link>
        ))}
      </div>
    </>
  );
}
