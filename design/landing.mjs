// Writes the two landing-page artboards (desktop 1280 and phone 390) into the canvas from one source.
import { writeFileSync } from 'node:fs';

const GH = 'https://github.com/thuo-huynh/aram-mayhem-guide';
const hex = (id, color, grade, gc = '#7ee787') => `<div class="aug"><div class="hexo" style="background:${color}"><div class="hexi"><img src="img/a-${id}.png" alt=""></div></div><b style="color:${gc}">${grade}</b></div>`;

const overlay = `<div class="ov">
  <div class="ovh"><img src="img/c-Alistar.png" alt="" width="40" height="40" class="fr"><div style="flex:1"><div class="ovn">Alistar</div><div class="mut">Bậc A · bản 16.23</div></div><span class="mut r">Ẩn/hiện<br><b class="ink">Ctrl+Shift+A</b></span></div>
  <div class="lbl">Trang bị cốt lõi</div>
  <div class="row"><img src="img/i-3084.png" width="40" height="40" class="fr" alt=""><span class="mut">›</span><img src="img/i-2502.png" width="40" height="40" class="fr" alt=""><span class="mut">›</span><img src="img/i-3083.png" width="40" height="40" class="fr" alt=""><span style="flex:1"></span><img src="img/i-3009.png" width="32" height="32" class="fr" alt=""></div>
  <div class="row"><span class="lbl" style="width:56px">Phép</span><img src="img/s-SummonerFlash.png" width="28" height="28" class="fr" alt=""><img src="img/s-SummonerSnowball.png" width="28" height="28" class="fr" alt=""><span style="font-size:12px">Tốc Biến + Đánh Dấu</span></div>
  <div class="sep"></div>
  <div class="row" style="justify-content:space-between"><span class="lbl">Lối chơi</span><span class="pill">Chống chịu · 1/7</span></div>
  <div class="row">${hex(1375, '#eebf4f', 'S+')}${hex(1353, '#eebf4f', 'S')}${hex(1152, '#eebf4f', 'A', '#f2df6e')}</div>
  <div class="sep"></div>
  <div class="row"><span class="lbl" style="width:72px;color:#f59ade">Kim Cương</span>${hex(1361, '#f59ade', 'S+')}${hex(1015, '#f59ade', 'S')}${hex(1388, '#f59ade', 'S')}</div>
  <div class="row"><span class="lbl" style="width:72px;color:#eebf4f">Vàng</span>${hex(2102, '#eebf4f', 'S+')}${hex(1375, '#eebf4f', 'S+')}${hex(1353, '#eebf4f', 'S')}</div>
</div>`;

const features = [
  ['Bộ đồ cốt lõi', 'Ba món chính theo thứ tự, giày và phép bổ trợ được chọn nhiều nhất cho từng tướng.'],
  ['Lõi chấm điểm S+ đến D', 'Mỗi lõi so với mức trung bình của chính tướng đó, kèm số trận. Không hiện tỉ lệ thắng của lõi.'],
  ['Theo lối chơi', 'Chống chịu, chí mạng, phép thuật, hồi máu… Mỗi tướng có sẵn lối mặc định, đổi được bằng một phím.'],
  ['Tự nhận tướng', 'Overlay tự biết bạn đang chọn tướng nào, từ lúc chọn tướng tới trong trận. Không cần gõ, không cần đăng nhập.'],
  ['Không cản đường', 'Chuột bấm xuyên qua khung vào game. Ba kiểu hiển thị: đầy đủ, gọn một hàng, ẩn hẳn.'],
  ['Cập nhật mỗi ngày', 'Số liệu tự làm mới lúc 5 giờ sáng. App tải dữ liệu mới, không cần cài lại.'],
];

const platforms = [
  ['Web', 'Dùng ngay', 'on', 'Trên điện thoại hay máy tính, tra 173 tướng và 237 lõi. Giữ màn hình sáng khi đang xem.', 'Mở web', true],
  ['Windows', 'Sắp ra mắt', 'soon', 'Overlay nằm trên game, khỏi alt-tab. Đang chờ Riot duyệt trước khi mở tải.', 'Báo khi ra mắt', false],
  ['macOS', 'Sắp ra mắt', 'soon', 'Cùng overlay, bản cho Mac. Apple silicon và Intel.', 'Báo khi ra mắt', false],
];

const faq = [
  ['Có mất tiền không?', 'Không. Miễn phí, không tài khoản, không quảng cáo. Mã nguồn công khai trên GitHub.', true],
  ['Số liệu lấy từ đâu?'], ['Sao không có tỉ lệ thắng của lõi?'], ['Overlay có vi phạm luật Riot không?'], ['Có thu thập dữ liệu của tôi không?'], ['Khi nào có bản Windows và Mac?'],
];

const champs = ['Alistar', 'Yasuo', 'Seraphine', 'Jayce', 'Thresh', 'Sett', 'Ekko', 'Teemo'];

const css = `
body{margin:0}
.lp{position:relative;overflow:hidden;background:#090d14;color:#f0f4fa;font:400 15px/22px 'Be Vietnam Pro',system-ui,sans-serif}
.lp img{display:block}
.h{font-family:'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:0}
.mut{color:#a3b1c9;font-size:12px}.ink{color:#f0f4fa}.r{text-align:right;line-height:1.3}
.acc{color:#3fd8c2}
.fr{border:2px solid #c8a45c;border-radius:6px}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 22px;border-radius:999px;font-weight:600;text-decoration:none;border:1px solid #2a3750;color:#f0f4fa;background:#111826}
.btn.p{background:#3fd8c2;color:#06201c;border-color:#3fd8c2}
.btn.s{min-height:40px;padding:0 16px;font-size:14px}
.nav{display:flex;align-items:center;gap:24px;padding:16px 32px;border-bottom:1px solid #1a2333}
.logo{display:flex;align-items:center;gap:10px;font:700 22px 'Barlow Condensed',sans-serif;text-transform:uppercase}
.mark{width:28px;height:28px;background:linear-gradient(135deg,#3fd8c2,#eebf4f);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.links{display:flex;gap:6px;margin:0 auto;padding:4px;border:1px solid #1a2333;border-radius:999px}
.links span{padding:6px 14px;border-radius:999px;font-size:14px;color:#a3b1c9}
.hero{position:relative;text-align:center;padding:72px 32px 56px}
.glow{position:absolute;inset:-120px 0 auto;height:520px;background:radial-gradient(closest-side,rgba(63,216,194,.18),transparent),radial-gradient(closest-side at 70% 60%,rgba(238,191,79,.12),transparent);pointer-events:none}
.badge{display:inline-flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border:1px solid #2a3750;border-radius:999px;font-size:13px;color:#a3b1c9;background:#0d131d}
.badge b{padding:2px 10px;border-radius:999px;background:#3fd8c2;color:#06201c;font-size:12px}
.hero h1{font:700 84px/0.95 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:24px 0 20px}
.grad{background:linear-gradient(90deg,#3fd8c2,#eebf4f);-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{max-width:620px;margin:0 auto;font-size:18px;line-height:28px;color:#c9d3e3}
.ctas{display:flex;justify-content:center;gap:12px;margin:32px 0 24px;flex-wrap:wrap}
.stats{display:inline-flex;gap:28px;padding:10px 22px;border:1px solid #1a2333;border-radius:999px;background:#0d131d;font-size:13px;color:#a3b1c9}
.stats b{color:#3fd8c2;font:700 20px 'Barlow Condensed',sans-serif;margin-right:4px}
.fine{margin-top:14px;font-size:12px;color:#6f7d95}
.stage{position:relative;margin:0 32px;height:620px;border:1px solid #2a3750;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.stage>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.85) brightness(.55)}
.stage .ov{position:absolute;top:40px;right:28px}
.ov{width:300px;box-sizing:border-box;padding:12px;display:flex;flex-direction:column;gap:9px;background:rgba(9,13,20,.95);border:1px solid rgba(200,164,92,.55);border-radius:10px}
.ovh{display:flex;align-items:center;gap:10px}.ovn{font:700 22px/1 'Barlow Condensed',sans-serif;text-transform:uppercase}
.lbl{font:700 13px 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#a3b1c9}
.row{display:flex;align-items:center;gap:6px}
.sep{height:1px;background:rgba(255,255,255,.12)}
.pill{padding:2px 10px;border:1px solid #3fd8c2;border-radius:999px;font-size:12px;font-weight:600;color:#3fd8c2}
.aug{display:flex;flex-direction:column;align-items:center;gap:2px;width:54px}.aug b{font:700 12px/1 'Barlow Condensed',sans-serif}
.hexo{width:34px;height:34px;padding:2px;box-sizing:border-box;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.hexi{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#151d2e;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}.hexi img{width:24px;height:24px}
.keys{position:absolute;left:28px;bottom:28px;display:flex;flex-direction:column;gap:10px;max-width:420px}
.keys h3{font:700 34px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0}
.seg{display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:rgba(9,13,20,.9);border:1px solid #2a3750}
.seg span{padding:6px 14px;border-radius:999px;font-size:13px;color:#a3b1c9}.seg span.on{background:#3fd8c2;color:#06201c;font-weight:600}
kbd{padding:2px 8px;border:1px solid #2a3750;border-bottom-width:2px;border-radius:6px;background:#111826;font:600 12px 'Be Vietnam Pro',sans-serif;color:#f0f4fa}
.sec{padding:96px 32px 0}
.eyebrow{font:700 14px 'Barlow Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#3fd8c2}
.sec h2{font:700 54px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:10px 0 14px}
.sec .lead{margin:0;max-width:640px}
.plats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:36px}
.card{display:flex;flex-direction:column;gap:12px;padding:24px;border:1px solid #2a3750;border-radius:16px;background:#0f1621}
.card.on{border-color:#3fd8c2;box-shadow:inset 0 0 0 1px rgba(63,216,194,.3)}
.card h3{font:700 32px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0}
.tag{align-self:flex-start;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600}
.tag.on{background:rgba(63,216,194,.15);color:#3fd8c2}.tag.soon{background:rgba(238,191,79,.14);color:#eebf4f}
.card p{margin:0;color:#c9d3e3;flex:1}
.feats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:36px}
.feat{padding:24px;border:1px solid #1f2a3c;border-radius:16px;background:#0d131d}
.feat i{display:block;width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,rgba(63,216,194,.25),rgba(238,191,79,.18));margin-bottom:14px}
.feat h4{font:700 22px 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0 0 6px}
.feat p{margin:0;color:#a3b1c9;font-size:14px;line-height:21px}
.try{margin-top:32px;padding:24px;border:1px solid #2a3750;border-radius:16px;background:#0f1621}
.try input{width:100%;box-sizing:border-box;min-height:52px;padding:0 18px;border:1px solid #a3b1c9;border-radius:10px;background:#111826;color:#a3b1c9;font:inherit;font-size:16px}
.chs{display:grid;grid-template-columns:repeat(8,1fr);gap:10px;margin-top:16px}
.ch{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border:1px solid #2a3750;border-radius:10px;background:#111826;font-size:12px;font-weight:600}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:36px}
.step{padding:24px;border:1px dashed #2a3750;border-radius:16px}
.step b{display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:50%;background:#111826;border:1px solid #2a3750;font:700 18px 'Barlow Condensed',sans-serif;color:#3fd8c2;margin-bottom:12px}
.step h4{font:700 22px 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0 0 6px}
.step p{margin:0;color:#a3b1c9;font-size:14px}
.faq{display:flex;flex-direction:column;gap:10px;margin-top:32px;max-width:820px}
.q{padding:18px 22px;border:1px solid #1f2a3c;border-radius:14px;background:#0d131d;display:flex;flex-direction:column;gap:8px}
.q div{display:flex;justify-content:space-between;font-weight:600}.q div span{color:#a3b1c9}
.q p{margin:0;color:#a3b1c9;font-size:14px}
.end{position:relative;margin:96px 32px 0;padding:64px 32px;text-align:center;border:1px solid #2a3750;border-radius:20px;overflow:hidden}
.end>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.8) brightness(.3)}
.end>*:not(img){position:relative}
.end h2{font:700 64px/0.95 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:0 0 14px}
.foot{display:flex;justify-content:space-between;gap:24px;padding:40px 32px;font-size:12px;color:#6f7d95}
.note{margin-top:14px;font-size:13px;color:#6f7d95}
/* phone */
.m .nav{padding:14px 16px}.m .links{display:none}
.m .hero{padding:48px 16px 40px}.m .hero h1{font-size:52px}.m .lead{font-size:16px;line-height:24px}
.m .stats{gap:14px;padding:8px 14px}
.m .stage{margin:0 16px;height:640px}.m .stage .ov{left:50%;right:auto;top:20px;transform:translateX(-50%)}.m .keys{left:16px;right:16px;bottom:20px}.m .keys h3{font-size:26px}
.m .sec{padding:64px 16px 0}.m .sec h2{font-size:38px}
.m .plats,.m .feats,.m .steps{grid-template-columns:1fr}
.m .chs{grid-template-columns:repeat(4,1fr)}
.m .end{margin:64px 16px 0;padding:44px 20px}.m .end h2{font-size:42px}
.m .foot{flex-direction:column;padding:32px 16px}
`;

const body = phone => `<div class="lp${phone ? ' m' : ''}" style="width:${phone ? 390 : 1280}px">
<header class="nav"><div class="logo"><span class="mark"></span>ARAM Hỗn Loạn</div>
<nav class="links"><span>Overlay</span><span>Nền tảng</span><span>Tính năng</span><span>Thử ngay</span><span>Hỏi đáp</span></nav>
<a class="btn p s" href="#">Mở web</a></header>

<section class="hero"><div class="glow"></div>
<span class="badge"><b>Mới</b>Dữ liệu bản 16.23 · miễn phí &amp; mã nguồn mở</span>
<h1 class="h">Chọn lõi đúng,<br><span class="grad">lên đồ chuẩn.</span></h1>
<p class="lead">Build soạn sẵn cho từng tướng ARAM Hỗn Loạn: trang bị, giày, phép và những lõi hợp nhất theo lối chơi. Xem trên web, hoặc ngay trong trận với overlay.</p>
<div class="ctas"><a class="btn p" href="#">Mở web, dùng ngay</a><a class="btn" href="${GH}">Xem trên GitHub</a></div>
<div class="stats"><span><b>173</b>tướng</span><span><b>237</b>lõi</span><span><b>Mỗi</b>ngày cập nhật</span></div>
<div class="fine">Không tài khoản · không quảng cáo · số liệu aramhex-data (CC BY-NC)</div>
</section>

<div class="stage"><img src="img/splash.jpg" alt="">${overlay}
<div class="keys"><span class="eyebrow">Overlay trong trận</span><h3>Build hiện ngay trên game,<br>khỏi alt-tab.</h3>
<div class="seg"><span class="on">Đầy đủ</span><span>Gọn</span><span>Ẩn</span></div>
<div class="mut"><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>A</kbd> đổi kiểu · <kbd>S</kbd> đổi lối chơi · <kbd>D</kbd> kéo vị trí</div></div></div>

<section class="sec"><div class="eyebrow">Nền tảng</div><h2 class="h">Một build, ở mọi nơi bạn chơi.</h2>
<p class="lead">Web dùng được ngay hôm nay. Overlay cho Windows và macOS đang hoàn thiện.</p>
<div class="plats">${platforms.map(([n, t, k, d, b, p]) => `<div class="card${k === 'on' ? ' on' : ''}"><span class="tag ${k}">${t}</span><h3>${n}</h3><p>${d}</p><a class="btn s${p ? ' p' : ''}" href="#">${b}</a></div>`).join('')}</div></section>

<section class="sec"><div class="eyebrow">Tính năng</div><h2 class="h">Mọi thứ cần trước khi<br>chọn lõi đầu tiên.</h2>
<div class="feats">${features.map(([t, d]) => `<div class="feat"><i></i><h4>${t}</h4><p>${d}</p></div>`).join('')}</div></section>

<section class="sec"><div class="eyebrow">Thử ngay</div><h2 class="h">Bạn chơi tướng nào?</h2>
<div class="try"><input value="" placeholder="Gõ tên tướng, ví dụ Yasuo"><div class="chs">${champs.map(c => `<div class="ch"><img src="img/c-${c}.png" width="56" height="56" class="fr" alt="">${c}</div>`).join('')}</div></div></section>

<section class="sec"><div class="eyebrow">Cài đặt · khi mở tải</div><h2 class="h">Một phút là xong.</h2>
<div class="steps"><div class="step"><b>1</b><h4>Tải app</h4><p>Tải file từ trang GitHub Releases. Chạy trực tiếp, không cần cài.</p></div>
<div class="step"><b>2</b><h4>Cho phép mở</h4><p>Windows có thể cảnh báo vì app chưa ký số: bấm More info → Run anyway.</p></div>
<div class="step"><b>3</b><h4>Để game Borderless</h4><p>Trong cài đặt đồ họa của game, chọn chế độ không viền. Vào trận là overlay hiện.</p></div></div>
<p class="note">Overlay đang chờ Riot duyệt, nên nút tải chưa mở.</p></section>

<section class="sec"><div class="eyebrow">Hỏi đáp</div><h2 class="h">Câu hỏi thường gặp.</h2>
<div class="faq">${faq.map(([q, a, open]) => `<div class="q"><div>${q}<span>${open ? '−' : '+'}</span></div>${open ? `<p>${a}</p>` : ''}</div>`).join('')}</div></section>

<section class="end"><img src="img/splash.jpg" alt=""><div class="eyebrow">Miễn phí, luôn luôn</div><h2 class="h">Vào trận với<br><span class="grad">build chuẩn.</span></h2>
<div class="ctas"><a class="btn p" href="#">Mở web</a><a class="btn" href="${GH}">Star trên GitHub</a></div></section>

<footer class="foot"><span>Số liệu: aramhex-data (CC BY-NC 4.0). Tên và hình © Riot Games. Không liên kết với Riot Games.</span><span>Mã nguồn MIT · GitHub</span></footer>
</div>`;

const page = (title, phone, h) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Be+Vietnam+Pro:wght@400;600&display=swap">
<style>${css}</style>
</helmet>
${body(phone)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${phone ? 390 : 1280},"height":${h}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;

const dir = new URL('./canvas/project/', import.meta.url);
writeFileSync(new URL('LandingDesktop.dc.html', dir), page('Giới thiệu · máy tính', false, 4640));
writeFileSync(new URL('Landing.dc.html', dir), page('Giới thiệu · điện thoại', true, 6200));
