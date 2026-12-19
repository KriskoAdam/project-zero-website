'use client';

import { useEffect, useState } from 'react';

export function MatrixIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setVisible(true);
    const timeout = window.setTimeout(() => setVisible(false), 1850);
    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;
  return (
    <div className="matrix-intro matrix-intro-light" aria-hidden="true">
      <div className="matrix-loader-orbit"><span className="matrix-loader-half matrix-loader-red" /><span className="matrix-loader-half matrix-loader-blue" /><i /></div>
      <div className="matrix-brand">
        <span className="matrix-brand-name">PROJECT ZERO</span>
        <span className="matrix-brand-status">LOADING RESEARCH ENVIRONMENT</span>
        <span className="matrix-progress"><i /></span>
        <span className="matrix-progress-value">INITIALIZING <b>SECURE</b> SESSION</span>
      </div>
    </div>
  );
}
