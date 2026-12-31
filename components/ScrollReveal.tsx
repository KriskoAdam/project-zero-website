'use client';

import { useEffect } from 'react';

/**
 * Progressive-enhancement reveal animations + pointer-tracked card glow.
 * Content is fully visible without JavaScript; this only adds motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const sections = [...document.querySelectorAll<HTMLElement>('main > .section:not(.workflow-page)')];
    const items = [
      ...document.querySelectorAll<HTMLElement>(
        '.method-card, .goal-row, .profile-card, .info-card, .faq-item, .stat-cell',
      ),
    ].filter((item) => !item.closest('.workflow-page'));
    sections.forEach((section) => section.setAttribute('data-reveal', 'section'));
    items.forEach((item, index) => {
      item.setAttribute('data-reveal-item', '');
      item.style.setProperty('--reveal-index', String(index % 6));
    });
    document.body.classList.add('motion-ready');

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      // threshold 0: a whole article can be one huge .section taller than
      // 10x the mobile viewport, so a ratio threshold would never fire and
      // the page would stay opacity:0 (blank workflow page on iPhone).
      { threshold: 0, rootMargin: '0px 0px -40px 0px' },
    );
    [...sections, ...items].forEach((element) => observer.observe(element));
    // Failsafe: never leave content hidden if the observer misses.
    const failsafe = window.setTimeout(() => {
      [...sections, ...items].forEach((element) => element.classList.add('is-visible'));
    }, 1500);

    // Pointer-tracked glow on cards (CSS vars consumed by globals.css).
    const cards = [...document.querySelectorAll<HTMLElement>('.method-card, .info-card, .profile-card')];
    const onMove = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    };
    cards.forEach((card) => card.addEventListener('pointermove', onMove));

    return () => {
      window.clearTimeout(failsafe);
      observer.disconnect();
      cards.forEach((card) => card.removeEventListener('pointermove', onMove));
      document.body.classList.remove('motion-ready');
    };
  }, []);

  return null;
}
