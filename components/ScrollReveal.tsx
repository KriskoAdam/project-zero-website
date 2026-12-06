'use client';

import { useEffect } from 'react';

export function ScrollReveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const sections = [...document.querySelectorAll<HTMLElement>('main > .section')];
    const items = [...document.querySelectorAll<HTMLElement>('.method-card, .goal, .profile-card, .info-card, .faq-item')];
    document.querySelectorAll<HTMLElement>('main > .section h2').forEach((heading) => {
      heading.dataset.glitch = heading.textContent?.trim() ?? '';
      heading.classList.add('glitch-subheading');
    });
    sections.forEach((section) => section.setAttribute('data-reveal', 'section'));
    items.forEach((item, index) => {
      item.setAttribute('data-reveal-item', '');
      item.style.setProperty('--reveal-index', String(index % 6));
    });
    document.body.classList.add('motion-ready');

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    [...sections, ...items].forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.body.classList.remove('motion-ready');
    };
  }, []);

  return null;
}
