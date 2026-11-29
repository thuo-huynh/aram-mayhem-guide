// Playstyle tags, guessed from the Vietnamese name and description.
// shortcut: keyword matching; when a tag is wrong or missing, list that augment in OVERRIDES.
export const STYLES = {
  haste: ['Hồi chiêu', /điểm hồi kỹ năng|giảm[^.]*hồi chiêu|giảm thời gian hồi|làm mới[^.]*kỹ năng/],
  ultimate: ['Chiêu cuối', /chiêu cuối/],
  crit: ['Chí mạng', /chí mạng/],
  attack: ['Đòn đánh', /đòn đánh|tốc độ đánh/],
  magic: ['Phép', /sức mạnh phép|sát thương phép/],
  tank: ['Chống chịu', /máu tối đa của bạn|tăng[^.]*máu tối đa|nhận[^.]*(?<!xuyên )(giáp|kháng phép|máu tối đa)|chống chịu/],
  heal: ['Hồi máu, lá chắn', /hồi máu|hồi phục|hút máu|lá chắn/],
};

// Augment name -> the full list of its tags (replaces the guess).
export const OVERRIDES = {
  'Đơn Giản Hóa': ['haste', 'heal'], // disables the ultimate
  'Trái Tim Sắt Đá': ['tank'],
};

export function tagStyles(name, desc) {
  if (OVERRIDES[name]) return OVERRIDES[name];
  // "(X giây Hồi Chiêu)" is the augment's own cooldown, not a haste bonus.
  const text = `${name}. ${desc}`.replace(/\([^)]*\)/g, '').toLowerCase();
  return Object.keys(STYLES).filter(key => STYLES[key][1].test(text));
}
