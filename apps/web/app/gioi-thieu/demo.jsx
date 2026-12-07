'use client';
import { useState } from 'react';

const RARITIES = [['prismatic', 'Kim Cương'], ['gold', 'Vàng'], ['silver', 'Bạc']];
const VIEWS = [['full', 'Đầy đủ'], ['compact', 'Gọn'], ['hidden', 'Ẩn']];

function Aug({ a, info: { name, rarity } }) {
  return (
    <span className="lp-aug" title={name}>
      <span className={`hex ${rarity}`} style={{ width: 36, height: 36 }}>
        <span className="hex"><img src={`/img/augment/${a.id}.png`} alt={name} /></span>
      </span>
      <b className={a.grade.replace('+', 'p')}>{a.grade}</b>
    </span>
  );
}

// The overlay as it looks in game, with buttons standing in for its hotkeys.
export default function Demo({ c }) {
  const keys = Object.keys(c.styleNames);
  const [view, setView] = useState('full');
  const [style, setStyle] = useState(Math.max(0, keys.indexOf(c.mainStyle)));
  const styleKey = keys[style];
  const item = id => <img key={id} className="framed" src={`/img/item/${id}.png`} alt={c.items[id]} title={c.items[id]} width="40" height="40" />;

  return (
    <>
      {view === 'full' && (
        <div className="lp-ov">
          <div className="lp-ov-head">
            <img className="framed" src={`/img/champion/${c.id}.png`} alt="" width="40" height="40" />
            <div><strong>{c.name}</strong><small>Bậc {c.tier}</small></div>
          </div>
          <span className="lp-ov-label">Trang bị cốt lõi</span>
          <div className="lp-ov-row">{c.build.map(item)}<span className="lp-gap" />{c.boots && item(c.boots)}</div>
          <div className="lp-ov-row">
            {c.spells.map(id => <img key={id} className="framed" src={`/img/spell/${id}.png`} alt="" width="28" height="28" />)}
            <small>{c.spellNames.join(' + ')}</small>
          </div>
          <hr />
          <div className="lp-ov-row between">
            <span className="lp-ov-label">Lối chơi</span>
            <span className="lp-pill">{c.styleNames[styleKey]} · {style + 1}/{keys.length}</span>
          </div>
          <div className="lp-ov-row">{c.styles[styleKey].map(a => <Aug key={a.id} a={a} info={c.augments[a.id]} />)}</div>
          <hr />
          {RARITIES.map(([r, label]) => (
            <div className="lp-ov-row" key={r}>
              <span className={`lp-ov-label ${r}`}>{label}</span>
              {c.rarities[r].map(a => <Aug key={a.id} a={a} info={c.augments[a.id]} />)}
            </div>
          ))}
        </div>
      )}
      {view === 'compact' && (
        <div className="lp-ov lp-ov-row compact">
          <img className="framed" src={`/img/champion/${c.id}.png`} alt={c.name} width="32" height="32" />
          {[...c.build, c.boots].filter(Boolean).map(id => <img key={id} className="framed" src={`/img/item/${id}.png`} alt={c.items[id]} width="32" height="32" />)}
        </div>
      )}
      {view === 'hidden' && <div className="lp-ov compact">Đã ẩn · <b>Ctrl+Shift+A</b> để hiện</div>}

      <div className="lp-keys">
        <span className="lp-eyebrow">Overlay trong trận · bấm thử</span>
        <h2>Build hiện ngay trên game,<br />khỏi alt-tab.</h2>
        <div className="lp-seg" role="group" aria-label="Kiểu hiển thị (Ctrl+Shift+A)">
          {VIEWS.map(([v, label]) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{label}</button>
          ))}
          <button type="button" onClick={() => { setView('full'); setStyle((style + 1) % keys.length); }}>Đổi lối chơi</button>
        </div>
        <small>Giữ <kbd>Ctrl</kbd> <kbd>Shift</kbd> rồi bấm <kbd>A</kbd> đổi kiểu · <kbd>S</kbd> đổi lối chơi · <kbd>D</kbd> kéo vị trí · <kbd>F</kbd> độ trong</small>
      </div>
    </>
  );
}
