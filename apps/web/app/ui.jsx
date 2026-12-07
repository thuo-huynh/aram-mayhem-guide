import Link from 'next/link';
import site from '../data/site.json';
import { gradeOf } from '../lib/build.mjs';
import Switcher from './switcher';
import Tip from './tip';

export { site };
export const RARITY = { silver: 'Bạc', gold: 'Vàng', prismatic: 'Kim Cương' };
export const pct = w => (w * 100).toFixed(1) + '%';
export const count = n => n.toLocaleString('vi-VN');

// Just what the champion switcher and the recent row need.
export const championIndex = site.champions
  .map(({ id, slug, name }) => ({ id, slug, name }))
  .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

export function Nav({ active }) {
  return (
    <nav className="nav" aria-label="Mục chính">
      {[['/', 'Tướng'], ['/xep-hang', 'Xếp hạng'], ['/loi', 'Lõi'], ['/gioi-thieu', 'Giới thiệu']].map(([href, label]) => (
        <Link key={href} href={href} aria-current={active === href ? 'page' : undefined}>{label}</Link>
      ))}
      <Switcher champions={championIndex} />
    </nav>
  );
}

export function Games({ games }) {
  return <span className="stat"><small>{count(games)} trận</small></span>;
}

export function Stat({ winRate, games }) {
  return (
    <span className="stat">
      <b>{pct(winRate)}</b>
      <small>{count(games)} trận</small>
    </span>
  );
}

// Augment art is a light glyph on transparency, so it sits inside a rarity-coloured hexagon.
export function Hex({ id, size = 56 }) {
  const { name, desc } = site.augments[id];
  return (
    <Tip title={name} text={desc}>
      <span className="hex" style={{ width: size, height: size }}>
        <span className="hex"><img src={`/img/augment/${id}.png`} alt="" loading="lazy" /></span>
      </span>
    </Tip>
  );
}

export function ChampionCard({ c }) {
  return (
    <Link className="champ" href={`/tuong/${c.slug}`} prefetch={false}>
      <img src={`/img/champion/${c.id}.png`} alt="" width="72" height="72" loading="lazy" />
      <span>{c.name}</span>
      <b>{pct(c.winRate)}</b>
    </Link>
  );
}

export function Grade({ value }) {
  return <span className={`grade ${value.replace('+', 'p')}`} title="So với tỉ lệ thắng trung bình của tướng">{value}</span>;
}

export function AugmentName({ id }) {
  return <Link className="augment-link" href={`/loi/${id}`} prefetch={false}>{site.augments[id].name}</Link>;
}

// base: the win rate the grades are measured against.
export function AugmentList({ list, showRarity, base }) {
  if (!list.length) return <p className="muted">Chưa đủ số trận để xếp hạng.</p>;
  return (
    <ol className="augments">
      {list.map((a, i) => {
        const { desc, rarity } = site.augments[a.id];
        return (
          <li key={a.id} className={`panel${showRarity ? ' ' + rarity : ''}`}>
            <span className="rank">{i + 1}</span>
            <Hex id={a.id} />
            <span className="text">
              <strong><AugmentName id={a.id} /></strong>
              {showRarity && <span className="flag">{RARITY[rarity]}</span>}
              {desc && <small>{desc}</small>}
            </span>
            <Grade value={gradeOf(a.winRate, base)} />
            <Games games={a.games} />
          </li>
        );
      })}
    </ol>
  );
}
