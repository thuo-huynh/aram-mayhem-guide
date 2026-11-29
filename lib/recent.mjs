// Recently viewed champions, kept only in this browser.
export const RECENT_MAX = 6;
const KEY = 'recent-champions';

export const addRecent = (list, slug) => [slug, ...list.filter(s => s !== slug)].slice(0, RECENT_MAX);

// Storage can be missing or blocked; the site then simply remembers nothing.
export function readRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter(s => typeof s === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

export function rememberChampion(slug) {
  try {
    localStorage.setItem(KEY, JSON.stringify(addRecent(readRecent(), slug)));
  } catch {
    // nothing to do: remembering is optional
  }
}
