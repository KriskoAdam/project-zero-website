"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const labels: Record<string, [string, string]> = {
  en: ["Sound: On", "Sound: Off"],
  sk: ["Zvuk: zapnutý", "Zvuk: vypnutý"],
  es: ["Sonido: activado", "Sonido: desactivado"],
  de: ["Ton: an", "Ton: aus"],
  fr: ["Son : activé", "Son : désactivé"],
  pt: ["Som: ligado", "Som: desligado"],
  ja: ["サウンド: オン", "サウンド: オフ"],
};

/**
 * Subtle ambient background lights plus quiet Web Audio interface sounds.
 * The AudioContext is only created/resumed inside user-gesture handlers,
 * so nothing can play before the visitor interacts with the page.
 * Light movement is disabled in CSS under prefers-reduced-motion.
 */
export default function AmbientEffects({ locale }: { locale: string }) {
  const [enabled, setEnabled] = useState(true);
  const contextRef = useRef<AudioContext | null>(null);
  const lastHoverRef = useRef(0);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("pz-sound") === "off") setEnabled(false);
    } catch { /* storage unavailable */ }
  }, []);

  const play = useCallback((from: number, to: number, duration: number, gainValue: number) => {
    try {
      if (!contextRef.current) {
        const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        contextRef.current = new Ctor();
      }
      const ctx = contextRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch { /* audio unavailable */ }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const interactive = (target: EventTarget | null) =>
      target instanceof Element ? target.closest("a, button, [role='button']") : null;
    const onClick = (event: MouseEvent) => {
      const el = interactive(event.target);
      if (el && !el.hasAttribute("data-sound-toggle")) play(620, 440, 0.09, 0.018);
    };
    const onHover = (event: PointerEvent) => {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const now = performance.now();
      if (now - lastHoverRef.current < 220) return;
      const el = interactive(event.target);
      if (el && !el.hasAttribute("data-sound-toggle")) {
        lastHoverRef.current = now;
        play(880, 840, 0.035, 0.004);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onHover);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onHover);
    };
  }, [enabled, play]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try { window.localStorage.setItem("pz-sound", next ? "on" : "off"); } catch { /* ignore */ }
    if (next) play(523, 784, 0.14, 0.02);
  };

  const [onLabel, offLabel] = labels[locale] ?? labels.en;
  return (
    <>
      <div className="ambient-lights" aria-hidden="true"><span /><span /><span /></div>
      <button type="button" className="sound-toggle" data-sound-toggle aria-pressed={enabled} onClick={toggle}>
        {enabled ? onLabel : offLabel}
      </button>
    </>
  );
}
