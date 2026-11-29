// Builds lists.json (tier list + augment ranking) and fetches the icons those screens need.
import fs from 'fs';
const json = async u => JSON.parse((await (await fetch(u)).text()).replace(/^﻿/, ''));
const B = 'https://raw.githubusercontent.com/czgreat/aramhex-data/main/patches/16.23/normal/';
const DD = 'https://ddragon.leagueoflegends.com/cdn/16.23.1';
const CD = 'https://raw.communitydragon.org/latest';
const [heroes, aug, ha, champ, vi, en] = await Promise.all([json(B + 'heroes.json'), json(B + 'augments.json'), json(B + 'hero_augments.json'),
  json(DD + '/data/vi_VN/champion.json'), json(CD + '/plugins/rcp-be-lol-game-data/global/vi_vn/v1/cherry-augments.json'), json(CD + '/plugins/rcp-be-lol-game-data/global/default/v1/cherry-augments.json')]);
const byKey = Object.fromEntries(Object.values(champ.data).map(c => [c.key, c]));
const save = async (file, url) => {
  const path = 'canvas/project/img/' + file;
  if (fs.existsSync(path)) return;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  fs.writeFileSync(path, Buffer.from(await r.arrayBuffer()));
};

const tierOf = w => w >= 0.54 ? 'S' : w >= 0.52 ? 'A' : w >= 0.50 ? 'B' : w >= 0.48 ? 'C' : 'D';
const tiers = { S: [], A: [], B: [], C: [], D: [] };
for (const [k, h] of Object.entries(heroes).sort((a, b) => b[1].win_rate - a[1].win_rate)) {
  const c = byKey[k];
  tiers[tierOf(h.win_rate)].push({ id: c.id, n: c.name.replace(/'/g, '’'), w: (h.win_rate * 100).toFixed(1) });
}
const counts = Object.fromEntries(Object.entries(tiers).map(([t, l]) => [t, l.length]));
for (const t in tiers) tiers[t] = tiers[t].slice(0, 10);
for (const c of Object.values(tiers).flat()) await save(`c-${c.id}.png`, `${DD}/img/champion/${c.id}.png`);

const sum = {};
for (const perHero of Object.values(ha)) for (const [id, s] of Object.entries(perHero)) {
  sum[id] ??= { games: 0, wins: 0 };
  sum[id].games += s.games; sum[id].wins += s.wins;
}
const augments = {};
for (const rarity of ['silver', 'gold', 'prismatic']) {
  augments[rarity] = Object.entries(sum).filter(([id, s]) => aug[id]?.rarity === rarity && s.games >= 10000)
    .sort((a, b) => b[1].wins / b[1].games - a[1].wins / a[1].games).slice(0, 8)
    .map(([id, s]) => ({ id: +id, n: vi.find(x => x.id === +id).nameTRA, w: (s.wins / s.games * 100).toFixed(1), g: s.games.toLocaleString('vi-VN') }));
  for (const a of augments[rarity]) await save(`a-${a.id}.png`, CD + '/game/' + en.find(x => x.id === a.id).augmentLargeIconPath.replace('/lol-game-data/assets/', '').toLowerCase());
}
fs.writeFileSync('lists.json', JSON.stringify({ tiers, counts, augments }, null, 1));
console.log(counts, augments.gold.slice(0, 3));
const files = fs.readdirSync('canvas/project/img');
console.log(files.length, 'images', (files.reduce((n, f) => n + fs.statSync('canvas/project/img/' + f).size, 0) / 1024).toFixed(0), 'KB');
