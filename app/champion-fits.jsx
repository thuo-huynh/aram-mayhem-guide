'use client';
import { useState } from 'react';
import Link from 'next/link';
import { gradeOf } from '../lib/build.mjs';
import { plain } from '../lib/text.mjs';

const SORTS = { gain: 'Mức tăng', winRate: 'Tỉ lệ thắng', games: 'Số trận' };

// rows: [{id, slug, name, winRate, games, base}]
export default function ChampionFits({ rows }) {
  const [sort, setSort] = useState('gain');
  const [q, setQ] = useState('');
  const shown = rows
    .map(r => ({ ...r, gain: r.winRate - r.base }))
    .filter(r => plain(r.name).includes(plain(q)))
    .sort((a, b) => b[sort] - a[sort]);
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
          <tr><th scope="col">Tướng</th><th scope="col">Bậc</th><th scope="col" className="num">Thắng</th></tr>
        </thead>
        <tbody>
          {shown.map(r => {
            const grade = gradeOf(r.winRate, r.base);
            return (
              <tr key={r.id}>
                <td>
                  <Link className="name" href={`/tuong/${r.slug}`} prefetch={false}>
                    <img className="framed" src={`/img/champion/${r.id}.png`} alt="" width="40" height="40" loading="lazy" />
                    <span>
                      <strong>{r.name}</strong>
                      <small>{r.gain >= 0 ? '+' : '−'}{Math.abs(r.gain * 100).toFixed(1)} điểm</small>
                    </span>
                  </Link>
                </td>
                <td><span className={`grade ${grade.replace('+', 'p')}`}>{grade}</span></td>
                <td className="num">
                  <span className="stat"><b>{(r.winRate * 100).toFixed(1)}%</b><small>{r.games.toLocaleString('vi-VN')} trận</small></span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
