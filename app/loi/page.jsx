import { AugmentList, Nav, RARITY, site } from '../ui';

export const metadata = { title: 'Lõi mạnh nhất' };

export default function Augments() {
  return (
    <>
      <Nav active="/loi" />
      <header>
        <h1>Lõi mạnh nhất</h1>
        <p className="muted">Tính chung mọi tướng, ít nhất 10.000 trận. Bấm tên lõi để xem tướng nào nên lấy.</p>
      </header>
      <div className="columns">
        {Object.entries(RARITY).map(([r, label]) => (
          <section key={r} className={r}>
            <h2>Lõi {label}</h2>
            <AugmentList list={site.topAugments[r]} />
          </section>
        ))}
      </div>
    </>
  );
}
