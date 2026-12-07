import Link from 'next/link';
import ChampionFits from '../../champion-fits';
import { gradeOf } from '../../../lib/build.mjs';
import { Grade, Hex, Nav, RARITY, Games, count, site } from '../../ui';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(site.augments).map(id => ({ id }));
export async function generateMetadata({ params }) {
  return { title: `${site.augments[(await params).id].name}: tướng nên lấy` };
}

const byId = Object.fromEntries(site.champions.map(c => [c.id, c]));

function Champions({ list }) {
  return (
    <ul className="rows fits">
      {list.map(h => {
        const c = byId[h.champion];
        return (
          <li key={c.id} className="panel">
            <Link className="pair" href={`/tuong/${c.slug}`} prefetch={false}>
              <img className="framed" src={`/img/champion/${c.id}.png`} alt="" width="48" height="48" loading="lazy" />
              <span>{c.name}</span>
            </Link>
            <Grade value={gradeOf(h.winRate, c.winRate)} />
            <Games games={h.games} />
          </li>
        );
      })}
    </ul>
  );
}

export default async function Augment({ params }) {
  const { id } = await params;
  const { name, desc, rarity } = site.augments[id];
  const { all, best, worst } = site.augmentFits[id];
  const stats = site.augmentStats[id];
  return (
    <>
      <Nav />
      <header className={`augment-head panel ${rarity}`}>
        <Hex id={id} size={88} />
        <div>
          <h1>{name}</h1>
          <span className="flag">{RARITY[rarity]}</span>
          <p>{desc || 'Chưa có mô tả.'}</p>
          <p className="muted">
            {count(stats.games)} trận · {stats.champions} tướng đủ số liệu
          </p>
        </div>
      </header>
      <p className="muted">Riot không cho hiển thị tỉ lệ thắng của lõi, nên lõi chỉ có chữ bậc. Xếp theo mức tỉ lệ thắng của tướng tăng hay giảm khi có lõi này, so với trung bình của chính tướng đó. Đã ẩn mẫu ít. Đây là tương quan, không chắc lõi làm nên chênh lệch.</p>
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
      <section>
        <h2>Mọi tướng</h2>
        <ChampionFits rows={all.map((h, fit) => {
          const { id: champion, slug, name: championName, winRate: base } = byId[h.champion];
          return { id: champion, slug, name: championName, games: h.games, fit, grade: gradeOf(h.winRate, base) };
        })} />
      </section>
    </>
  );
}
