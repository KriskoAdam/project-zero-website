'use client';

import { useEffect, useRef, useState } from 'react';

const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEF{}[]<>/\\=+-_*';

export function MatrixIntro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    setVisible(true);

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      const fallback = window.setTimeout(() => setVisible(false), 3200);
      return () => window.clearTimeout(fallback);
    }

    let width = 0;
    let height = 0;
    let drops: number[] = [];
    let frame = 0;
    let start = 0;
    let stop = false;
    const fontSize = 12;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drops = Array.from({ length: Math.ceil(width / fontSize) }, () => Math.random() * -height / fontSize);
    };

    const draw = (time: number) => {
      if (stop) return;
      if (!start) start = time;
      context.fillStyle = 'rgba(5, 9, 14, 0.11)';
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px monospace`;
      drops.forEach((y, index) => {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        context.fillStyle = Math.random() > 0.94 ? '#d9fff0' : `rgba(83, 255, 166, ${0.26 + Math.random() * 0.68})`;
        context.fillText(char, index * fontSize, y * fontSize);
        drops[index] = y * fontSize > height && Math.random() > 0.955 ? -Math.random() * 45 : y + 0.75 + Math.random() * 1.05;
      });
      if (time - start < 3200) frame = requestAnimationFrame(draw);
      else setVisible(false);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  if (!visible) return null;
  return (
    <div className="matrix-intro" aria-hidden="true">
      <canvas ref={canvasRef} className="matrix-canvas" />
      <div className="matrix-vignette" />
      <div className="matrix-scanline" />
      <div className="matrix-hud matrix-hud-top"><span>SYS://PZ-01</span><span>SECURE CHANNEL · ACTIVE</span></div>
      <div className="matrix-hud matrix-hud-bottom"><span>MEMORY MAP // 0x7E000000</span><span>RESEARCH MODE <i /></span></div>
      <div className="matrix-logs matrix-log-left"><span>&gt; mounting research node</span><span>&gt; mapping firmware sectors</span><span>&gt; initializing analysis core</span><span>&gt; access channel stable</span></div>
      <div className="matrix-logs matrix-log-right"><span>FW_SCAN <b>OK</b></span><span>CORE_SYNC <b>OK</b></span><span>TRACE_LINK <b>LIVE</b></span><span>HASH <b>7E.A1.09.C4</b></span></div>
      <div className="matrix-glitch-strip matrix-glitch-strip-a" /><div className="matrix-glitch-strip matrix-glitch-strip-b" />
      <div className="matrix-corner matrix-corner-a" /><div className="matrix-corner matrix-corner-b" />
      <div className="matrix-brand">
        <span className="matrix-brand-mark">PZ<span>/</span>01</span>
        <span className="matrix-brand-name">PROJECT ZERO</span>
        <span className="matrix-brand-status matrix-status-stack"><span>ESTABLISHING SECURE SHELL</span><span>DECODING MEMORY MAP</span><span>SYNCING RESEARCH NODE</span><span>DECRYPTING ENVIRONMENT</span></span>
        <span className="matrix-progress"><i /></span>
        <span className="matrix-progress-value">LOADING SYSTEM MODULES <b>03</b> / <b>07</b></span>
      </div>
    </div>
  );
}
