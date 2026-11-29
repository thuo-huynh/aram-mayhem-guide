'use client';
import { useState } from 'react';
import { gradeOf } from '../lib/build.mjs';
import { rankOffered } from '../lib/pick.mjs';
import { plain, search } from '../lib/text.mjs';

const pct = w => (w * 100).toFixed(1) + '%';

function Icon({ id }) {
  return (
    <span className="hex" style={{ width: 40, height: 40 }} aria-hidden="true">
      <span className="hex"><img src={`/img/augment/${id}.png`} alt="" loading="lazy" /></span>
    </span>
  );
}

// augments: [{id, name, rarity, overall}], own: id -> {winRate, games} for this champion.
export default function Picker({ augments, own, champion, base }) {
  const [picked, setPicked] = useState([]);
  const [q, setQ] = useState('');
  const byId = Object.fromEntries(augments.map(a => [a.id, a]));
  // The three offers always share one rarity.
  const rarity = byId[picked[0]]?.rarity;
  const matches = plain(q)
    ? search(augments.filter(a => !picked.includes(a.id) && (!rarity || a.rarity === rarity)), q).slice(0, 6)
    : [];
  const { ranked, tie } = rankOffered(picked, own);
  const add = id => { setPicked([...picked, id]); setQ(''); };

  return (
    <section className="picker panel">
      <h2>Đang được chọn gì?</h2>
      <p className="muted">% là tỉ lệ thắng của {champion} khi có lõi đó.</p>
      {picked.length < 3 && (
        <form onSubmit={e => { e.preventDefault(); if (matches[0]) add(matches[0].id); }}>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} enterKeyHint="done"
            placeholder={`Gõ tên lõi thứ ${picked.length + 1}`} aria-label={`Tên lõi thứ ${picked.length + 1}`} />
        </form>
      )}
      {matches.length > 0 && (
        <ul className="suggest">
          {matches.map(a => (
            <li key={a.id}>
              <button type="button" className={a.rarity} onClick={() => add(a.id)}><Icon id={a.id} />{a.name}</button>
            </li>
          ))}
        </ul>
      )}
      <p className="muted" role="status">{plain(q) && !matches.length ? 'Không có lõi nào phù hợp.' : ''}</p>

      {ranked.length > 0 && (
        <ol className="verdict">
          {ranked.map((a, i) => {
            const { name, overall, rarity: r } = byId[a.id];
            const best = i === 0 && a.winRate !== undefined && ranked.length > 1;
            return (
              <li key={a.id} className={`${r}${best ? ' best' : ''}`}>
                <Icon id={a.id} />
                <span className="text">
                  <strong>{name}</strong>
                  {best && <span className="flag">{tie ? 'Nhỉnh hơn, gần ngang nhau' : 'Nên lấy'}</span>}
                  {a.winRate === undefined
                    ? <small>Chưa đủ số liệu với {champion}.{overall !== undefined && ` Trên mọi tướng: ${pct(overall)}.`}</small>
                    : <small>{a.games.toLocaleString('vi-VN')} trận{i > 0 && ranked[0].winRate !== undefined && ` · kém ${((ranked[0].winRate - a.winRate) * 100).toFixed(1)} điểm`}</small>}
                </span>
                {a.winRate !== undefined && (
                  <>
                    <span className={`grade ${gradeOf(a.winRate, base).replace('+', 'p')}`}>{gradeOf(a.winRate, base)}</span>
                    <span className="stat"><b>{pct(a.winRate)}</b></span>
                  </>
                )}
                <button type="button" className="remove" aria-label={`Bỏ ${name}`} onClick={() => setPicked(picked.filter(id => id !== a.id))}>×</button>
              </li>
            );
          })}
        </ol>
      )}
      {picked.length > 0 && <button type="button" className="reset" onClick={() => setPicked([])}>Chọn lượt mới</button>}
    </section>
  );
}
