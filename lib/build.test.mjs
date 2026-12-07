import test from 'node:test';
import assert from 'node:assert/strict';
import { tagStyles } from './styles.mjs';
import { addRecent } from './recent.mjs';
import { buildOverlay } from './overlay.mjs';
import { matchRank, plain, search } from './text.mjs';
import { buildSite, cleanDesc, findDesc, gradeOf, tierOf } from './build.mjs';

const s = (games, wins, low_sample = false) => ({ games, wins, win_rate: wins / games, low_sample });
const ability = name => ({ name, description: 'Gây <b>sát thương</b>.<br>Xong.', image: { full: name + '.png' } });
const champion = (id, key) => ({ id, key, name: id, passive: ability('P'), spells: ['Q', 'W', 'E', 'R'].map(ability) });
const item = (name, total, tags = []) => ({ name, gold: { total }, tags, description: '<stats>+45 Tốc Độ</stats><br><br>Kháng   chậm.' });
const input = {
  latest: { patch: '16.23', snapshot_at: '2026-11-26T09:00:00+08:00', matches: 10 },
  heroes: { 12: s(100, 52), 234: s(100, 55) },
  augments: { 1: { rarity: 'gold' }, 2: { rarity: 'gold' }, 3: { rarity: 'gold' } },
  heroAugments: {
    12: { 1: s(6000, 2700), 2: s(6000, 3600), 3: s(10, 9, true) },
    234: { 1: s(6000, 3300), 2: s(100, 50) },
  },
  coreBuilds: { 12: [{ items: ['10', '11', '10'], win: 0.5, games: 5 }, { items: ['11', '10', '11'], win: 0.6, games: 4 }, { items: ['99', '10', '11'], win: 0.9, games: 4 }] },
  heroSpells: { 12: { '4+32': s(500, 260), '4+6': s(3, 3, true) } },
  champions: { Alistar: champion('Alistar', '12'), Viego: champion('Viego', '234') },
  items: { 10: item('A', 3000), 11: item('B', 2500), 20: item('Giày', 300, ['Boots']), 21: item('Giày X', 1100, ['Boots']), 22: item('Giày Y', 1200, ['Boots']) },
  itemHoldings: { 12: { 10: s(500, 400), 20: s(500, 400), 21: s(500, 250), 22: s(500, 300) } },
  spells: { SummonerFlash: { id: 'SummonerFlash', key: '4', name: 'Tốc Biến' }, SummonerSnowball: { id: 'SummonerSnowball', key: '32', name: 'Đánh Dấu' }, SummonerHaste: { id: 'SummonerHaste', key: '6', name: 'Tốc Hành' } },
  augmentNames: [1, 2, 3].map(id => ({ id, nameTRA: 'Lõi ' + id })),
  augmentMeta: [1, 2, 3].map(id => ({ id, augmentNameId: 'ARAM_X' + id, augmentLargeIconPath: '/x.png' })),
  strings: { kiwi_x1_summary: '<attention>Nhận giáp.</attention>' },
};

test('champion augments hide low samples and sort by win rate', () => {
  const ali = buildSite(input).champions.find(c => c.slug === 'alistar');
  assert.deepEqual(ali.augments.gold.map(a => a.id), ['2', '1']);
  assert.deepEqual(ali.augments.silver, []);
});

test('champions are ranked and tiered; missing item data stays valid', () => {
  const [viego, ali] = buildSite(input).champions;
  assert.equal(viego.name, 'Viego');
  assert.deepEqual([viego.rank, viego.tier, viego.builds, viego.spells], [1, 'S', [], []]);
  assert.equal(ali.tier, 'A');
  assert.deepEqual(ali.builds.map(b => b.winRate), [0.6, 0.5]);
  assert.deepEqual(ali.spells.map(p => p.ids), [['SummonerFlash', 'SummonerSnowball']]);
});

test('tier boundaries', () => {
  assert.deepEqual([0.54, 0.5394, 0.52, 0.5, 0.48, 0.4794].map(tierOf), ['S', 'A', 'A', 'B', 'C', 'D']);
});

test('overall augment stats are total wins over total games', () => {
  const stats = buildSite(input).augmentStats;
  assert.deepEqual(stats[1], { games: 12000, champions: 2, winRate: 0.5 });
  assert.deepEqual([stats[3].games, stats[3].champions], [10, 0]);
});

test('descriptions lose markup and live counters, and unknown values are worded without numbers', () => {
  assert.equal(cleanDesc('<b>Nhận @AH*100@% giáp.</b><br>Hiện tại: @f1@<br><rules>Ghi chú.</rules>'), 'Nhận một phần giáp.');
  assert.equal(cleanDesc('Mỗi @c@ giây, gây @d@ sát thương. (@c@ giây Hồi Chiêu)'), 'Mỗi vài giây, gây một lượng sát thương. (có thời gian hồi)');
  assert.equal(findDesc('ARAM_X', { kiwi_x_summary: 'Tăng @a@ máu.', kiwi_x_tooltip: 'Tăng máu.' }), 'Tăng máu.');
  assert.equal(buildSite(input).augments[1].desc, 'Nhận giáp.');
});

test('playstyle tags ignore the own cooldown note and can be overridden', () => {
  assert.deepEqual(tagStyles('A', 'Nhận Lá Chắn. (8 giây Hồi Chiêu)'), ['heal']);
  assert.deepEqual(tagStyles('B', 'Nhận 50 Điểm Hồi Chiêu Cuối.'), ['ultimate']);
  assert.deepEqual(tagStyles('Đơn Giản Hóa', 'không thể dùng Chiêu Cuối'), ['haste', 'heal']);
});

test('a champion lists its augments per playstyle, best first, without low samples', () => {
  const site = buildSite({ ...input, strings: { kiwi_x1_summary: 'Chí mạng.', kiwi_x2_summary: 'Chí mạng.', kiwi_x3_summary: 'Chí mạng.' } });
  assert.deepEqual(site.champions.find(c => c.slug === 'alistar').styles.crit.map(a => a.id), ['2', '1']);
});

test('grades compare a choice with the champion average', () => {
  assert.deepEqual([0.55, 0.53, 0.51, 0.49, 0.47, 0.4699].map(w => gradeOf(w, 0.5)), ['S+', 'S', 'A', 'B', 'C', 'D']);
});

test('champions carry upgraded boots with prices, skills as plain text and every augment', () => {
  const site = buildSite(input);
  const ali = site.champions.find(c => c.slug === 'alistar');
  assert.deepEqual(ali.boots.map(b => b.id), ['22', '21']);
  assert.deepEqual(site.items['22'], { name: 'Giày Y', gold: 1200, desc: '+45 Tốc Độ\nKháng chậm.' });
  assert.deepEqual(ali.skills.map(k => k.key), ['P', 'Q', 'W', 'E', 'R']);
  assert.equal(ali.skills[0].desc, 'Gây sát thương. Xong.');
  assert.deepEqual(ali.all.map(a => a.id), ['2', '1']);
  assert.deepEqual(site.champions.find(c => c.slug === 'viego').boots, []);
});

test('tiers follow the percentage as displayed', () => {
  assert.equal(tierOf(0.479837), 'C');
});

test('string references are resolved, and a sentence with a missing one is dropped', () => {
  assert.equal(cleanDesc('Mua {{ Item_X }}. Dùng {{ Nope }}.', { item_x: '<b>Khiên</b>' }), 'Mua Khiên.');
});

test('core builds keep the patch they came from', () => {
  const coreMeta = { reused_from: { patch: '16.22' }, hero_overrides: { 234: { patch: '16.23' } } };
  assert.deepEqual(buildSite({ ...input, coreMeta }).champions.map(c => c.buildsPatch), ['16.23', '16.22']);
});

test('search ignores marks and punctuation', () => {
  assert.deepEqual(['Ngộ Không', 'Cho’Gath', 'Đơn'].map(plain), ['ngokhong', 'chogath', 'don']);
});

test('playstyle lists go prismatic, gold, silver, then by win rate', () => {
  const augments = { 1: { rarity: 'silver' }, 2: { rarity: 'gold' }, 3: { rarity: 'prismatic' } };
  const heroAugments = { 12: { 1: s(6000, 4000), 2: s(6000, 3000), 3: s(6000, 2000) } };
  const strings = { kiwi_x1_summary: 'Chí mạng.', kiwi_x2_summary: 'Chí mạng.', kiwi_x3_summary: 'Chí mạng.' };
  const ali = buildSite({ ...input, augments, heroAugments, strings }).champions.find(c => c.slug === 'alistar');
  assert.deepEqual(ali.styles.crit.map(a => a.id), ['3', '2', '1']);
});

test('an augment lists who gains and who loses against their own average', () => {
  const fits = buildSite(input).augmentFits;
  // Augment 1: Alistar 45% against 52%, Viego 55% against 55%. Augment 2: Alistar 60% against 52%.
  assert.deepEqual(fits[1].best, []);
  assert.deepEqual(fits[1].worst.map(f => f.champion), ['Alistar']);
  assert.deepEqual(fits[2].best.map(f => f.champion), ['Alistar']);
  assert.deepEqual(fits[3], { all: [], best: [], worst: [] });
});


test('names match by start, then word initials, then anywhere', () => {
  assert.deepEqual([['Kết Giới Lam', 'kgl'], ['Twisted Fate', 'tf'], ['Kết Giới Lam', 'ket'], ['Kết Giới Lam', 'gioi'], ['Kết Giới Lam', 'xyz']].map(([n, q]) => matchRank(n, q)), [1, 1, 0, 2, -1]);
  assert.equal(matchRank('Kai’Sa', 'kais'), 0);
  const list = ['Hồi Va', 'Vua Bếp', 'Vệ Quân', 'Xa'].map(name => ({ name }));
  assert.deepEqual(search(list, 'vq').map(x => x.name), ['Vệ Quân']);
  assert.deepEqual(search(list, 'v').map(x => x.name), ['Vua Bếp', 'Vệ Quân', 'Hồi Va']);
  assert.equal(search(list, '').length, 4);
});

test('recently viewed keeps the newest first, without repeats, six at most', () => {
  assert.deepEqual(addRecent(['a', 'b', 'c'], 'c'), ['c', 'a', 'b']);
  assert.deepEqual(addRecent(['a', 'b', 'c', 'd', 'e', 'f'], 'g'), ['g', 'a', 'b', 'c', 'd', 'e']);
});

test('the default playstyle is the one picked far more than usual, not the most played overall', () => {
  const ids = [1, 2, 3, 4, 5, 6];
  const strings = Object.fromEntries(ids.map(i => ['kiwi_x' + i + '_summary', i <= 3 ? 'Chí mạng.' : 'Hồi máu.']));
  const games = (crit, heal) => Object.fromEntries(ids.map(i => [i, s(i <= 3 ? crit : heal, 1)]));
  const site = buildSite({
    ...input,
    augments: Object.fromEntries(ids.map(i => [i, { rarity: 'gold' }])),
    augmentNames: ids.map(id => ({ id, nameTRA: 'Lõi ' + id })),
    augmentMeta: ids.map(id => ({ id, augmentNameId: 'ARAM_X' + id, augmentLargeIconPath: '/x.png' })),
    strings,
    // Both pick heal more, but Alistar picks crit far more often than Viego does.
    heroAugments: { 12: games(400, 600), 234: games(100, 900) },
  });
  assert.deepEqual(site.champions.map(c => [c.slug, c.mainStyle]), [['viego', 'heal'], ['alistar', 'crit']]);
  assert.equal(buildSite(input).champions[0].mainStyle, null);
});

test('the overlay file carries grades and names, never a win rate', () => {
  const overlay = buildOverlay(buildSite(input));
  assert.ok(!JSON.stringify(overlay).includes('winRate'));
  const ali = overlay.champions.Alistar;
  assert.deepEqual(ali.rarities.gold, [{ id: '2', grade: 'S+' }, { id: '1', grade: 'D' }]);
  assert.deepEqual([ali.build, ali.boots, ali.spells], [['11', '10', '11'], '22', ['SummonerFlash', 'SummonerSnowball']]);
  assert.equal(overlay.augments[2].name, 'Lõi 2');
  assert.equal(overlay.augments[1].desc, 'Nhận giáp.');
  assert.equal(overlay.champions.Viego.boots, null);
  // Champion select reports the numeric key, so the overlay needs it to find the champion.
  assert.equal(ali.key, '12');
});
