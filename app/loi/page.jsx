import AugmentBrowser from '../augment-browser';
import { Nav, RARITY, site } from '../ui';

export const metadata = { title: 'Lõi mạnh nhất' };

export default function Augments() {
  const rows = Object.entries(site.augments).map(([id, { name, desc, rarity }]) => ({ id, name, desc, rarity, ...site.augmentStats[id] }));
  return (
    <>
      <Nav active="/loi" />
      <header>
        <h1>Lõi mạnh nhất</h1>
        <p className="muted">Tính chung mọi tướng; lõi dưới 10.000 trận xếp cuối. Bấm tên lõi để xem tướng nào nên lấy.</p>
      </header>
      <AugmentBrowser rows={rows} rarities={RARITY} />
    </>
  );
}
