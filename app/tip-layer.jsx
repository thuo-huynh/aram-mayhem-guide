'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// One tooltip for the whole page: hover, keyboard focus or tap on any [data-tip-title].
export default function TipLayer() {
  const [target, setTarget] = useState(null);
  const box = useRef(null);

  useEffect(() => {
    const find = e => e.target.closest?.('[data-tip-title]') ?? null;
    const show = e => setTarget(find(e));
    const hide = () => setTarget(null);
    const leave = e => { if (e.pointerType === 'mouse' && find(e) && !find(e).contains(e.relatedTarget)) hide(); };
    const key = e => { if (e.key === 'Escape') hide(); };
    const events = [
      ['pointerover', e => { if (e.pointerType === 'mouse' && find(e)) show(e); }],
      ['pointerout', leave],
      ['focusin', show],
      ['focusout', hide],
      ['click', show], // a tap anywhere else closes it
      ['keydown', key],
      ['scroll', hide],
    ];
    for (const [name, fn] of events) document.addEventListener(name, fn, true);
    return () => { for (const [name, fn] of events) document.removeEventListener(name, fn, true); };
  }, []);

  // Above the icon when it fits, else below, always inside the window.
  useLayoutEffect(() => {
    if (!target || !box.current) return;
    const icon = target.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = box.current;
    const left = Math.min(Math.max(8, icon.left + icon.width / 2 - width / 2), window.innerWidth - width - 8);
    const above = icon.top - height - 8;
    const top = above >= 8 ? above : Math.max(8, Math.min(icon.bottom + 8, window.innerHeight - height - 8));
    Object.assign(box.current.style, { left: left + 'px', top: top + 'px' });
  }, [target]);

  if (!target?.isConnected) return null;
  return (
    <div ref={box} className="tipbox" role="tooltip">
      <strong>{target.dataset.tipTitle}</strong>
      <p>{target.dataset.tip}</p>
    </div>
  );
}
