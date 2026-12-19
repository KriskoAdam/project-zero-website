'use client';

import { useEffect, useRef, useState } from 'react';

const STATUS = [
  'Initializing secure session',
  'Loading research interface',
  'Verifying evidence standards',
  'Ready',
];

/**
 * Full-screen loading screen shown once per browser session.
 * Fast by design (~0.9s), skippable by reduced-motion, and it never
 * blocks rendering: the page paints underneath while it fades out.
 */
export function MatrixIntro() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem('pz-loader-seen') === '1';
      window.sessionStorage.setItem('pz-loader-seen', '1');
    } catch {
      seen = false;
    }
    if (reduceMotion || seen) {
      setHidden(true);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out so the bar feels responsive, then settles at 100%.
      setProgress(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDone(true);
        window.setTimeout(() => setHidden(true), 500);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (hidden) return null;

  const status = STATUS[Math.min(STATUS.length - 1, Math.floor(progress / 34))];

  return (
    <div className={`pz-loader${done ? ' is-done' : ''}`} aria-hidden="true">
      <noscript>
        <style>{'.pz-loader{display:none!important}'}</style>
      </noscript>
      <div className="pz-loader-inner">
        <div className="pz-loader-mark" />
        <div className="pz-loader-name">PROJECT ZERO</div>
        <div className="pz-loader-status">{status}</div>
        <div className="pz-loader-bar">
          <i style={{ width: `${progress}%` }} />
        </div>
        <div className="pz-loader-pct">{progress}%</div>
      </div>
    </div>
  );
}

export { MatrixIntro as LoadingScreen };
