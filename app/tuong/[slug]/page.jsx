import Link from 'next/link';
import { gradeOf } from '../../../lib/build.mjs';
import { STYLES } from '../../../lib/styles.mjs';
import AugmentTable from '../../augment-table';
import Picker from '../../picker';
import { Remember } from '../../recent';
import WakeLock from '../../wake-lock';
import Tip from '../../tip';
import { AugmentList, AugmentName, Grade, Hex, Nav, RARITY, Stat, count, pct, site } from '../../ui';

const find = slug => site.champions.find(c => c.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => site.champions.map(c => ({ slug: c.slug }));
export async function generateMetadata({ params }) {
  return { title: `${find((await params).slug).name}: lõi mạnh nhất` };
}

function ItemImage({ id, size }) {
  const { name, gold, desc } = site.items[id];
  return (
    <Tip title={`${name} · ${count(gold)} vàng`} text={desc}>
      <img className="framed" src={`/img/item/${id}.png`} alt="" width={size} height={size} loading="lazy" />
    </Tip>
  );
}

function SpellImage({ id }) {
  return (
    <Tip title={site.spells[id]} text={site.spellText[id]}>
      <img className="framed" src={`/img/spell/${id}.png`} alt="" width="40" height="40" loading="lazy" />
    </Tip>
  );
}

function ItemIcon({ id }) {
  const { name, gold } = site.items[id];
  return (
    <figure>
      <ItemImage id={id} size={48} />
      <figcaption>{name}<br /><span className="gold-price">{count(gold)} vàng</span></figcaption>
    </figure>
  );
}

export default async function Champion({ params }) {
  const c = find((await params).slug);
  const grade = w => <Grade value={gradeOf(w, c.winRate)} />;
  const best = Object.entries(RARITY)
    .filter(([r]) => c.augments[r].length)
    .map(([r, label]) => `${site.augments[c.augments[r][0].id].name} (${label})`);
  const spellNames = p => p.ids.map(id => site.spells[id]).join(' và ');

  return (
    <>
      <Nav />
      <header className="hero">
        <img src={`/img/splash/${c.id}.jpg`} alt="" />
        <Link className="back" href="/">← Tất cả tướng</Link>
        <div className="bar">
          <img className="framed" src={`/img/champion/${c.id}.png`} alt="" width="64" height="64" />
          <div>
            <h1>{c.name}</h1>
            <small>Bậc {c.tier} · Hạng {c.rank}/{site.champions.length} · {count(c.games)} trận</small>
          </div>
          <span className="stat big"><b>{pct(c.winRate)}</b><small>tỉ lệ thắng</small></span>
        </div>
      </header>

      <p className="muted">Mọi số % trên trang là <strong>tỉ lệ thắng</strong>, không phải tỉ lệ được chọn. Chữ bậc S+ đến D so với tỉ lệ thắng trung bình {pct(c.winRate)} của {c.name}: cao hơn là bậc trên.</p>
      <Remember slug={c.slug} />
      <WakeLock />

      <Picker
        key={`picker-${c.slug}`}
        champion={c.name}
        base={c.winRate}
        own={Object.fromEntries(c.all.map(({ id, winRate, games }) => [id, { winRate, games }]))}
        augments={Object.entries(site.augments).map(([id, { name, rarity }]) => ({ id, name, rarity, overall: site.augmentStats[id].winRate }))}
      />

      <section className="skills" aria-label="Kỹ năng">
        {c.skills.map(s => (
          <Tip key={s.key} title={`${s.key === 'P' ? 'Nội tại' : s.key}: ${s.name}`} text={s.desc}>
            <img className="framed" src={`/img/skill/${s.image}`} alt="" width="48" height="48" />
            <b>{s.key}</b>
          </Tip>
        ))}
      </section>

      <section className="picks">
        <h2>Lõi nên lấy</h2>
        {best.length > 0 && <p className="muted">Tốt nhất: {best.join(', ')}. % là tỉ lệ thắng của {c.name} khi kết thúc trận có lõi đó.</p>}
        {Object.entries(RARITY).map(([r, label]) => (
          <div key={r} className={r}>
            <h3 className="flag">{label}</h3>
            {!c.augments[r].length && <p className="muted">Chưa đủ số trận để xếp hạng.</p>}
            <ol>
              {c.augments[r].map(a => (
                <li key={a.id} className="panel">
                  <Hex id={a.id} />
                  <strong><AugmentName id={a.id} /></strong>
                  {grade(a.winRate)}
                  <Stat {...a} />
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section className="styles" key={`styles-${c.slug}`}>
        <h2>Theo lối chơi</h2>
        {c.mainStyle && (
          <p className="muted">
            Lối của {c.name}: <strong>{STYLES[c.mainStyle][0]}</strong>, tức lối người chơi tướng này chọn nhiều hơn hẳn so với mặt bằng. Bấm nút khác để xem lối khác.
          </p>
        )}
        <fieldset className="chips" aria-label="Lối chơi">
          {[['none', ['Ẩn']], ...Object.entries(STYLES)].map(([key, [label]]) => (
            <label key={key}>
              <input type="radio" name="style" value={key} defaultChecked={key === (c.mainStyle ?? 'none')} />
              {label}
            </label>
          ))}
        </fieldset>
        {Object.entries(STYLES).map(([key, [label]]) => (
          <div key={key} data-style={key}>
            <p className="muted">Lõi thuộc lối {label.toLowerCase()} mà {c.name} thắng nhiều nhất. Từng lõi tính riêng, không phải combo.</p>
            <AugmentList list={c.styles[key]} showRarity />
          </div>
        ))}
      </section>

      <div className="columns">
        <section>
          <h2>Phép bổ trợ</h2>
          <p className="muted">% thắng của các trận dùng cặp phép đó.</p>
          {!c.spells.length && <p className="muted">Chưa đủ số trận.</p>}
          {c.spells.length > 0 && <p className="muted">Nên lấy {spellNames(c.spells[0])}.</p>}
          <ul className="rows">
            {c.spells.map(p => (
              <li key={p.ids.join()} className="panel">
                <div className="pair">
                  {p.ids.map(id => <SpellImage key={id} id={id} />)}
                  <span>{p.ids.map(id => site.spells[id]).join(' + ')}</span>
                </div>
                {grade(p.winRate)}
                <Stat {...p} />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Giày</h2>
          <p className="muted">% thắng của các trận mà lúc kết thúc có đôi giày đó.</p>
          {!c.boots.length && <p className="muted">Chưa đủ số trận.</p>}
          {c.boots.length > 0 && <p className="muted">Thắng nhiều nhất khi có {site.items[c.boots[0].id].name}.</p>}
          <ul className="rows">
            {c.boots.map(b => (
              <li key={b.id} className="panel">
                <div className="pair">
                  <ItemImage id={b.id} size={40} />
                  <span>{site.items[b.id].name}<br /><span className="gold-price">{count(site.items[b.id].gold)} vàng</span></span>
                </div>
                {grade(b.winRate)}
                <Stat {...b} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h2>Trang bị cốt lõi</h2>
        {c.builds.length > 0 && <p className="muted">Ba món đầu theo thứ tự; % thắng của các trận đã lên đủ ba món đó. Số liệu bản {c.buildsPatch}.</p>}
        {!c.builds.length && <p className="muted">Chưa có dữ liệu trang bị cho tướng này.</p>}
        <ul className="rows">
          {c.builds.map(b => (
            <li key={b.items.join()} className="panel">
              <div className="path">{b.items.map((id, i) => <ItemIcon key={i} id={id} />)}</div>
              <Stat {...b} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Mọi lõi của {c.name}</h2>
        <p className="muted">% thắng của {c.name} khi kết thúc trận có lõi đó.</p>
        <AugmentTable
          rarities={RARITY}
          rows={c.all.map(a => {
            const { name, desc, rarity } = site.augments[a.id];
            return { ...a, name, desc, rarity, grade: gradeOf(a.winRate, c.winRate) };
          })}
        />
      </section>
    </>
  );
}
