import AugmentBrowser from '../augment-browser';
import { gradeOf } from '../../lib/build.mjs';
import { Nav, RARITY, site } from '../ui';

export const metadata = { title: 'Lõi mạnh nhất' };

export default function Augments() {
  const byStrength = Object.keys(site.augments).sort((a, b) => (site.augmentStats[b].winRate ?? 0) - (site.augmentStats[a].winRate ?? 0));
  const rows = byStrength.map((id, rank) => {
    const { name, desc, rarity } = site.augments[id];
    const { games, champions, winRate } = site.augmentStats[id];
    return { id, name, desc, rarity, games, champions, rank, grade: winRate === undefined ? '—' : gradeOf(winRate, 0.5) };
  });
  return (
    <>
      <Nav active="/loi" />
      <header>
        <h1>Lõi mạnh nhất</h1>
        <p className="muted">Riot không cho hiển thị tỉ lệ thắng của lõi, nên lõi chỉ có chữ bậc: tính gộp mọi tướng, so với mức 50%. Lõi dưới 10.000 trận xếp cuối vì số liệu dễ dao động. Bấm tên lõi để xem tướng nào nên lấy.</p>
      </header>
      <AugmentBrowser rows={rows} rarities={RARITY} />
    </>
  );
}
