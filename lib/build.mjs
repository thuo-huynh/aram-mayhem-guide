// Pure step: raw source snapshots in, the dataset the pages render out.
import { STYLES, tagStyles } from './styles.mjs';

export const RARITIES = ['silver', 'gold', 'prismatic'];
const PER_RARITY = 3;
const PER_STYLE = 8;
const BEST_FITS = 12;
const WORST_FITS = 6;

// Tier on the same one-decimal percentage the pages show, so "48.0%" never sits under "dưới 48%".
export const tierOf = winRate => {
  const p = Number((winRate * 100).toFixed(1));
  return p >= 54 ? 'S' : p >= 52 ? 'A' : p >= 50 ? 'B' : p >= 48 ? 'C' : 'D';
};

// Grade of one choice, against the champion's own average win rate (in percentage points).
export function gradeOf(winRate, base) {
  const points = Math.round((winRate - base) * 10000) / 100;
  return points >= 5 ? 'S+' : points >= 3 ? 'S' : points >= 1 ? 'A' : points >= -1 ? 'B' : points >= -3 ? 'C' : 'D';
}

// Data Dragon skill text is plain prose with a little markup.
const plainText = html => String(html ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

// Item text keeps one stat or effect per line.
const plainLines = html => String(html ?? '').replace(/<br\s*\/?>|<\/li>/gi, '\n').replace(/<[^>]*>/g, '')
  .split('\n').map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');

function skillsOf(c) {
  return [['P', c.passive], ...['Q', 'W', 'E', 'R'].map((key, i) => [key, c.spells[i]])]
    .map(([key, s]) => ({ key, name: s.name, desc: plainText(s.description), image: s.image.full }));
}

// Game strings carry markup and unfilled @variables@. The values are not in the data, so the text is worded without numbers.
// {{ Key }} points at another game string, usually a keyword, skill or item name.
const MISSING = '\u0001';
const VALUE = '\u0002';
const wordValues = sentence => sentence
  .replace(/@[^@\s]*@/g, VALUE)
  .replace(/\(\u0002 giây hồi chiêu\)/gi, '(có thời gian hồi)')
  .replace(/\u0002 (giây|lần)/g, 'vài $1')
  .replace(/\u0002%/g, 'một phần')
  .replace(/\u0002/g, 'một lượng')
  .replace(/^(\p{Ll})/u, first => first.toUpperCase());
function expand(raw, strings, depth = 0) {
  return String(raw ?? '').replace(/\{\{\s*([^}]*?)\s*\}\}/g, (_, key) => {
    // The augmented skill is only known in game.
    if (key === 'SpellName') return 'Một kỹ năng';
    const target = strings[key.toLowerCase()];
    return target === undefined || depth > 2 ? MISSING : expand(target, strings, depth + 1);
  });
}

export function cleanDesc(raw, strings = {}) {
  const text = expand(raw, strings)
    .replace(/<rules>[\s\S]*?(<\/rules>|$)/gi, '')
    .replace(/<br\s*\/?>|<li>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/%i:\w+%/g, '');
  return text.split(/\n+|(?<=[.!?])\s+/)
    .map(s => s.replace(/\s+/g, ' ').trim())
    // "Current total: @f1@" lines are live counters, meaningless outside a match.
    .filter(s => /\p{L}/u.test(s) && !/:\s*@[^@]*@%?\.?$/.test(s) && !s.includes(MISSING))
    .map(wordValues)
    .join(' ');
}

export function findDesc(augmentNameId, strings) {
  const full = augmentNameId.toLowerCase();
  const slug = full.replace(/^(aram|kiwi|cherry)_/, '').replace(/[^a-z0-9_]/g, '');
  const prefixes = ['kiwi_', 'kiwi_augment_', 'kiwi_aram_', 'kiwi_aram_augment_', 'cherry_', 'augment_', 'aram_augment_'];
  const found = ['summary', 'desc', 'tooltipdescription', 'tooltip']
    .flatMap(suffix => prefixes.flatMap(prefix => [slug, full].map(name => strings[prefix + name + '_' + suffix])))
    .filter(raw => cleanDesc(raw, strings));
  // A string without variables beats one where values have to be blanked.
  return cleanDesc(found.find(raw => !raw.includes('@')) ?? found[0], strings);
}

// A champion's own playstyle: the one its players pick far more often than players at large.
// Win rate is not used here; it put Yasuo under "magic". Styles with fewer than 3 augments are too thin.
function setMainStyles(site) {
  const share = champions => {
    const games = {};
    let total = 0;
    for (const c of champions) {
      for (const a of c.all) {
        total += a.games;
        for (const style of site.augments[a.id].styles) games[style] = (games[style] ?? 0) + a.games;
      }
    }
    return style => (games[style] ?? 0) / (total || 1);
  };
  const everyone = share(site.champions);
  for (const c of site.champions) {
    const own = share([c]);
    const lift = style => own(style) / everyone(style);
    c.mainStyle = Object.keys(STYLES)
      .filter(style => c.styles[style].length >= 3)
      .sort((x, y) => lift(y) - lift(x))[0] ?? null;
  }
}

const byWinRate = (a, b) => b.winRate - a.winRate;
const stat = s => ({ winRate: s.win_rate, games: s.games });

export function buildSite({ latest, heroes, augments, heroAugments, coreBuilds, heroSpells, champions, items, spells, itemHoldings, augmentNames, augmentMeta, strings, coreMeta }) {
  const champByKey = Object.fromEntries(Object.values(champions).map(c => [c.key, c]));
  const spellByKey = Object.fromEntries(Object.values(spells).map(s => [s.key, s]));
  const viName = Object.fromEntries(augmentNames.map(a => [a.id, a.nameTRA]));
  const meta = Object.fromEntries(augmentMeta.map(a => [a.id, a]));
  const coreByHero = coreBuilds.heroes ?? coreBuilds;
  const spellsByHero = heroSpells.heroes ?? heroSpells;
  const holdingsByHero = itemHoldings.heroes ?? itemHoldings;
  const useItem = id => { site.items[id] = { name: items[id].name, gold: items[id].gold.total, desc: plainLines(items[id].description) }; };
  // Basic boots (300 gold) are not a choice worth ranking.
  const isUpgradedBoots = id => items[id]?.tags.includes('Boots') && items[id].gold.total > 300;
  const site = { patch: latest.patch, snapshotAt: latest.snapshot_at, matches: latest.matches, champions: [], augments: {}, items: {}, spells: {}, spellText: {}, augmentStats: {}, augmentFits: {}, warnings: [] };

  for (const [id, a] of Object.entries(augments)) {
    if (!viName[id] || !meta[id]) { site.warnings.push(`augment ${id} has no name on CommunityDragon`); continue; }
    site.augments[id] = { name: viName[id], rarity: a.rarity, desc: findDesc(meta[id].augmentNameId, strings), iconPath: meta[id].augmentLargeIconPath };
    site.augments[id].styles = tagStyles(viName[id], site.augments[id].desc);
  }

  for (const [key, h] of Object.entries(heroes).sort((a, b) => b[1].win_rate - a[1].win_rate)) {
    const c = champByKey[key];
    if (!c) { site.warnings.push(`hero ${key} is not in Data Dragon`); continue; }
    const owned = Object.entries(heroAugments[key] ?? {}).filter(([id, s]) => site.augments[id] && !s.low_sample);
    const builds = (coreByHero[key] ?? [])
      .filter(b => b.items.every(i => items[i]))
      .map(b => ({ items: b.items, winRate: b.win, games: b.games }))
      .sort(byWinRate).slice(0, 3);
    for (const b of builds) b.items.forEach(useItem);
    const boots = Object.entries(holdingsByHero[key] ?? {})
      .filter(([id, s]) => !s.low_sample && isUpgradedBoots(id))
      .map(([id, s]) => ({ id, ...stat(s) }))
      .sort(byWinRate).slice(0, 5);
    for (const boot of boots) useItem(boot.id);
    const pairs = Object.entries(spellsByHero[key] ?? {})
      .filter(([pair, s]) => !s.low_sample && pair.split('+').every(k => spellByKey[k]))
      .map(([pair, s]) => ({ ids: pair.split('+').map(k => spellByKey[k].id), ...stat(s) }))
      .sort(byWinRate).slice(0, 4);
    for (const p of pairs) for (const sid of p.ids) {
      site.spells[sid] = spells[sid].name;
      site.spellText[sid] = plainText(spells[sid].description);
    }
    const all = owned.map(([id, s]) => ({ id, ...stat(s) })).sort(byWinRate);
    site.champions.push({
      id: c.id, key: c.key, slug: c.id.toLowerCase(), name: c.name, ...stat(h), rank: site.champions.length + 1, tier: tierOf(h.win_rate),
      skills: skillsOf(c),
      augments: Object.fromEntries(RARITIES.map(r => [r, all.filter(a => site.augments[a.id].rarity === r).slice(0, PER_RARITY)])),
      all,
      // The best of each playstyle across rarities, listed prismatic, gold, silver.
      styles: Object.fromEntries(Object.keys(STYLES).map(key => [key, all
        .filter(a => site.augments[a.id].styles.includes(key))
        .slice(0, PER_STYLE)
        .sort((a, b) => RARITIES.indexOf(site.augments[b.id].rarity) - RARITIES.indexOf(site.augments[a.id].rarity) || byWinRate(a, b))])),
      // The source can carry core builds over from an earlier patch.
      buildsPatch: coreMeta?.hero_overrides?.[key]?.patch ?? coreMeta?.reused_from?.patch ?? latest.patch,
      builds, boots, spells: pairs,
    });
  }

  setMainStyles(site);

  // The other direction: for each augment, who gains and who loses against their own average.
  const fits = Object.fromEntries(Object.keys(site.augments).map(id => [id, []]));
  for (const c of site.champions) {
    for (const a of c.all) fits[a.id].push({ champion: c.id, winRate: a.winRate, games: a.games, gain: a.winRate - c.winRate });
  }
  for (const [id, list] of Object.entries(fits)) {
    list.sort((a, b) => b.gain - a.gain);
    const strip = ({ gain, ...rest }) => rest;
    site.augmentFits[id] = {
      all: list.map(strip),
      best: list.filter(f => f.gain > 0).slice(0, BEST_FITS).map(strip),
      worst: list.filter(f => f.gain < 0).reverse().slice(0, WORST_FITS).map(strip),
    };
  }

  // Overall rate across every champion, low samples included.
  for (const id in site.augments) site.augmentStats[id] = { games: 0, champions: fits[id].length };
  const wins = {};
  for (const perHero of Object.values(heroAugments)) {
    for (const [id, s] of Object.entries(perHero)) {
      if (!site.augmentStats[id]) continue;
      site.augmentStats[id].games += s.games;
      wins[id] = (wins[id] ?? 0) + s.wins;
    }
  }
  for (const [id, stats] of Object.entries(site.augmentStats)) if (stats.games) stats.winRate = wins[id] / stats.games;
  return site;
}
