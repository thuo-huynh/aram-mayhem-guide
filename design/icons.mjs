// Fetch the icons used by the mockups (Data Dragon + CommunityDragon).
import fs from 'fs';
const dir = 'canvas/project/img';
fs.mkdirSync(dir, { recursive: true });
const DD = 'https://ddragon.leagueoflegends.com/cdn';
const CD = 'https://raw.communitydragon.org/latest';
const cherry = await (await fetch(CD + '/plugins/rcp-be-lol-game-data/global/default/v1/cherry-augments.json')).json();
const jobs = [];
for (const c of ['Yasuo', 'TwistedFate', 'Fiora', 'Kayle', 'Belveth', 'XinZhao', 'TahmKench', 'Gwen', 'Rell', 'Sona', 'Poppy', 'Morgana', 'Janna', 'Ekko', 'Lillia', 'Teemo', 'MasterYi', 'Ambessa', 'Alistar']) jobs.push([`c-${c}.png`, `${DD}/16.23.1/img/champion/${c}.png`]);
jobs.push(['splash.jpg', `${DD}/img/champion/splash/Alistar_0.jpg`]);
for (const i of [3084, 2502, 3083, 3119]) jobs.push([`i-${i}.png`, `${DD}/16.23.1/img/item/${i}.png`]);
for (const s of ['SummonerFlash', 'SummonerSnowball', 'SummonerHaste']) jobs.push([`s-${s}.png`, `${DD}/16.23.1/img/spell/${s}.png`]);
for (const id of [1319, 3262, 1060, 1305, 1375, 2102, 1353, 1401, 1361, 1015, 1349, 1388]) {
  const a = cherry.find(x => x.id === id);
  jobs.push([`a-${id}.png`, CD + '/game/' + a.augmentLargeIconPath.replace('/lol-game-data/assets/', '').toLowerCase()]);
}
let total = 0;
for (const [name, url] of jobs) {
  const r = await fetch(url);
  if (!r.ok) { console.log('FAIL', name, r.status, url); continue; }
  const b = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(`${dir}/${name}`, b);
  total += b.length;
}
console.log(fs.readdirSync(dir).length, 'of', jobs.length, 'files,', (total / 1024).toFixed(0), 'KB');
const st = (await (await fetch(CD + '/game/vi_vn/data/menu/en_us/lol.stringtable.json')).json()).entries;
const key = cherry.find(x => x.id === 2102).augmentNameId.replace(/^ARAM_/i, '').toLowerCase();
console.log(key, Object.entries(st).filter(([k]) => k.includes(key)).slice(0, 4).map(([k, v]) => k + ' = ' + v.slice(0, 250)));
