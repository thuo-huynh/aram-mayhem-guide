import Link from 'next/link';
import { gradeOf } from '../../../lib/build.mjs';
import { Grade, Hex, Nav, RARITY, Stat, pct, site } from '../../ui';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(site.augments).map(id => ({ id }));
export async function generateMetadata({ params }) {
  return { title: `${site.augments[(await params).id].name}: tướng nên lấy` };
}

const byId = Object.fromEntries(site.champions.map(c => [c.id, c]));
const points = (winRate, base) => `${winRate >= base ? '+' : '−'}${Math.abs((winRate - base) * 100).toFixed(1)}`;

function Champions({ list }) {
  return (
    <ul className="rows fits">
      {list.map(h => {
        const c = byId[h.champion];
        return (
          <li key={c.id} className="panel">
            <Link className="pair" href={`/tuong/${c.slug}`} prefetch={false}>
              <img className="framed" src={`/img/champion/${c.id}.png`} alt="" width="48" height="48" loading="lazy" />
              <span>{c.name}<br /><small>{points(h.winRate, c.winRate)} điểm so với {pct(c.winRate)}</small></span>
            </Link>
            <Grade value={gradeOf(h.winRate, c.winRate)} />
            <Stat {...h} />
          </li>
        );
      })}
    </ul>
  );
}

export default async function Augment({ params }) {
  const { id } = await params;
  const { name, desc, rarity } = site.augments[id];
  const { best, worst } = site.augmentFits[id];
  return (
    <>
      <Nav />
      <header className={`augment-head panel ${rarity}`}>
        <Hex id={id} size={88} />
        <div>
          <h1>{name}</h1>
          <span className="flag">{RARITY[rarity]}</span>
          <p>{desc || 'Chưa có mô tả.'}</p>
        </div>
      </header>
      <p className="muted">Xếp theo mức tỉ lệ thắng của tướng tăng hay giảm khi có lõi này, so với trung bình của chính tướng đó. Đã ẩn mẫu ít. Đây là tương quan, không chắc lõi làm nên chênh lệch.</p>
      <div className="columns">
        <section>
          <h2>Tướng nên lấy</h2>
          {best.length ? <Champions list={best} /> : <p className="muted">Chưa có tướng nào đủ số trận và thắng cao hơn trung bình khi lấy lõi này.</p>}
        </section>
        <section>
          <h2>Tướng không nên lấy</h2>
          {worst.length ? <Champions list={worst} /> : <p className="muted">Chưa có tướng nào đủ số trận và thắng thấp hơn trung bình khi lấy lõi này.</p>}
        </section>
      </div>
    </>
  );
}
