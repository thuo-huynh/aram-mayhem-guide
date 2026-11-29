import { Recent } from './recent';
import Search from './search';
import { Nav, championIndex, site } from './ui';

export default function Home() {
  const champions = site.champions
    .map(({ id, slug, name, winRate }) => ({ id, slug, name, winRate }))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  return (
    <>
      <Nav active="/" />
      <header>
        <h1>ARAM Hỗn Loạn</h1>
        <p className="muted">Chọn tướng để xem lõi mạnh nhất. Số % dưới mỗi tướng là tỉ lệ thắng của tướng đó (không phải tỉ lệ được chọn).</p>
      </header>
      <Recent champions={championIndex} />
      <Search champions={champions} />
    </>
  );
}
