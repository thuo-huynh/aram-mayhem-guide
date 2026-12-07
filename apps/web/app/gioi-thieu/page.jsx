import Link from 'next/link';
import { buildOverlay } from '../../lib/overlay.mjs';
import { Nav, championIndex, count, site } from '../ui';
import Demo from './demo';
import Try from './try';
import './landing.css';

export const metadata = {
  title: 'Giới thiệu',
  description: 'Build soạn sẵn cho từng tướng ARAM Hỗn Loạn: trang bị, giày, phép và lõi hợp nhất theo lối chơi. Trên web, và sắp có overlay cho Windows, macOS.',
};

const GITHUB = 'https://github.com/thuo-huynh/aram-mayhem-guide';
const DEMO = 'Alistar';
const PICKS = ['Alistar', 'Yasuo', 'Seraphine', 'Jayce', 'Thresh', 'Sett', 'Ekko', 'Teemo'];

// Simple line icons, one per feature card.
const ICON = {
  build: 'M4 7h16M4 12h10M4 17h6',
  grade: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  style: 'M4 6h16M7 12h10M10 18h4',
  detect: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4v4l3 2',
  quiet: 'M3 12h4l3-7 4 14 3-7h4',
  daily: 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4',
};

const FEATURES = [
  ['build', 'Bộ đồ cốt lõi', 'Ba món chính theo thứ tự, giày và phép bổ trợ được chọn nhiều nhất cho từng tướng.'],
  ['grade', 'Lõi chấm điểm S+ đến D', 'Mỗi lõi so với mức trung bình của chính tướng đó, kèm số trận. Không hiện tỉ lệ thắng của lõi.'],
  ['style', 'Theo lối chơi', 'Chống chịu, chí mạng, phép, hồi máu… Mỗi tướng có sẵn lối mặc định, đổi bằng một phím.'],
  ['detect', 'Tự nhận tướng', 'Overlay tự biết bạn đang chọn tướng nào, từ lúc chọn tướng tới trong trận. Không cần gõ, không cần đăng nhập.'],
  ['quiet', 'Không cản đường', 'Chuột bấm xuyên qua khung vào game. Ba kiểu hiển thị: đầy đủ, gọn một hàng, ẩn hẳn.'],
  ['daily', 'Cập nhật mỗi ngày', 'Số liệu tự làm mới lúc 5 giờ sáng. App tự tải dữ liệu mới, không cần cài lại.'],
];

const FAQ = [
  ['Có mất tiền không?', 'Không. Miễn phí, không tài khoản, không quảng cáo. Mã nguồn công khai trên GitHub.'],
  ['Số liệu lấy từ đâu?', 'Từ aramhex-data (giấy phép CC BY-NC 4.0), tổng hợp các trận ARAM Hỗn Loạn trên máy chủ Trung Quốc, làm mới mỗi ngày. Tên và hình lấy từ Data Dragon và CommunityDragon.'],
  ['Sao không có tỉ lệ thắng của lõi?', 'Riot không cho các sản phẩm bên thứ ba hiện tỉ lệ thắng của lõi. Thay vào đó mỗi lõi có điểm S+ đến D, so với mức trung bình của chính tướng đó, kèm số trận.'],
  ['Overlay có vi phạm luật Riot không?', 'Overlay chỉ hiện build soạn sẵn, thứ bạn đã xem được trước trận. Nó không đọc ba thẻ lõi đang được mời chọn, không gợi ý "nên lấy", không đọc bộ nhớ game. Bản tải sẽ mở sau khi Riot duyệt.'],
  ['Có thu thập dữ liệu của tôi không?', 'Không. Web không có tài khoản hay theo dõi. Overlay chỉ hỏi chính game trên máy bạn để biết tên tướng, và tải số liệu từ web này.'],
  ['Khi nào có bản Windows và Mac?', 'Bản Windows đã chạy thử và đang chờ Riot duyệt. Bản Mac dùng chung mã nguồn, đang hoàn thiện. Trên GitHub, bấm Watch → Custom → Releases để được báo khi ra mắt.'],
];

function overlayDemo() {
  const o = buildOverlay(site);
  const c = o.champions[DEMO];
  const ids = [...Object.values(c.rarities), ...Object.values(c.styles)].flat().map(a => a.id);
  return {
    id: DEMO,
    ...c,
    items: Object.fromEntries([...c.build, c.boots].map(id => [id, site.items[id]?.name ?? ''])),
    spellNames: c.spells.map(id => site.spells[id] ?? id),
    augments: Object.fromEntries(ids.map(id => [id, o.augments[id]])),
    styleNames: o.styleNames,
  };
}

export default function Landing() {
  const picks = PICKS.map(id => championIndex.find(c => c.id === id)).filter(Boolean);
  const champs = site.champions.length, augs = Object.keys(site.augments).length;
  return (
    <div className="lp">
      <Nav active="/gioi-thieu" />

      <section className="lp-hero">
        <span className="lp-badge"><b>Mới</b>Dữ liệu bản {site.patch} · miễn phí &amp; mã nguồn mở</span>
        <h1>Chọn lõi đúng,<br /><span className="lp-grad">lên đồ chuẩn.</span></h1>
        <p className="lp-lead">Build soạn sẵn cho từng tướng ARAM Hỗn Loạn: trang bị, giày, phép và những lõi hợp nhất theo lối chơi. Xem trên web, hoặc ngay trong trận với overlay.</p>
        <div className="lp-ctas">
          <Link className="lp-btn primary" href="/">Mở web, dùng ngay</Link>
          <a className="lp-btn" href={GITHUB}>Xem trên GitHub</a>
        </div>
        <div className="lp-stats">
          <span><b>{champs}</b>tướng</span>
          <span><b>{augs}</b>lõi</span>
          <span><b>{count(site.matches)}</b>trận</span>
        </div>
        <p className="lp-fine">Không tài khoản · không quảng cáo · số liệu aramhex-data (CC BY-NC) · mã nguồn MIT</p>
      </section>

      <section className="lp-stage" aria-label="Overlay trong trận">
        <img src={`/img/splash/${DEMO}.jpg`} alt="" />
        <Demo c={overlayDemo()} />
      </section>

      <section className="lp-sec" id="nen-tang">
        <div className="lp-eyebrow">Nền tảng</div>
        <h2>Một build, ở mọi nơi bạn chơi.</h2>
        <p className="lp-lead">Web dùng được ngay hôm nay. Overlay cho Windows và macOS đang hoàn thiện.</p>
        <div className="lp-plats">
          <div className="lp-card on">
            <span className="lp-tag on">Dùng ngay</span>
            <h3>Web</h3>
            <p>Trên điện thoại hay máy tính, tra {champs} tướng và {augs} lõi. Giữ màn hình sáng khi đang xem.</p>
            <Link className="lp-btn small primary" href="/">Mở web</Link>
          </div>
          <div className="lp-card">
            <span className="lp-tag soon">Sắp ra mắt</span>
            <h3>Windows</h3>
            <p>Overlay nằm trên game, khỏi alt-tab. Đang chờ Riot duyệt trước khi mở tải.</p>
            <a className="lp-btn small" href={GITHUB}>Báo khi ra mắt</a>
            <small className="muted">Trên GitHub, bấm Watch → Custom → Releases.</small>
          </div>
          <div className="lp-card">
            <span className="lp-tag soon">Sắp ra mắt</span>
            <h3>macOS</h3>
            <p>Cùng overlay, bản cho Mac, dùng chung mã nguồn với bản Windows. Đang hoàn thiện.</p>
            <a className="lp-btn small" href={GITHUB}>Báo khi ra mắt</a>
            <small className="muted">Trên GitHub, bấm Watch → Custom → Releases.</small>
          </div>
        </div>
      </section>

      <section className="lp-sec" id="tinh-nang">
        <div className="lp-eyebrow">Tính năng</div>
        <h2>Mọi thứ cần trước khi<br />chọn lõi đầu tiên.</h2>
        <div className="lp-feats">
          {FEATURES.map(([icon, title, text]) => (
            <div className="lp-feat" key={icon}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[icon]} /></svg>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-sec" id="thu-ngay">
        <div className="lp-eyebrow">Thử ngay</div>
        <h2>Bạn chơi tướng nào?</h2>
        <Try champions={championIndex} picks={picks} />
      </section>

      <section className="lp-sec" id="cai-dat">
        <div className="lp-eyebrow">Cài đặt · khi mở tải</div>
        <h2>Một phút là xong.</h2>
        <ol className="lp-steps">
          <li><h3>Tải app</h3><p>Tải file từ trang GitHub Releases. Chạy trực tiếp, không cần cài.</p></li>
          <li><h3>Cho phép mở</h3><p>Windows có thể cảnh báo vì app chưa ký số: bấm More info → Run anyway.</p></li>
          <li><h3>Để game Borderless</h3><p>Trong cài đặt đồ họa của game, chọn chế độ không viền. Vào trận là overlay hiện.</p></li>
        </ol>
        <p className="lp-note">Overlay đang chờ Riot duyệt, nên nút tải chưa mở.</p>
      </section>

      <section className="lp-sec" id="hoi-dap">
        <div className="lp-eyebrow">Hỏi đáp</div>
        <h2>Câu hỏi thường gặp.</h2>
        <div className="lp-faq">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-end">
        <img src={`/img/splash/${DEMO}.jpg`} alt="" />
        <div className="lp-eyebrow">Miễn phí, luôn luôn</div>
        <h2>Vào trận với<br /><span className="lp-grad">build chuẩn.</span></h2>
        <div className="lp-ctas">
          <Link className="lp-btn primary" href="/">Mở web</Link>
          <a className="lp-btn" href={GITHUB}>Star trên GitHub</a>
        </div>
      </section>
    </div>
  );
}
