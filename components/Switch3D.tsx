'use client';

import { useRef } from 'react';

/**
 * Hero artwork: an original inline-SVG console illustration.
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
        <svg
          className="console-svg"
          viewBox="0 0 880 470"
          role="img"
          aria-label="Illustration of a Nintendo Switch console with neon red and neon blue Joy-Con controllers showing the PROJECT ZERO research interface"
        >
          <defs>
            <linearGradient id="pz-red" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff5c74" />
              <stop offset="55%" stopColor="#f02a47" />
              <stop offset="100%" stopColor="#b3122f" />
            </linearGradient>
            <linearGradient id="pz-blue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5fd8f7" />
              <stop offset="55%" stopColor="#18b6e8" />
              <stop offset="100%" stopColor="#087aa6" />
            </linearGradient>
            <linearGradient id="pz-screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#16233a" />
              <stop offset="55%" stopColor="#0a1220" />
              <stop offset="100%" stopColor="#0d1a2e" />
            </linearGradient>
            <linearGradient id="pz-bar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff3b57" />
              <stop offset="52%" stopColor="#c94b8c" />
              <stop offset="100%" stopColor="#38c8f0" />
            </linearGradient>
            <radialGradient id="pz-orb" cx="0.38" cy="0.32" r="0.85">
              <stop offset="0%" stopColor="#2a5d8a" />
              <stop offset="70%" stopColor="#10233c" />
              <stop offset="100%" stopColor="#0a1626" />
            </radialGradient>
          </defs>

          {/* orbit rings */}
          <ellipse cx="440" cy="235" rx="415" ry="150" fill="none" stroke="rgba(56,200,240,0.22)" strokeWidth="1.5" transform="rotate(-9 440 235)" />
          <ellipse cx="440" cy="235" rx="415" ry="150" fill="none" stroke="rgba(255,59,87,0.18)" strokeWidth="1.5" transform="rotate(11 440 235)" />
          <circle cx="92" cy="150" r="5" fill="#38c8f0" />
          <circle cx="798" cy="318" r="5" fill="#ff3b57" />
          <circle cx="742" cy="96" r="3.5" fill="#8b7cf6" />

          {/* left Joy-Con (red) */}
          <g>
            <path d="M118 96 a34 34 0 0 1 34-34 h44 v346 h-44 a34 34 0 0 1-34-34 z" fill="url(#pz-red)" />
            <path d="M118 96 a34 34 0 0 1 34-34 h44 v346 h-44 a34 34 0 0 1-34-34 z" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            <circle cx="157" cy="168" r="27" fill="#141a24" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
            <circle cx="157" cy="168" r="17" fill="#232d3d" />
            <circle cx="149" cy="160" r="5" fill="rgba(255,255,255,0.35)" />
            <g fill="#141a24" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5">
              <rect x="149" y="248" width="16" height="16" rx="4" />
              <rect x="127" y="270" width="16" height="16" rx="4" />
              <rect x="171" y="270" width="16" height="16" rx="4" />
              <rect x="149" y="292" width="16" height="16" rx="4" />
            </g>
            <rect x="146" y="346" width="22" height="7" rx="3.5" fill="rgba(0,0,0,0.35)" />
          </g>

          {/* right Joy-Con (blue) */}
          <g>
            <path d="M762 96 a34 34 0 0 0-34-34 h-44 v346 h44 a34 34 0 0 0 34-34 z" fill="url(#pz-blue)" />
            <path d="M762 96 a34 34 0 0 0-34-34 h-44 v346 h44 a34 34 0 0 0 34-34 z" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
            <g fill="#141a24" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5">
              <circle cx="723" cy="140" r="11" />
              <circle cx="697" cy="166" r="11" />
              <circle cx="749" cy="166" r="11" />
              <circle cx="723" cy="192" r="11" />
            </g>
            <circle cx="723" cy="286" r="27" fill="#141a24" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
            <circle cx="723" cy="286" r="17" fill="#232d3d" />
            <circle cx="715" cy="278" r="5" fill="rgba(255,255,255,0.35)" />
            <path d="M714 350 h18 M723 341 v18" stroke="rgba(0,0,0,0.45)" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* console body + screen */}
          <rect x="196" y="62" width="488" height="346" rx="16" fill="#11161f" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <rect x="216" y="82" width="448" height="306" rx="10" fill="url(#pz-screen)" stroke="rgba(148,180,225,0.35)" />
          {/* screen grid */}
          <g stroke="rgba(148,180,225,0.07)">
            {[276, 336, 396, 456, 516, 576].map((x) => (
              <line key={x} x1={x} y1="82" x2={x} y2="388" />
            ))}
            {[142, 202, 262, 322].map((y) => (
              <line key={y} x1="216" y1={y} x2="664" y2={y} />
            ))}
          </g>
          {/* screen chrome */}
          <circle cx="240" cy="108" r="5" fill="#3ddc97" />
          <text x="254" y="112" fontFamily="monospace" fontSize="11" letterSpacing="2" fill="#8fa5bf">PROJECT ZERO · RESEARCH INTERFACE</text>
          <text x="640" y="112" textAnchor="end" fontFamily="monospace" fontSize="11" letterSpacing="2" fill="#5f7592">MARIKO</text>
          {/* emblem */}
          <circle cx="440" cy="216" r="62" fill="url(#pz-orb)" stroke="rgba(56,200,240,0.65)" strokeWidth="1.5" />
          <ellipse cx="440" cy="216" rx="82" ry="30" fill="none" stroke="rgba(255,59,87,0.55)" strokeWidth="1.5" transform="rotate(-18 440 216)" />
          <text x="440" y="232" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="40" letterSpacing="-2" fill="#f2f7fd">PZ</text>
          <text x="440" y="316" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="17" letterSpacing="6" fill="#eef3fb">PROJECT ZERO</text>
          <text x="440" y="338" textAnchor="middle" fontFamily="monospace" fontSize="10" letterSpacing="3" fill="#7e93ad">INDEPENDENT SECURITY RESEARCH</text>
          {/* progress */}
          <rect x="300" y="356" width="280" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
          <rect x="300" y="356" width="196" height="5" rx="2.5" fill="url(#pz-bar)" />
          {/* code lines left / right */}
          <g fill="rgba(56,200,240,0.5)">
            <rect x="238" y="160" width="64" height="6" rx="3" />
            <rect x="238" y="178" width="44" height="6" rx="3" opacity="0.65" />
            <rect x="238" y="196" width="56" height="6" rx="3" opacity="0.45" />
          </g>
          <g fill="rgba(255,59,87,0.55)">
            <rect x="578" y="160" width="64" height="6" rx="3" />
            <rect x="598" y="178" width="44" height="6" rx="3" opacity="0.65" />
            <rect x="586" y="196" width="56" height="6" rx="3" opacity="0.45" />
          </g>
          {/* glass reflection */}
          <path d="M216 82 h210 L300 388 h-84 z" fill="rgba(255,255,255,0.045)" />
        </svg>
      </div>
      <div className="switch-image-caption">
        <span>HARDWARE PLATFORM</span>
        <b>NINTENDO SWITCH · NEON RED / BLUE</b>
      </div>
    </div>
  );
}
