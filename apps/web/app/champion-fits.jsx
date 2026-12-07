'use client';
import { useState } from 'react';
import Link from 'next/link';
import { matchRank } from '../lib/text.mjs';

const SORTS = { fit: 'Hợp nhất', games: 'Số trận' };

// rows: [{id, slug, name, grade, games, fit}], fit = position when ordered by how much the augment helps.
// No win rates here: Riot does not allow showing augment win rates.
export default function ChampionFits({ rows }) {
  const [sort, setSort] = useState('fit');
  const [q, setQ] = useState('');
  const shown = rows
    .filter(r => matchRank(r.name, q) >= 0)
    .sort((a, b) => sort === 'fit' ? a.fit - b.fit : b.games - a.games);
  return (
    <>
      <div className="filters">
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm tướng" aria-label="Tìm tướng" />
        {Object.entries(SORTS).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>{label}</button>
        ))}
      </div>
      <p className="muted" role="status">{shown.length ? '' : 'Không có tướng nào đủ số liệu.'}</p>
      <table className="all">
        <thead>
          <tr><th scope="col">Tướng</th><th scope="col">Bậc</th><th scope="col" className="num">Số trận</th></tr>
        </thead>
        <tbody>
          {shown.map(r => (
            <tr key={r.id}>
              <td>
                <Link className="name" href={`/tuong/${r.slug}`} prefetch={false}>
                  <img className="framed" src={`/img/champion/${r.id}.png`} alt="" width="40" height="40" loading="lazy" />
                  <strong>{r.name}</strong>
                </Link>
              </td>
              <td><span className={`grade ${r.grade.replace('+', 'p')}`}>{r.grade}</span></td>
              <td className="num"><small>{r.games.toLocaleString('vi-VN')}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
