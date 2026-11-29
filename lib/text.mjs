// Search key: lower case, no Vietnamese marks or punctuation.
export const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');

// "Kết Giới Lam" -> "kgl". Apostrophes stay inside a word: "Kai'Sa" is one word.
const initials = name => name.replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).map(word => plain(word).charAt(0)).join('');

// How well a name answers a query: 0 start of the name, 1 word initials, 2 inside the name, -1 not at all.
export function matchRank(name, query) {
  const q = plain(query), text = plain(name);
  if (text.startsWith(q)) return 0;
  if (q.length > 1 && initials(name).startsWith(q)) return 1;
  return text.includes(q) ? 2 : -1;
}

// Matching items, best rank first, otherwise in their original order.
export function search(items, query, name = item => item.name) {
  return items
    .map(item => ({ item, rank: matchRank(name(item), query) }))
    .filter(r => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map(r => r.item);
}
