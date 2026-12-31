'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyPromptButton({
  prompt,
  label,
  copiedLabel,
  failedLabel,
}: {
  prompt: string;
  label: string;
  copiedLabel: string;
  failedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(prompt);
      ok = true;
    } catch {
      const area = document.createElement('textarea');
      area.value = prompt;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      document.body.removeChild(area);
    }
    setCopied(ok);
    setFailed(!ok);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { setCopied(false); setFailed(false); }, ok ? 2000 : 5000);
  }

  return (
    <button type="button" className={`task-copy${copied ? ' is-copied' : ''}`} onClick={copy} aria-live="polite">
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? copiedLabel : failed && failedLabel ? failedLabel : label}
    </button>
  );
}
