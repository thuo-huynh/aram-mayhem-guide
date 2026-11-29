'use client';
import { useState } from 'react';
import Link from 'next/link';
import { matchRank, plain } from '../lib/text.mjs';
import Tip from './tip';

const SORTS = { winRate: 'Tỉ lệ thắng', champions: 'Số tướng', games: 'Số trận' };
// Below this the overall rate is too noisy to rank.
const MIN_GAMES = 10000;

export default function AugmentBrowser({ rows, rarities }) {
  const [rarity, setRarity] = useState('all');
  const [sort, setSort] = useState('winRate');
  const [q, setQ] = useState('');
  const needle = plain(q);
  const few = a => a.games < MIN_GAMES;
  const shown = rows
    .filter(a => (rarity === 'all' || a.rarity === rarity) && (matchRank(a.name, q) >= 0 || plain(a.desc).includes(needle)))
    .sort((a, b) => few(a) - few(b) || (b[sort] ?? 0) - (a[sort] ?? 0));
  return (
    <>
      <div className="filters">
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm theo tên hoặc hiệu ứng" aria-label="Tìm lõi theo tên hoặc hiệu ứng" />
        {[['all', 'Tất cả'], ...Object.entries(rarities)].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={rarity === key} onClick={() => setRarity(key)}>{label}</button>
        ))}
      </div>
      <div className="filters" role="group" aria-label="Sắp xếp">
        <span className="muted">Sắp xếp:</span>
        {Object.entries(SORTS).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>{label}</button>
        ))}
      </div>
      <p className="muted" role="status">{shown.length ? `${shown.length} lõi` : 'Không có lõi nào phù hợp.'}</p>
      <ul className="browse">
        {shown.map(a => (
          <li key={a.id} className={`panel ${a.rarity}`}>
            <Tip title={a.name} text={a.desc}>
              <span className="hex" style={{ width: 48, height: 48 }}>
                <span className="hex"><img src={`/img/augment/${a.id}.png`} alt="" loading="lazy" /></span>
              </span>
            </Tip>
            <span className="text">
              <strong><Link className="augment-link" href={`/loi/${a.id}`} prefetch={false}>{a.name}</Link></strong>
              <span className="flag">{rarities[a.rarity]}</span>
              <small>{a.champions} tướng · {a.games.toLocaleString('vi-VN')} trận{few(a) && ' · mẫu ít'}</small>
            </span>
            <span className="stat"><b>{a.winRate === undefined ? '—' : (a.winRate * 100).toFixed(1) + '%'}</b></span>
          </li>
        ))}
      </ul>
    </>
  );
}
