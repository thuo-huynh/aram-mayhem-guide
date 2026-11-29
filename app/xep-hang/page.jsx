import { ChampionCard, Nav, site } from '../ui';

export const metadata = { title: 'Xếp hạng tướng' };

const TIERS = [['S', 'từ 54%', '#ff8a80'], ['A', '52–54%', '#ffb866'], ['B', '50–52%', '#f2df6e'], ['C', '48–50%', '#9fe08a'], ['D', 'dưới 48%', '#8fc7ff']];

export default function TierList() {
  return (
    <>
      <Nav active="/xep-hang" />
      <header>
        <h1>Xếp hạng tướng</h1>
        <p className="muted">Số % dưới mỗi tướng là tỉ lệ thắng của tướng đó (không phải tỉ lệ được chọn). Bậc S–D chia theo số này.</p>
      </header>
      {TIERS.map(([tier, rule, color]) => {
        const list = site.champions.filter(c => c.tier === tier);
        return (
          <section key={tier} className="panel tier" style={{ '--tier': color }}>
            <h2>{tier}<small>{rule}<br />{list.length} tướng</small></h2>
            <div className="grid">{list.map(c => <ChampionCard key={c.slug} c={c} />)}</div>
          </section>
        );
      })}
    </>
  );
}
