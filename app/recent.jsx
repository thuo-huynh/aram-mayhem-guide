'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { readRecent, rememberChampion } from '../lib/recent.mjs';

export function Remember({ slug }) {
  useEffect(() => { rememberChampion(slug); }, [slug]);
  return null;
}

export function Recent({ champions }) {
  const [list, setList] = useState([]);
  useEffect(() => { setList(readRecent().map(slug => champions.find(c => c.slug === slug)).filter(Boolean)); }, [champions]);
  if (!list.length) return null;
  return (
    <section aria-label="Tướng vừa xem">
      <h2>Vừa xem</h2>
      <div className="grid">
        {list.map(c => (
          <Link key={c.slug} className="champ" href={`/tuong/${c.slug}`} prefetch={false}>
            <img src={`/img/champion/${c.id}.png`} alt="" width="72" height="72" />
            <span>{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
