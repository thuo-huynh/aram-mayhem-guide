// Writes the four artboards (plus static previews in preview/ for local viewing).
import fs from 'fs';
const out = 'canvas/project/';
const C = { bg: '#090d14', panel: '#111826', line: '#2a3750', ink: '#f0f4fa', muted: '#a3b1c9', accent: '#3fd8c2', frame: '#c8a45c', silver: '#c3ccd6', gold: '#eebf4f', prismatic: '#f59ade' };
const head = "'Barlow Condensed', 'Arial Narrow', sans-serif", body = "'Be Vietnam Pro', system-ui, sans-serif";
const font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Be+Vietnam+Pro:wght@400;600&display=swap">';
const muted = `font:400 12px/18px ${body};color:${C.muted}`;
const panel = `background:${C.panel};border:1px solid ${C.line};border-radius:8px`;
const img = (f, s, extra = '') => `<img src="img/${f}" alt="" width="${s}" height="${s}" style="display:block;flex:none;width:${s}px;height:${s}px;${extra}">`;
const framed = (f, s, c = C.frame) => img(f, s, `box-sizing:border-box;border:2px solid ${c};border-radius:6px`);
const hexClip = 'clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)';
// Augment art is a light glyph on transparency, so it sits inside a rarity-coloured hexagon.
const hex = (id, s, c) => `<div style="flex:none;width:${s}px;height:${s}px;padding:2px;box-sizing:border-box;background:${c};${hexClip}"><div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#151d2e;${hexClip}">${img(`a-${id}.png`, Math.round(s * 0.74))}</div></div>`;

const R = { silver: ['Bạc', C.silver], gold: ['Vàng', C.gold], prismatic: ['Kim Cương', C.prismatic] };
const A = {
  silver: [[1319, 'Nâng Cấp Hiến Tế', '57.1', '24.366', 'Áo Choàng Hắc Quang và Khiên Thái Dương cho vàng theo mục tiêu trúng Hiến Tế. Nhận 250 vàng.'], [3262, 'Nổ Slime', '56.7', '17.463', 'Định kỳ nổ nhớt ra xung quanh, gây sát thương phép lên địch ở gần.'], [1060, 'Linh Hồn Rồng Nước', '54.4', '5.551', 'Gây sát thương lên địch sẽ hồi nhiều máu và năng lượng.'], [1305, 'Ngày Tập Chân', '54.3', '13.373', 'Nhận tốc độ di chuyển và kháng làm chậm.']],
  gold: [[1375, 'Kẻ Nuốt Chửng Linh Hồn', '59.5', '30.670', 'Làm bất động tướng địch sẽ tăng máu tối đa.'], [2102, 'Lò Luyện Áp Suất', '57.9', '22.997', 'Liên tục thiêu đốt cộng dồn các tướng địch ở gần. Kèm nhiệm vụ.'], [1353, 'Động Cơ Đỡ Đòn', '55.5', '68.465', 'Tham gia hạ gục tăng kích cỡ và máu tối đa.'], [1401, 'Siêu Tăng Trưởng', '54.7', '25.391', 'Phép bổ trợ: phóng to, hất tung địch ở gần và tăng máu tối đa.']],
  prismatic: [[1361, 'Sự Sụp Đổ Của Icathia', '59.8', '15.622', 'Nhiệm vụ: sở hữu Khiên Thái Dương và Áo Choàng Hắc Quang.'], [1015, 'Vòng Tròn Tử Thần', '56.4', '7.352', 'Hồi máu của bạn gây sát thương phép lên tướng địch gần nhất.'], [1349, 'Thức Tỉnh Tối Thượng', '56.3', '16.041', 'Dùng chiêu cuối sẽ làm mới các kỹ năng cơ bản.'], [1388, 'Đệ Quy Vô Hạn', '56.3', '19.441', 'Nhận điểm hồi kỹ năng, cộng thêm khi tham gia hạ gục.']] };

const stat = (w, g, size) => `<div style="text-align:right;flex:none"><div style="font:700 ${size}px/1.1 ${head};color:${C.accent}">${w}%</div><div style="${muted}">${g} trận</div></div>`;
const augments = k => {
  const c = R[k][1], [top, ...rest] = A[k];
  const first = `<li style="${panel};border-color:${c};padding:16px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">
<span style="font:700 14px ${head};letter-spacing:.08em;color:${c}">LÕI MẠNH NHẤT</span>${hex(top[0], 104, c)}
<strong style="font:700 24px/28px ${head}">${top[1]}</strong><span style="${muted}">${top[4]}</span>
<span style="font:700 34px/1 ${head};color:${C.accent}">${top[2]}%</span><span style="${muted}">${top[3]} trận</span></li>`;
  const others = rest.map((a, i) => `<li style="${panel};padding:10px;display:flex;gap:10px;align-items:center"><span style="font:700 18px ${head};color:${C.muted};width:12px">${i + 2}</span>${hex(a[0], 56, c)}<div style="flex:1;min-width:0"><div style="font:600 14px/19px ${body}">${a[1]}</div><div style="${muted}">${a[4]}</div></div>${stat(a[2], a[3], 22)}</li>`).join('');
  return `<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px">${first}${others}</ol>`;
};

const h2 = (t, c = C.ink) => `<h2 style="margin:8px 0 0;font:700 22px/26px ${head};letter-spacing:.04em;text-transform:uppercase;color:${c}">${t}</h2>`;
const builds = [[[['3084', 'Trái Tim Khổng Thần'], ['2502', 'Áo Choàng Diệt Vong'], ['3083', 'Giáp Máu Warmog']], '54.8', '98.253'], [[['3084', 'Trái Tim Khổng Thần'], ['3083', 'Giáp Máu Warmog'], ['2502', 'Áo Choàng Diệt Vong']], '53.0', '187.586'], [[['3084', 'Trái Tim Khổng Thần'], ['3119', 'Băng Giáp'], ['2502', 'Áo Choàng Diệt Vong']], '52.6', '49.247']];
const arrow = `<span aria-hidden="true" style="color:${C.muted}">›</span>`;
const items = `${h2('Trang bị cốt lõi')}${builds.map(([it, w, g]) => `<div style="${panel};padding:12px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="display:flex;align-items:center;gap:6px">${it.map(([id, n]) => `<img src="img/i-${id}.png" alt="${n}" title="${n}" width="48" height="48" style="box-sizing:border-box;border:2px solid ${C.frame};border-radius:6px">`).join(arrow)}</div>${stat(w, g, 22)}</div>`).join('')}`;
const spells = `${h2('Phép bổ trợ')}${[[['SummonerFlash', 'SummonerSnowball'], 'Tốc Biến + Đánh Dấu', '52.6', '437.230'], [['SummonerFlash', 'SummonerHaste'], 'Tốc Biến + Tốc Hành', '50.1', '16.644']].map(([ic, n, w, g]) => `<div style="${panel};padding:12px;display:flex;align-items:center;gap:8px">${ic.map(s => framed(`s-${s}.png`, 40)).join('')}<span style="flex:1;font-size:13px">${n}</span>${stat(w, g, 22)}</div>`).join('')}`;

const hero = (back, h, pos) => `<header style="position:relative;height:${h}px;border-radius:10px;overflow:hidden;border:1px solid ${C.line}">
<img src="img/splash.jpg" alt="" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">
<a href="${back}" style="position:absolute;top:8px;left:8px;display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:6px;background:rgba(9,13,20,.88);text-decoration:none;font-size:13px">← Tất cả tướng</a>
<div style="position:absolute;left:0;right:0;bottom:0;padding:12px;background:rgba(9,13,20,.86);display:flex;gap:12px;align-items:center">${framed('c-Alistar.png', 64)}<div style="flex:1"><h1 style="margin:0;font:700 34px/36px ${head};text-transform:uppercase">Alistar</h1><div style="${muted}">Hạng 29/173 · 459.539 trận</div></div>${stat('52.5', 'thắng', 34).replace(' trận<', '<')}</div></header>`;

const foot = `<footer style="${muted};border-top:1px solid ${C.line};padding-top:12px">Số liệu: aramhex-data (CC BY-NC 4.0) · máy chủ Trung Quốc · bản 16.23. Tỉ lệ thắng là tương quan. Hình ảnh © Riot Games; web không liên kết với Riot Games.</footer>`;
const wrap = (inner) => `<div style="min-height:100%;box-sizing:border-box;background:${C.bg};color:${C.ink};font:400 15px/22px ${body}"><main style="max-width:1200px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px">${inner}</main></div>`;
const css = `body{margin:0;background:${C.bg}}a{color:${C.accent}}a:hover{color:${C.ink}}a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid ${C.accent};outline-offset:2px}`;
const page = (title, w, h, inner, logic = 'renderVals(){return {}}') => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${font}
<style>${css}</style>
</helmet>
${wrap(inner)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
${logic}
}
</script>
</body>
</html>
`;
fs.mkdirSync('preview', { recursive: true });
const preview = (name, inner) => fs.writeFileSync(`preview/${name}.html`, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${font}<style>${css}</style>${wrap(inner).replaceAll('src="img/', 'src="../canvas/project/img/')}`);

const tab = (k, on, bg, fg, click) => `<button type="button" ${click} aria-pressed="${on}" style="flex:1;min-height:44px;border-radius:6px;border:2px solid ${R[k][1]};background:${bg};color:${fg};font:700 18px ${head};text-transform:uppercase;cursor:pointer">${R[k][0]}</button>`;
const tabs = f => `<nav aria-label="Độ hiếm lõi" style="display:flex;gap:8px">${Object.keys(R).map(f).join('')}</nav>`;
put('Main', page('Trang tướng, điện thoại', 390, 1340, `${hero('Home.dc.html', 220, '60% 20%')}
${tabs(k => tab(k, `{{ ${k}.on }}`, `{{ ${k}.bg }}`, `{{ ${k}.fg }}`, `onClick="{{ ${k}.pick }}"`))}
${Object.keys(R).map(k => `<sc-if value="{{ ${k}.on }}" hint-placeholder-val="{{ ${k === 'gold'} }}">${augments(k)}</sc-if>`).join('\n')}
${items}${spells}${foot}`, `state={r:'gold'};
renderVals(){const v={};for(const [k,c] of Object.entries(${JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v[1]])))})){const on=this.state.r===k;v[k]={on,bg:on?c:'${C.bg}',fg:on?'${C.bg}':'${C.ink}',pick:()=>this.setState({r:k})}}return v}`));
preview('champion-mobile', `${hero('#', 220, '60% 20%')}${tabs(k => tab(k, k === 'gold', k === 'gold' ? R[k][1] : C.bg, k === 'gold' ? C.bg : C.ink, ''))}${augments('gold')}${items}${spells}${foot}`);

const desk = back => `${hero(back, 340, '50% 22%')}
<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">${Object.entries(R).map(([k, [n, c]]) => `<section style="flex:1 1 320px;display:flex;flex-direction:column;gap:8px">${h2('Lõi ' + n, c)}${augments(k)}</section>`).join('')}</div>
<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start"><section style="flex:1 1 320px;display:flex;flex-direction:column;gap:8px">${items}</section><section style="flex:1 1 320px;display:flex;flex-direction:column;gap:8px">${spells}</section></div>${foot}`;
put('ChampionDesktop', page('Trang tướng, máy tính', 1280, 1440, desk('HomeDesktop.dc.html')));
preview('champion-desktop', desk('#'));

const champs = [['Yasuo', 'Yasuo', '58.6'], ['TwistedFate', 'Twisted Fate', '56.4'], ['Fiora', 'Fiora', '55.8'], ['Kayle', 'Kayle', '55.6'], ['Belveth', 'Bel’Veth', '55.2'], ['XinZhao', 'Xin Zhao', '55.1'], ['TahmKench', 'Tahm Kench', '55.1'], ['Gwen', 'Gwen', '54.4'], ['Rell', 'Rell', '54.4'], ['Sona', 'Sona', '54.2'], ['Poppy', 'Poppy', '54.2'], ['Morgana', 'Morgana', '54.1'], ['Janna', 'Janna', '53.9'], ['Ekko', 'Ekko', '53.9'], ['Lillia', 'Lillia', '53.8'], ['Teemo', 'Teemo', '53.8'], ['MasterYi', 'Master Yi', '53.6'], ['Ambessa', 'Ambessa', '53.4']].map(([id, n, w]) => ({ id, n, w }));
const champCard = (link, src, n, w) => `<a href="${link}" style="${panel};display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;text-decoration:none;color:${C.ink};text-align:center"><img src="${src}" alt="" width="72" height="72" style="box-sizing:border-box;border:2px solid ${C.frame};border-radius:6px"><span style="font:600 12px/18px ${body}">${n}</span><span style="font:700 18px ${head};color:${C.accent}">${w}%</span></a>`;
const homeBody = (min, grid) => `<header><h1 style="margin:0;font:700 40px/44px ${head};letter-spacing:.03em">ARAM HỖN LOẠN</h1><p style="margin:4px 0 0;color:${C.muted}">Chọn tướng để xem lõi mạnh nhất.</p></header>
<label style="display:flex;flex-direction:column;gap:4px;font:600 14px ${body}">Tìm tướng<input type="search" onInput="{{ type }}" placeholder="Ví dụ: Yasuo" style="min-height:48px;padding:0 16px;border-radius:8px;border:1px solid ${C.muted};background:${C.panel};color:${C.ink};font:400 16px ${body}"></label>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${min}px,1fr));gap:8px">${grid}</div>
<p style="margin:0;${muted}">18 tướng đầu theo tỉ lệ thắng; bản thật có đủ 173. Ô nào cũng mở trang mẫu Alistar.</p>${foot}`;
// Image paths are written out per champion so the canvas can see every linked file.
const home = (title, w, h, min, link) => page(title, w, h, homeBody(min, champs.map(c => `<sc-if value="{{ show.${c.id} }}" hint-placeholder-val="{{ true }}">${champCard(link, `img/c-${c.id}.png`, c.n, c.w)}</sc-if>`).join('')), `state={q:''};
renderVals(){const q=this.state.q.toLowerCase(),show={};for(const [id,n] of ${JSON.stringify(champs.map(c => [c.id, c.n.toLowerCase()]))})show[id]=n.includes(q);return {show,type:e=>this.setState({q:e.target.value})}}`);
put('Home', home('Trang chủ, điện thoại', 390, 1100, 104, 'Main.dc.html'));
put('HomeDesktop', home('Trang chủ, máy tính', 1280, 800, 128, 'ChampionDesktop.dc.html'));
preview('home', homeBody(104, champs.map(c => champCard('#', `img/c-${c.id}.png`, c.n, c.w)).join('')));
function put(n, s) { fs.writeFileSync(out + n + '.dc.html', s); }

// Tier list and augment ranking (data from lists-data.mjs).
const L = JSON.parse(fs.readFileSync('lists.json', 'utf8'));
const nav = (active, suffix) => `<nav aria-label="Mục chính" style="display:flex;gap:8px;flex-wrap:wrap">${[['Tướng', 'Home'], ['Xếp hạng', 'TierList'], ['Lõi', 'Augments']].map(([n, f]) => `<a href="${f === 'Home' && suffix ? 'HomeDesktop' : f + suffix}.dc.html"${n === active ? ' aria-current="page"' : ''} style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:6px;border:1px solid ${n === active ? C.accent : C.line};text-decoration:none;font:700 18px ${head};text-transform:uppercase;color:${n === active ? C.accent : C.ink}">${n}</a>`).join('')}</nav>`;
const title = (t, sub) => `<header><h1 style="margin:0;font:700 34px/38px ${head};text-transform:uppercase">${t}</h1><p style="margin:4px 0 0;${muted}">${sub}</p></header>`;
const tierColor = { S: '#ff8a80', A: '#ffb866', B: '#f2df6e', C: '#9fe08a', D: '#8fc7ff' };
const tierRule = { S: 'từ 54%', A: '52–54%', B: '50–52%', C: '48–50%', D: 'dưới 48%' };
const tierBody = (suffix, link) => `${nav('Xếp hạng', suffix)}${title('Xếp hạng tướng', 'Bậc theo tỉ lệ thắng. Mỗi bậc hiện tối đa 10 tướng.')}
${Object.entries(L.tiers).map(([t, list]) => `<section style="${panel};display:flex;flex-wrap:wrap;overflow:hidden"><h2 style="margin:0;flex:0 0 76px;padding:12px 8px;background:${tierColor[t]};color:${C.bg};text-align:center;font:700 34px/1.1 ${head}">${t}<span style="display:block;font:600 11px/16px ${body}">${tierRule[t]}<br>${L.counts[t]} tướng</span></h2><div style="flex:1 1 220px;padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px">${list.map(c => champCard(link, `img/c-${c.id}.png`, c.n, c.w)).join('')}</div></section>`).join('')}${foot}`;
const augBody = suffix => `${nav('Lõi', suffix)}${title('Lõi mạnh nhất', 'Tính chung mọi tướng, ít nhất 10.000 trận.')}
<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">${Object.entries(R).map(([k, [n, c]]) => `<section style="flex:1 1 320px;display:flex;flex-direction:column;gap:8px">${h2('Lõi ' + n, c)}<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px">${L.augments[k].map((a, i) => `<li style="${panel};padding:10px;display:flex;gap:10px;align-items:center"><span style="font:700 18px ${head};color:${C.muted};width:12px">${i + 1}</span>${hex(a.id, 56, c)}<strong style="flex:1;font:600 14px/19px ${body}">${a.n}</strong>${stat(a.w, a.g, 22)}</li>`).join('')}</ol></section>`).join('')}</div>${foot}`;
for (const [suffix, w, device, link] of [['', 390, 'điện thoại', 'Main.dc.html'], ['Desktop', 1280, 'máy tính', 'ChampionDesktop.dc.html']]) {
  put('TierList' + suffix, page('Xếp hạng tướng, ' + device, w, suffix ? 1100 : 2500, tierBody(suffix, link)));
  put('Augments' + suffix, page('Bảng lõi, ' + device, w, suffix ? 1000 : 2200, augBody(suffix)));
}
preview('tier', tierBody('Desktop', '#'));
preview('augments', augBody('Desktop'));
// Section links on both home screens.
for (const [f, s] of [['Home', ''], ['HomeDesktop', 'Desktop']]) fs.writeFileSync(out + f + '.dc.html', fs.readFileSync(out + f + '.dc.html', 'utf8').replace('<header>', nav('Tướng', s) + '<header>'));
