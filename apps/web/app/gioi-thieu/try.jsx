'use client';
import { useState } from 'react';
import Link from 'next/link';
import { search } from '../../lib/text.mjs';

// A small champion search: eight tiles, each opening that champion's page.
export default function Try({ champions, picks }) {
  const [q, setQ] = useState('');
  const named = q ? search(champions, q) : [];
  // English ids match too ("monkeyking" for Ngộ Không), as in the main search.
  const shown = q ? [...named, ...search(champions.filter(c => !named.includes(c)), q, c => c.slug)].slice(0, 8) : picks;
  return (
    <div className="lp-try">
      <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Gõ tên tướng, ví dụ Yasuo" aria-label="Tìm tướng" />
      <p className="muted" role="status">{shown.length ? '' : `Không có tướng nào tên “${q}”.`}</p>
      <div className="lp-chs">
        {shown.map(c => (
          <Link key={c.slug} className="champ" href={`/tuong/${c.slug}`} prefetch={false}>
            <img src={`/img/champion/${c.id}.png`} alt="" width="56" height="56" loading="lazy" />
            <span>{c.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
