// Overlay page. In the app, Tauri feeds it the data and the current champion.
// In a plain browser (for checking the layout): ?data=<overlay.json url>&champion=Alistar[&mode=other], and "a" / "s" / "d" / "f" keys.
{
  const tauri = window.__TAURI__;
  const params = new URLSearchParams(location.search);
  const app = document.getElementById('app');
  const RARITY_ORDER = ['prismatic', 'gold', 'silver'];
  const RARITY_NAME = { silver: 'Bạc', gold: 'Vàng', prismatic: 'Kim Cương' };
  const state = { data: null, base: '', champion: params.get('champion'), editing: false, error: null, view: 'full', toast: false, notice: '', otherMode: params.get('mode') === 'other' };
  let toastTimer, noticeTimer;

  // How solid the panel background is. Lighter lets more of the game show through; the player picks with Ctrl+Shift+F.
  const OPACITY = [0.75, 0.55, 0.95];
  const savedOpacity = () => { try { return Number(localStorage.getItem('opacity')); } catch { return NaN; } };
  let opacity = OPACITY.includes(savedOpacity()) ? savedOpacity() : OPACITY[0];
  document.documentElement.style.setProperty('--alpha', opacity);

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const img = (folder, id, size, cls = 'framed') => `<img class="${cls}" src="${esc(state.base)}/img/${folder}/${esc(id)}.png" alt="" width="${size}" height="${size}">`;

  // The player's chosen playstyle per champion, kept between games. Storage may be unavailable.
  const savedStyle = id => { try { return localStorage.getItem('style:' + id); } catch { return null; } };
  const saveStyle = (id, key) => { try { localStorage.setItem('style:' + id, key); } catch { /* not kept */ } };

  const styleKeys = () => Object.keys(state.data.styleNames);
  // The game spells a few ids differently from the site ("FiddleSticks"); champion select sends the numeric key ("12").
  const championKey = id => id && Object.entries(state.data?.champions ?? {}).find(([k, c]) => k.toLowerCase() === id.toLowerCase() || c.key === id)?.[0];

  function styleOf(id, c) {
    const keys = styleKeys();
    const saved = savedStyle(id);
    return keys.includes(saved) ? saved : c.mainStyle ?? keys[0];
  }

  // One augment per line: icon, name, grade. The description shows on hover in interactive mode.
  function augmentList(tag, cls, list) {
    const rows = list.map(a => {
      const aug = state.data.augments[a.id];
      return `<li class="arow ${esc(aug.rarity)}">
        <div class="hex"><span><img src="${esc(state.base)}/img/augment/${esc(a.id)}.png" alt=""></span></div>
        <span class="aname">${esc(aug.name)}</span>
        <span class="grade ${esc(a.grade.replace('+', 'p'))}">${esc(a.grade)}</span>
        <small class="desc">${esc(aug.desc || 'Chưa có mô tả.')}</small>
      </li>`;
    }).join('');
    return `<div class="augs"><span class="tag ${cls}">${tag}</span><ul>${rows || '<li class="small">Chưa đủ số trận</li>'}</ul></div>`;
  }

  function render() {
    document.body.classList.toggle('editing', state.editing);
    const hint = (state.editing ? '<div class="edit-hint">Kéo để đặt · rê lên lõi để xem mô tả · Enter để xong</div>' : '')
      + (state.notice ? `<div class="pill">${esc(state.notice)}</div>` : '');
    // "Hidden" leaves the window open but empty; a short notice says how to bring it back.
    // Builds are for ARAM Mayhem only: in any other mode show nothing but a short notice.
    if (state.otherMode && !state.editing) {
      app.innerHTML = hint;
      return;
    }
    if (state.view === 'hidden' && !state.editing) {
      app.innerHTML = state.toast ? '<div class="pill">Đã ẩn · <b>Ctrl+Shift+A</b> để hiện</div>' : '';
      return;
    }
    if (state.error) {
      app.innerHTML = `<div class="pill error"><span class="dot"></span>${esc(state.error)}</div>${hint}`;
      return;
    }
    const key = championKey(state.champion);
    const c = key && state.data.champions[key];
    if (!c) {
      const text = !state.data ? 'Đang tải số liệu…' : state.champion ? 'Chưa có số liệu cho tướng này' : 'Đang chờ vào trận…';
      app.innerHTML = `<div class="pill"><span class="dot"></span>${text}</div>${hint}`;
      return;
    }
    const d = state.data;
    const boots = size => (c.boots ? img('item', c.boots, size) : '');
    if (state.view === 'compact' && !state.editing) {
      app.innerHTML = `<div class="panel compact">${img('champion', key, 32)}${c.build.map(id => img('item', id, 32)).join('')}${boots(32)}</div>${hint}`;
      return;
    }
    const style = styleOf(key, c);
    const build = c.build.map(id => img('item', id, 40)).join('<span class="arrow">›</span>');
    app.innerHTML = `
      <div class="panel">
        <div class="head">
          ${img('champion', key, 40)}
          <div class="grow"><div class="name">${esc(c.name)}</div><div class="small">Bậc ${esc(c.tier)} · bản ${esc(d.patch)}</div></div>
          <span class="keys"><b>Ctrl+Shift+A</b> gọn/ẩn<br><b>Ctrl+Shift+S</b> đổi lối</span>
        </div>
        <div class="label">Trang bị cốt lõi</div>
        <div class="row">
          ${build || '<span class="small">Chưa có số liệu trang bị</span>'}
          <span class="grow"></span>
          ${boots(32)}
        </div>
        <div class="row">
          <span class="label" style="width:72px">Phép</span>
          ${c.spells.map(id => img('spell', id, 28)).join('')}
          <span>${c.spells.map(id => esc(d.spells[id])).join(' + ')}</span>
        </div>
        <div class="rule"></div>
        <div class="row">
          <span class="label grow">Lối chơi</span>
          <span class="chip">${esc(d.styleNames[style])} · ${styleKeys().indexOf(style) + 1}/${styleKeys().length}</span>
        </div>
        ${augmentList('Lõi lối này', '', c.styles[style])}
        <div class="rule"></div>
        <div class="row"><span class="label grow">Lõi hợp nhất</span><span class="small">bậc so với ${esc(c.name)}</span></div>
        ${RARITY_ORDER.map(r => augmentList(RARITY_NAME[r], r, c.rarities[r])).join('')}
      </div>${hint}`;
  }

  function cycleStyle() {
    const key = championKey(state.champion);
    if (!key) return;
    const keys = styleKeys();
    saveStyle(key, keys[(keys.indexOf(styleOf(key, state.data.champions[key])) + 1) % keys.length]);
    render();
  }

  function cycleOpacity() {
    opacity = OPACITY[(OPACITY.indexOf(opacity) + 1) % OPACITY.length];
    document.documentElement.style.setProperty('--alpha', opacity);
    try { localStorage.setItem('opacity', opacity); } catch { /* not kept */ }
    showNotice(`Nền khung: ${Math.round(opacity * 100)}%`, 1500);
  }

  function showNotice(text, ms) {
    state.notice = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { state.notice = ''; render(); }, ms);
    render();
  }

  function setOtherMode(other) {
    if (other === state.otherMode) return;
    state.otherMode = other;
    if (other) showNotice('Chỉ hỗ trợ ARAM Hỗn Loạn', 4000);
    else render();
  }

  function setView(view) {
    state.view = view;
    state.toast = view === 'hidden';
    clearTimeout(toastTimer);
    if (state.toast) toastTimer = setTimeout(() => { state.toast = false; render(); }, 2000);
    render();
  }

  async function setEditing(on) {
    try {
      if (tauri) await tauri.core.invoke('set_editing', { editing: on });
      state.editing = on;
    } catch {
      // The window kept its old mode, so the page does too.
    }
    render();
  }

  async function load() {
    try {
      if (tauri) {
        const [url, body] = await tauri.core.invoke('overlay_data');
        state.data = JSON.parse(body);
        state.base = new URL(url).origin;
      } else {
        const url = new URL(params.get('data') || '/overlay.json', location.href);
        state.data = await (await fetch(url)).json();
        state.base = url.origin;
      }
      state.error = null;
    } catch {
      state.error = 'Không tải được số liệu, thử lại sau 30 giây';
      setTimeout(load, 30000);
    }
    render();
  }

  addEventListener('keydown', e => {
    if (state.editing && (e.key === 'Enter' || e.key === 'Escape')) setEditing(false);
    if (!tauri && e.key === 's') cycleStyle();
    if (!tauri && e.key === 'f') cycleOpacity();
    if (!tauri && e.key === 'd') setEditing(!state.editing);
    // Same order as View::next in view.rs, for the browser preview only.
    if (!tauri && e.key === 'a') setView({ full: 'compact', compact: 'hidden', hidden: 'full' }[state.view]);
  });

  // In edit mode, pressing anywhere on the overlay moves the window (drag regions only catch the element itself, not its children).
  addEventListener('mousedown', e => {
    if (tauri && state.editing && e.button === 0) tauri.window.getCurrentWindow().startDragging();
  });

  if (tauri) {
    tauri.event.listen('champion', e => { if (e.payload !== state.champion) { state.champion = e.payload; render(); } });
    tauri.event.listen('cycle-style', cycleStyle);
    tauri.event.listen('cycle-opacity', cycleOpacity);
    tauri.event.listen('other-mode', e => setOtherMode(e.payload));
    tauri.event.listen('view', e => setView(e.payload));
    tauri.event.listen('toggle-edit', () => setEditing(!state.editing));
  }
  render();
  load();
  // The site refreshes its numbers daily; pick them up without a restart.
  setInterval(load, 6 * 60 * 60 * 1000);
}
