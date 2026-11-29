// "Pick one of three": rank the offered augments for one champion.
export const TIE_POINTS = 1;

// offered: augment ids. own: id -> {winRate, games} for this champion (low samples already removed).
export function rankOffered(offered, own) {
  const ranked = offered
    .map(id => ({ id, ...own[id] }))
    // Augments without enough games for this champion go last; nothing is guessed for them.
    .sort((a, b) => (b.winRate ?? -1) - (a.winRate ?? -1));
  const [first, second] = ranked;
  const tie = first?.winRate !== undefined && second?.winRate !== undefined
    && (first.winRate - second.winRate) * 100 < TIE_POINTS;
  return { ranked, tie };
}
