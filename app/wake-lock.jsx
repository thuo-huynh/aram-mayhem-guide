'use client';
import { useEffect, useState } from 'react';

// Off by default; survives moving between champion pages, not a reload.
let wanted = false;

export default function WakeLock() {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    setSupported('wakeLock' in navigator);
    setOn(wanted);
  }, []);

  useEffect(() => {
    if (!on) return;
    let lock, cancelled = false;
    // The browser drops the lock whenever the tab is hidden, so ask again on return.
    const acquire = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (cancelled) next.release();
        else lock = next;
      } catch {
        // Refused (battery saver and the like): show it as off.
        wanted = false;
        setOn(false);
      }
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', acquire);
      lock?.release();
    };
  }, [on]);

  if (!supported) return null;
  return (
    <button type="button" className="wake" aria-pressed={on} onClick={() => { wanted = !on; setOn(!on); }}>
      Giữ màn hình sáng: {on ? 'Bật' : 'Tắt'}
    </button>
  );
}
