// One-off generator: tokens, design-system files and four artboards from one data set.
import fs from 'fs';
const now = new Date().toISOString();
const put = (f, s) => { fs.mkdirSync(f.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s, null, 1)); };
const C = { bg: '#0e1216', surface: '#171d24', 'surface-2': '#212a33', line: '#33404c', ink: '#eef3f6', 'ink-muted': '#a5b5c2', accent: '#3fd8c2', 'on-accent': '#06201c', silver: '#c3ccd6', gold: '#eebf4f', prismatic: '#f59ade' };
const use = { bg: 'Nền trang.', surface: 'Thẻ, hàng lõi.', 'surface-2': 'Ô icon.', line: 'Viền trang trí.', ink: 'Chữ chính.', 'ink-muted': 'Chữ phụ: số trận, ghi chú.', accent: 'Tỉ lệ thắng, focus, hành động.', 'on-accent': 'Chữ trên accent.', silver: 'Độ hiếm Bạc.', gold: 'Độ hiếm Vàng.', prismatic: 'Độ hiếm Kim Cương.' };
const head = "'Barlow Condensed', 'Arial Narrow', sans-serif", body = "'Be Vietnam Pro', system-ui, sans-serif";
const ds = 'ds/project/', can = 'canvas/project/';

put(ds + 'tokens.json', { name: 'ARAM Hỗn Loạn', version: 1,
  color: { themes: [{ id: 'dark', name: 'Dark' }], tokens: Object.entries(C).map(([n, v]) => ({ name: n, value: { dark: v }, usage: use[n] })) },
  type: { fonts: [], families: { display: head, sans: body }, groups: [
    { name: 'Display', family: 'display', styles: [{ name: 'title', fontSize: '34px', lineHeight: '38px', fontWeight: 700 }, { name: 'stat', fontSize: '24px', lineHeight: '28px', fontWeight: 700 }] },
    { name: 'Text', family: 'sans', styles: [{ name: 'body', fontSize: '15px', lineHeight: '22px', fontWeight: 400 }, { name: 'label', fontSize: '14px', lineHeight: '20px', fontWeight: 600 }, { name: 'caption', fontSize: '12px', lineHeight: '18px', fontWeight: 400 }] }] },
  spacing: { tokens: [4, 8, 12, 16, 24, 32].map(n => ({ name: 'space-' + n, value: n + 'px', usage: 'Bước giãn cách ' + n + 'px.' })) },
  radius: { tokens: [['radius-sm', '6px', 'Ô icon.'], ['radius-md', '10px', 'Hàng, thẻ, ô nhập.'], ['radius-pill', '999px', 'Tab, nhãn.']].map(([name, value, usage]) => ({ name, value, usage })) } });

put(ds + 'README.md', `# ARAM Hỗn Loạn

Web tra nhanh lõi mạnh nhất theo tướng, dùng ngay trong lúc chọn lõi. Ưu tiên điện thoại, đọc lướt trong vài giây.

## Nội dung
- Tiếng Việt, ngắn, dùng tên chính thức của tướng, lõi, trang bị.
- Số liệu luôn đi kèm số trận. Ghi nguồn: aramhex-data (CC BY-NC 4.0), máy chủ Trung Quốc, kèm số bản.
- Tỉ lệ thắng là tương quan, đừng viết "lõi này giúp bạn thắng".

## Hình ảnh
- Nền tối \`bg\`, thẻ \`surface\`. Không gradient, không viền trái màu.
- \`accent\` dành cho tỉ lệ thắng và focus.
- Độ hiếm: \`silver\`, \`gold\`, \`prismatic\`, luôn đi kèm chữ Bạc / Vàng / Kim Cương.
- Tiêu đề và số: Barlow Condensed. Chữ thường: Be Vietnam Pro.
- Vùng chạm tối thiểu 44px.

## Icon
Ảnh tướng, trang bị, phép bổ trợ từ Data Dragon; icon lõi từ CommunityDragon. Icon lõi đặt trong lục giác viền theo độ hiếm.
`);

const font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Be+Vietnam+Pro:wght@400;600&display=swap">';
const abbr = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const tile = (n, c, s = 44) => `<div aria-hidden="true" style="width:${s}px;height:${s}px;box-sizing:border-box;flex:none;border-radius:6px;background:${C['surface-2']};border:2px solid ${c};display:flex;align-items:center;justify-content:center;font:700 16px ${head};color:${C.ink}">${abbr(n)}</div>`;
const R = { silver: ['Bạc', C.silver], gold: ['Vàng', C.gold], prismatic: ['Kim Cương', C.prismatic] };
const A = {
  silver: [['Nâng Cấp Hiến Tế', '57.1', '24.366', 'Áo Choàng Hắc Quang và Khiên Thái Dương cho vàng theo mục tiêu trúng Hiến Tế. Nhận 250 vàng.'], ['Nổ Slime', '56.7', '17.463', 'Định kỳ tự nổ nhớt ra xung quanh, gây sát thương phép lên địch ở gần.'], ['Linh Hồn Rồng Nước', '54.4', '5.551', 'Gây sát thương lên địch sẽ hồi nhiều máu và năng lượng.'], ['Ngày Tập Chân', '54.3', '13.373', 'Nhận tốc độ di chuyển và kháng làm chậm.']],
  gold: [['Kẻ Nuốt Chửng Linh Hồn', '59.5', '30.670', 'Làm bất động tướng địch sẽ tăng máu tối đa.'], ['Lò Luyện Áp Suất', '57.9', '22.997', '[Mô tả lõi]'], ['Động Cơ Đỡ Đòn', '55.5', '68.465', 'Tham gia hạ gục tăng kích cỡ và máu tối đa; mất một phần cộng dồn khi bị hạ.'], ['Siêu Tăng Trưởng', '54.7', '25.391', 'Phép bổ trợ: phóng to, hất tung địch ở gần và tăng máu tối đa.']],
  prismatic: [['Sự Sụp Đổ Của Icathia', '59.8', '15.622', 'Nhận Tàn Tích Của Bami. Nhiệm vụ: sở hữu Khiên Thái Dương và Áo Choàng Hắc Quang.'], ['Vòng Tròn Tử Thần', '56.4', '7.352', 'Một phần hồi máu của bạn gây sát thương phép lên tướng địch gần nhất.'], ['Thức Tỉnh Tối Thượng', '56.3', '16.041', 'Dùng chiêu cuối sẽ làm mới các kỹ năng cơ bản.'], ['Đệ Quy Vô Hạn', '56.3', '19.441', 'Nhận điểm hồi kỹ năng, cộng thêm mỗi khi tham gia hạ gục.']] };
const muted = `font:400 12px/18px ${body};color:${C['ink-muted']}`;
const card = `background:${C.surface};border-radius:10px;padding:12px`;
const row = (a, i, c) => `<li style="${card};display:flex;gap:12px;align-items:flex-start">${tile(a[0], c)}<div style="flex:1;min-width:0"><div style="font:600 14px/20px ${body}">${i + 1}. ${a[0]}</div><div style="${muted}">${a[3]}</div></div><div style="text-align:right;flex:none"><div style="font:700 24px/26px ${head};color:${C.accent}">${a[1]}%</div><div style="${muted}">${a[2]} trận</div></div></li>`;
const list = k => `<ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px">${A[k].map((a, i) => row(a, i, R[k][1])).join('')}</ol>`;
const champs = [['Yasuo', '58.6'], ['Twisted Fate', '56.4'], ['Fiora', '55.8'], ['Kayle', '55.6'], ['Bel’Veth', '55.2'], ['Xin Zhao', '55.1'], ['Tahm Kench', '55.1'], ['Gwen', '54.4'], ['Rell', '54.4'], ['Sona', '54.2'], ['Poppy', '54.2'], ['Morgana', '54.1'], ['Janna', '53.9'], ['Ekko', '53.9'], ['Lillia', '53.8'], ['Teemo', '53.8'], ['Master Yi', '53.6'], ['Ambessa', '53.4']];
const champCard = `display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px;border-radius:10px;background:${C.surface};text-decoration:none;color:${C.ink};text-align:center`;

const prev = (group, h, html) => `<!-- @dsCard group="${group}" height=${h} -->\n<!doctype html><meta charset="utf-8">${font}<body style="margin:0;padding:16px;background:${C.bg};color:${C.ink};font-family:${body}">${html}</body>`;
put(ds + 'components/AugmentRow/README.md', 'Một hàng lõi: hạng, tên, mô tả, tỉ lệ thắng, số trận. Viền ô icon theo độ hiếm.\n');
put(ds + 'components/AugmentRow/preview.html', prev('Data', 140, `<ul style="margin:0;padding:0;list-style:none">${row(A.gold[0], 0, C.gold)}</ul>`));
put(ds + 'components/ChampionTile/README.md', 'Ô tướng trong lưới: icon, tên, tỉ lệ thắng. Cả ô là một liên kết.\n');
put(ds + 'components/ChampionTile/preview.html', prev('Navigation', 180, `<div style="width:110px;${champCard}">${tile('Yasuo', C.line, 56)}<span style="font:600 12px/18px ${body}">Yasuo</span><span style="font:700 18px ${head};color:${C.accent}">58.6%</span></div>`));
put(ds + 'components/Cover/preview.html', prev('Cover', 240, `<div style="font:700 48px/52px ${head}">ARAM HỖN LOẠN</div><p style="color:${C['ink-muted']}">Chọn tướng. Lấy đúng lõi.</p><div style="display:flex;gap:8px">${Object.values(R).map(([n, c]) => `<span style="border:2px solid ${c};border-radius:999px;padding:4px 12px">${n}</span>`).join('')}</div>`));
put(ds + 'design-system.json', { v: 3, layout: 'files', createdOnFiles: { v: 1, at: now }, title: 'ARAM Hỗn Loạn Design System', namespace: 'AramHonLoan', libraries: [], sections: {}, groups: [], assetGroups: {}, blobs: {}, docs: { readme: 'project/README.md', sections: [] }, lastChange: { by: 'Claude', at: now, via: 'Claude Code', note: 'Bản đầu' } });

