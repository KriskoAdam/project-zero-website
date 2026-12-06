'use client';

import { useEffect, useRef, useState } from 'react';

const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン012345789ABCDEF';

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
      const fallback = window.setTimeout(() => setVisible(false), 900);
      return () => window.clearTimeout(fallback);
    }

    let width = 0;
    let height = 0;
    let drops: number[] = [];
    let frame = 0;
    let start = 0;
    let stop = false;
    const fontSize = 14;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drops = Array.from({ length: Math.ceil(width / fontSize) }, () => Math.random() * -45);
    };

    const draw = (time: number) => {
      if (stop) return;
      if (!start) start = time;
      context.fillStyle = 'rgba(5, 9, 14, 0.16)';
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px monospace`;
      drops.forEach((y, index) => {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        context.fillStyle = Math.random() > 0.975 ? '#d9fff0' : `rgba(83, 255, 166, ${0.24 + Math.random() * 0.55})`;
        context.fillText(char, index * fontSize, y * fontSize);
        drops[index] = y * fontSize > height && Math.random() > 0.972 ? -Math.random() * 30 : y + 0.55 + Math.random() * 0.5;
      });
      if (time - start < 1050) frame = requestAnimationFrame(draw);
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
      <div className="matrix-brand">
        <span className="matrix-brand-mark">PZ<span>/</span>01</span>
        <span className="matrix-brand-name">PROJECT ZERO</span>
        <span className="matrix-brand-status">INITIALIZING RESEARCH SYSTEM</span>
        <span className="matrix-progress"><i /></span>
      </div>
    </div>
  );
}
