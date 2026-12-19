'use client';

import { useRef } from 'react';

/**
 * Hero artwork: an original generated console render stored in the repository.
 * Replaces the previous hotlinked retailer product photos, so the hero
 * loads instantly, works offline, and has no third-party licensing risk.
 * Gentle pointer parallax on desktop; fully static for reduced motion
 * (handled in CSS) and touch devices.
 */
export function Switch3D() {
  const tiltRef = useRef<HTMLDivElement>(null);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = tiltRef.current;
    if (!el || event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
  }

  function onLeave() {
    if (tiltRef.current) tiltRef.current.style.transform = '';
  }

  return (
    <div className="console-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <span className="console-chip chip-a"><b>MARIKO</b> · T210B01</span>
      <span className="console-chip chip-b">HORIZON OS · <b>RESEARCH</b></span>
      <span className="console-chip chip-c">EVIDENCE-LED · <b>OPEN</b></span>
      <div className="console-tilt" ref={tiltRef}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="console-svg hero-console-img"
          src="/images/switch-hero.svg"
          alt="Nintendo Switch console with neon red and neon blue Joy-Con controllers showing the PROJECT ZERO research interface"
          width={1280}
          height={720}
          fetchPriority="high"
        />
      </div>
      <div className="switch-image-caption">
        <span>HARDWARE PLATFORM</span>
        <b>NINTENDO SWITCH · NEON RED / BLUE</b>
      </div>
    </div>
  );
}
