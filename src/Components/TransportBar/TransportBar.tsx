import { useEffect, useRef, useState } from 'react';
import './TransportBar.css';

export type TransportState = 'idle' | 'counting' | 'playing' | 'paused' | 'recording';

type Props = {
  state: TransportState;
  totalLength: number;
  durationSec?: number;
};

export default function TransportBar({ state, totalLength, durationSec = 0 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [sec, setSec] = useState(0);

  useEffect(() => {
    const syncRect = () => {
      const bar = ref.current;
      const ruler = bar?.parentElement?.querySelector('.header-ruler') as HTMLElement | null
        ?? (bar?.closest('.header-root')?.querySelector('.header-ruler') as HTMLElement | null);
      const footer = document.querySelector('footer') as HTMLElement | null;
      if (!bar || !ruler) return;

      const r = ruler.getBoundingClientRect();
      const bottom = footer ? footer.getBoundingClientRect().bottom : r.bottom;

      bar.style.top = `${r.top}px`;
      bar.style.height = `${Math.max(0, bottom - r.top)}px`;
      bar.style.setProperty('--ruler-left', `${r.left}px`);
      bar.style.setProperty('--ruler-width', `${r.width}px`);
    };

    syncRect();
    const ro = new ResizeObserver(syncRect);
    ro.observe(document.body);
    window.addEventListener('resize', syncRect);
    window.addEventListener('scroll', syncRect, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncRect);
      window.removeEventListener('scroll', syncRect, true);
    };
  }, [state, totalLength]);

  useEffect(() => {
    if (state === 'idle' || state === 'counting') {
      setSec(0);
      return;
    }
    if (state === 'paused' || totalLength <= 0) return;

    const limit =
      state === 'playing' && durationSec > 0
        ? Math.min(totalLength, durationSec)
        : totalLength;
    const start = performance.now() - sec * 1000;

    const id = window.setInterval(() => {
      const next = (performance.now() - start) / 1000;
      if (next >= limit) setSec(0);
      else setSec(next);
    }, 50);

    return () => window.clearInterval(id);
  }, [state, totalLength, durationSec]);

  const pct = totalLength > 0 ? Math.min(100, (sec / totalLength) * 100) : 0;

  return (
    <div
      ref={ref}
      className={`transport-bar ${state === 'recording' ? 'recording' : ''}`}
      style={{ left: `calc(var(--ruler-left, 0px) + var(--ruler-width, 0px) * ${pct / 100})` }}
      aria-hidden="true"
    />
  );
}