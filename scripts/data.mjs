// Fetches the sources, writes data/site.json and public/overlay.json, and downloads the images into public/img/.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { buildSite } from '../lib/build.mjs';
import { buildOverlay } from '../lib/overlay.mjs';

const STATS = 'https://raw.githubusercontent.com/czgreat/aramhex-data/main/';
const DD = 'https://ddragon.leagueoflegends.com';
const CD = 'https://raw.communitydragon.org/latest';

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}
const json = async url => JSON.parse((await (await get(url)).text()).replace(/^﻿/, ''));

const latest = await json(STATS + 'latest.json');
const versions = await json(DD + '/api/versions.json');
const version = versions.find(v => v.startsWith(latest.patch + '.')) ?? versions[0];
const stats = name => json(`${STATS}${latest.path}/${name}.json`);
const dd = async name => (await json(`${DD}/cdn/${version}/data/vi_VN/${name}.json`)).data;
const cherry = locale => json(`${CD}/plugins/rcp-be-lol-game-data/global/${locale}/v1/cherry-augments.json`);

const [heroes, augments, heroAugments, coreBuilds, heroSpells, itemHoldings, champions, items, spells, augmentNames, augmentMeta, table, meta] = await Promise.all([
  stats('heroes'), stats('augments'), stats('hero_augments'), stats('core_builds'), stats('hero_spells'), stats('hero_item_holdings'),
  dd('championFull'), dd('item'), dd('summoner'), cherry('vi_vn'), cherry('default'),
  json(`${CD}/game/vi_vn/data/menu/en_us/lol.stringtable.json`),
  stats('meta'),
]);
const site = buildSite({ latest, heroes, augments, heroAugments, coreBuilds, heroSpells, champions, items, spells, itemHoldings, augmentNames, augmentMeta, strings: table.entries, coreMeta: meta.components?.core });
// A source that changed shape must stop the deploy, not ship empty pages.
for (const [label, has] of [['augments', c => c.all.length], ['spells', c => c.spells.length], ['boots', c => c.boots.length], ['builds', c => c.builds.length]]) {
  const n = site.champions.filter(has).length;
  if (!n || n < site.champions.length * 0.9) throw new Error(`only ${n}/${site.champions.length} champions have ${label}: a source changed shape`);
}

const wanted = new Map(); // local file -> source url
for (const c of site.champions) {
  wanted.set(`champion/${c.id}.png`, `${DD}/cdn/${version}/img/champion/${c.id}.png`);
  wanted.set(`splash/${c.id}.jpg`, `${DD}/cdn/img/champion/splash/${c.id}_0.jpg`);
  for (const s of c.skills) wanted.set(`skill/${s.image}`, `${DD}/cdn/${version}/img/${s.key === 'P' ? 'passive' : 'spell'}/${s.image}`);
}
for (const id in site.items) wanted.set(`item/${id}.png`, `${DD}/cdn/${version}/img/item/${id}.png`);
for (const id in site.spells) wanted.set(`spell/${id}.png`, `${DD}/cdn/${version}/img/spell/${id}.png`);
for (const [id, a] of Object.entries(site.augments)) {
  wanted.set(`augment/${id}.png`, `${CD}/game/${a.iconPath.replace('/lol-game-data/assets/', '').toLowerCase()}`);
  delete a.iconPath;
}

const queue = [...wanted];
const failed = [];
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let job; (job = queue.pop());) {
    const path = 'public/img/' + job[0];
    if (existsSync(path)) continue;
    try {
      const body = Buffer.from(await (await get(job[1])).arrayBuffer());
      mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true });
      writeFileSync(path, body);
    } catch (e) {
      failed.push(e.message);
    }
  }
}));

const { warnings, ...data } = site;
mkdirSync('data', { recursive: true });
writeFileSync('data/site.json', JSON.stringify(data));
writeFileSync('public/overlay.json', JSON.stringify(buildOverlay(data)));

const noDesc = Object.values(data.augments).filter(a => !a.desc);
console.log(`patch ${data.patch} (Data Dragon ${version}): ${data.champions.length} champions, ${Object.keys(data.augments).length} augments`);
console.log(`augments without a description: ${noDesc.length}${noDesc.length ? ' — ' + noDesc.map(a => a.name).join(', ') : ''}`);
for (const w of warnings) console.warn('warning: ' + w);
for (const f of failed) console.warn('image failed: ' + f);
console.log(`images: ${wanted.size - failed.length}/${wanted.size}`);
if (failed.length) process.exit(1);
