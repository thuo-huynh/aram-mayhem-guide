// The small file the desktop overlay reads. Grades only: Riot does not allow showing augment win rates.
import { RARITIES, gradeOf } from './build.mjs';
import { STYLES } from './styles.mjs';

const PER_LIST = 3;

export function buildOverlay(site) {
  const topAugments = (c, list) => [...list]
    .sort((a, b) => b.winRate - a.winRate)
    .slice(0, PER_LIST)
    .map(a => ({ id: a.id, grade: gradeOf(a.winRate, c.winRate) }));

  const champions = {};
  for (const c of site.champions) {
    champions[c.id] = {
      name: c.name,
      key: c.key,
      tier: c.tier,
      mainStyle: c.mainStyle,
      build: c.builds[0]?.items ?? [],
      boots: c.boots[0]?.id ?? null,
      spells: c.spells[0]?.ids ?? [],
      rarities: Object.fromEntries(RARITIES.map(r => [r, topAugments(c, c.augments[r])])),
      styles: Object.fromEntries(Object.keys(STYLES).map(key => [key, topAugments(c, c.styles[key])])),
    };
  }

  // Names and rarities of just the augments the lists above mention.
  const used = new Set(Object.values(champions).flatMap(c => [...Object.values(c.rarities), ...Object.values(c.styles)].flat().map(a => a.id)));
  const augments = Object.fromEntries([...used].map(id => [id, { name: site.augments[id].name, rarity: site.augments[id].rarity, desc: site.augments[id].desc }]));

  return {
    patch: site.patch,
    styleNames: Object.fromEntries(Object.entries(STYLES).map(([key, [label]]) => [key, label])),
    champions,
    augments,
    spells: site.spells,
  };
}
