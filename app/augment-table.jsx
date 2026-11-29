'use client';
import { useState } from 'react';
import Link from 'next/link';
import { plain } from '../lib/text.mjs';
import Tip from './tip';

export default function AugmentTable({ rows, rarities }) {
  const [rarity, setRarity] = useState('all');
  const [q, setQ] = useState('');
  const shown = rows.filter(a => (rarity === 'all' || a.rarity === rarity) && plain(a.name).includes(plain(q)));
  return (
    <>
      <div className="filters">
        {[['all', 'Tất cả'], ...Object.entries(rarities)].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={rarity === key} onClick={() => setRarity(key)}>{label}</button>
        ))}
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm lõi theo tên" aria-label="Tìm lõi theo tên" />
      </div>
      <p className="muted" role="status">{shown.length ? '' : 'Không có lõi nào phù hợp.'}</p>
      <table className="all">
        <thead>
          <tr><th scope="col">Lõi</th><th scope="col">Bậc</th><th scope="col" className="num">Thắng</th></tr>
        </thead>
        <tbody>
          {shown.map(a => (
            <tr key={a.id} className={a.rarity}>
              <td>
                <div className="name">
                  <Tip title={a.name} text={a.desc}>
                    <span className="hex" style={{ width: 40, height: 40 }}>
                      <span className="hex"><img src={`/img/augment/${a.id}.png`} alt="" loading="lazy" /></span>
                    </span>
                  </Tip>
                  <span>
                    <strong><Link className="augment-link" href={`/loi/${a.id}`} prefetch={false}>{a.name}</Link></strong>
                    <span className="flag">{rarities[a.rarity]}</span>
                    {a.desc && <small>{a.desc}</small>}
                  </span>
                </div>
              </td>
              <td><span className={`grade ${a.grade.replace('+', 'p')}`}>{a.grade}</span></td>
              <td className="num">
                <span className="stat"><b>{(a.winRate * 100).toFixed(1)}%</b><small>{a.games.toLocaleString('vi-VN')} trận</small></span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
