'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { readRecent } from '../lib/recent.mjs';
import { search } from '../lib/text.mjs';

function ChampionLink({ c, onPick }) {
  return (
    <Link href={`/tuong/${c.slug}`} prefetch={false} onClick={onPick}>
      <img src={`/img/champion/${c.id}.png`} alt="" width="40" height="40" />
      {c.name}
    </Link>
  );
}

// Jump to another champion from any page: ARAM hands out a new one every game.
export default function Switcher({ champions }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState([]);
  const matches = q.trim() ? search(champions, q).slice(0, 6) : [];
  const shown = q.trim() ? matches : recent.map(slug => champions.find(c => c.slug === slug)).filter(Boolean);
  const close = () => { setQ(''); setOpen(false); };

  useEffect(() => { if (open) setRecent(readRecent()); }, [open]);

  return (
    <form
      className="switcher"
      role="search"
      onSubmit={e => { e.preventDefault(); if (matches[0]) { router.push(`/tuong/${matches[0].slug}`); close(); e.currentTarget.querySelector('input').blur(); } }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => { if (e.key === 'Escape') close(); }}
    >
      <input type="search" value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        enterKeyHint="go" placeholder="Đổi tướng" aria-label="Đổi tướng nhanh" />
      {open && (shown.length > 0 || q.trim()) && (
        // Safari does not focus links on click, so keep the input focused while choosing.
        <ul onPointerDown={e => e.preventDefault()}>
          {!q.trim() && <li className="muted">Vừa xem</li>}
          {shown.map(c => <li key={c.slug}><ChampionLink c={c} onPick={close} /></li>)}
          {!shown.length && <li className="muted">Không có tướng nào tên “{q}”.</li>}
        </ul>
      )}
    </form>
  );
}
