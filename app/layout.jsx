import { Barlow_Condensed, Be_Vietnam_Pro } from 'next/font/google';
import { site, count } from './ui';
import TipLayer from './tip-layer';
import './globals.css';

const head = Barlow_Condensed({ weight: ['600', '700'], subsets: ['latin', 'vietnamese'], variable: '--head' });
const body = Be_Vietnam_Pro({ weight: ['400', '600'], subsets: ['latin', 'vietnamese'], variable: '--body' });

export const metadata = {
  title: { default: 'ARAM Hỗn Loạn — chọn lõi theo tướng', template: '%s | ARAM Hỗn Loạn' },
  description: 'Lõi, trang bị và phép bổ trợ có tỉ lệ thắng cao nhất trong ARAM Hỗn Loạn.',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-180.png' },
  appleWebApp: { capable: true, title: 'Hỗn Loạn', statusBarStyle: 'black' },
};

export const viewport = { themeColor: '#090d14' };

export default function Layout({ children }) {
  return (
    <html lang="vi" className={`${head.variable} ${body.variable}`}>
      <body>
        <main>{children}</main>
        <footer>
          Số liệu: <a href="https://github.com/czgreat/aramhex-data">aramhex-data</a> (
          <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>, đã tổng hợp lại) · máy chủ Trung Quốc · bản {site.patch} (trang bị cốt lõi có thể từ bản trước) ·{' '}
          {count(site.matches)} trận, đến ngày {new Date(site.snapshotAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Shanghai' })}.
          Tỉ lệ thắng là tương quan. Hình ảnh © Riot Games; web không liên kết với Riot Games.
        </footer>
        <TipLayer />
      </body>
    </html>
  );
}
