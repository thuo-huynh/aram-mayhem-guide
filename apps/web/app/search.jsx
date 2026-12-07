'use client';
import { useState } from 'react';
import Link from 'next/link';
import { search } from '../lib/text.mjs';

export default function Search({ champions }) {
  const [q, setQ] = useState('');
  // The second argument lets English ids match too ("monkeyking" for Ngộ Không).
  const named = search(champions, q);
  const shown = [...named, ...search(champions.filter(c => !named.includes(c)), q, c => c.slug)];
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
