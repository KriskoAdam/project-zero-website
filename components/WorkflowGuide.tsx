'use client';
import { useEffect, useMemo, useState } from 'react';
import { AppWindow, Apple, Bot, Check, Cpu, ExternalLink, Sparkles, Terminal } from 'lucide-react';
import { CopyPromptButton } from '@/components/CopyPromptButton';
import type { Locale } from '@/lib/content';
import type { WorkflowContent } from '@/lib/workflow';
import { guideText, type GuideText } from '@/lib/workflow-guide-text';
import { buildScenario, normalizeScenario, scenarioFromSearch, scenarioSearch } from '@/lib/workflow-scenarios.mjs';

const tools = [
  ['DeepSeek','deepseek','https://chat.deepseek.com'],['RedteamAgents','redteam-agents','https://github.com/NeoTheCapt/RedteamAgent'],['OpenCode','opencode','https://opencode.ai'],['Claude','claude','https://docs.anthropic.com/en/docs/claude-code'],['Codex','codex','https://openai.com/codex'],['FreeLLMAPI','freellmapi','https://github.com/tashfeenahmed/freellmapi/releases'],['Tasks','tasks',''],['Discord','discord','https://discord.gg/VW7K2w3Dk'],
] as const;

const thumbnailCredit: Record<Locale, string> = {
  en: 'Image credits: Tool previews are shown only to identify each tool. Product names, logos and screenshots belong to their respective owners (DeepSeek, Anthropic, OpenAI, Anomaly, Discord, Tashfeen Ahmed). Project Zero is not affiliated with, endorsed by, or sponsored by them. FreeLLMAPI screenshot under the MIT License.',
  sk: 'Kredity obrázkov: Náhľady nástrojov slúžia len na ich identifikáciu. Názvy produktov, logá a snímky obrazovky patria ich príslušným vlastníkom (DeepSeek, Anthropic, OpenAI, Anomaly, Discord, Tashfeen Ahmed). Project Zero s nimi nie je prepojený, nie je nimi podporovaný ani sponzorovaný. Snímka FreeLLMAPI je pod licenciou MIT.',
  es: 'Créditos de imágenes: Las vistas previas se muestran solo para identificar cada herramienta. Los nombres de productos, logotipos y capturas de pantalla pertenecen a sus respectivos propietarios (DeepSeek, Anthropic, OpenAI, Anomaly, Discord, Tashfeen Ahmed). Project Zero no está afiliado a ellos ni cuenta con su respaldo o patrocinio. Captura de FreeLLMAPI bajo la licencia MIT.',
  de: 'Bildnachweise: Die Vorschauen der Werkzeuge dienen nur zu ihrer Identifizierung. Produktnamen, Logos und Screenshots gehören ihren jeweiligen Eigentümern (DeepSeek, Anthropic, OpenAI, Anomaly, Discord, Tashfeen Ahmed). Project Zero ist mit ihnen weder verbunden noch wird es von ihnen unterstützt oder gesponsert. FreeLLMAPI-Screenshot unter der MIT-Lizenz.',
  fr: 'Crédits des images : les aperçus des outils servent uniquement à les identifier. Les noms de produits, logos et captures d’écran appartiennent à leurs propriétaires respectifs (DeepSeek, Anthropic, OpenAI, Anomaly, Discord, Tashfeen Ahmed). Project Zero n’est ni affilié à eux, ni approuvé ou sponsorisé par eux. Capture FreeLLMAPI sous licence MIT.',
  pt: 'Créditos das imagens: As pré-visualizações das ferramentas servem apenas para as identificar. Os nomes dos produtos, logótipos e capturas de ecrã pertencem aos respetivos proprietários (DeepSeek, Anthropic, OpenAI, Anomaly, Discord, Tashfeen Ahmed). O Project Zero não está afiliado a eles nem é apoiado ou patrocinado por eles. Captura do FreeLLMAPI sob a licença MIT.',
  ja: '画像クレジット：各ツールのプレビューは識別目的でのみ表示しています。製品名、ロゴ、スクリーンショットはそれぞれの所有者（DeepSeek、Anthropic、OpenAI、Anomaly、Discord、Tashfeen Ahmed）に帰属します。Project Zero はそれらの所有者と提携しておらず、承認やスポンサー支援も受けていません。FreeLLMAPI のスクリーンショットは MIT ライセンスです。',
};

function fill(text: string, s: ReturnType<typeof buildScenario>) {
  return text.replaceAll('{ai}', s.aiName).replaceAll('{terminal}', s.terminal).replaceAll('{base}', s.base).replaceAll('{port}', String(s.port));
}

function bodyFor(id: string, t: GuideText, s: ReturnType<typeof buildScenario>) {
  const key = id === 'prepare' ? `prepare${s.os === 'windows' ? 'Windows' : s.os === 'macos' ? 'Macos' : 'Linux'}`
    : id === 'ownAccount' ? `own${s.ai === 'opencode' ? 'Opencode' : s.ai === 'claude' ? 'Claude' : 'Codex'}`
    : id === 'freeDownload' ? `freeDownload${s.freeMethod === 'desktop' ? 'Desktop' : 'Docker'}`
    : id === 'redInstall' ? `redInstall${s.redRoute === 'docker' ? 'Docker' : 'Native'}`
    : id === 'redRun' ? `redRun${s.redRoute === 'docker' ? 'Docker' : 'Native'}`
    : id;
  return fill(t.bodies[key] || '', s);
}

function Code({ text, t }: { text: string; t: GuideText }) {
  if (!text) return null;
  return <div className="wf-code"><div className="wf-copy"><CopyPromptButton prompt={text} label={t.copy} copiedLabel={t.copied} /></div><pre>{text}</pre></div>;
}

type Choice = { value: string; label: string; sub?: string; icon?: React.ReactNode };

function Selector({ label, value, choices, onChange }: { label: string; value: string; choices: Choice[]; onChange: (v: string) => void }) {
  return <fieldset className="wf-selector"><legend>{label}</legend><div>
    {choices.map((ch) => <button key={ch.value} type="button" className={value === ch.value ? 'active' : ''} aria-pressed={value === ch.value} onClick={() => onChange(ch.value)}>
      {ch.icon}<span>{ch.label}{ch.sub ? <small>{ch.sub}</small> : null}</span>
    </button>)}
  </div></fieldset>;
}

export function WorkflowGuide({ locale, c }: { locale: Locale; c: WorkflowContent }) {
  const t = guideText[locale];
  const [raw, setRaw] = useState(() => normalizeScenario({ os: 'windows', ai: 'opencode', source: 'freellmapi', freeMethod: 'docker', redRoute: 'native' }));
  const s = useMemo(() => buildScenario(raw), [raw]);

  useEffect(() => {
    const fromUrl = window.location.search.includes('os=') ? scenarioFromSearch(window.location.search) : null;
    let saved: any = null;
    try { saved = JSON.parse(window.localStorage.getItem('pz-workflow-scenario') || 'null'); } catch {}
    if (fromUrl) setRaw(fromUrl);
    else if (saved) setRaw(normalizeScenario(saved));
    else {
      const p = navigator.platform.toLowerCase();
      setRaw((prev) => normalizeScenario({ ...prev, os: p.includes('mac') ? 'macos' : p.includes('linux') ? 'linux' : 'windows', freeMethod: p.includes('mac') || p.includes('linux') ? 'desktop' : 'docker' }));
    }
  }, []);

  useEffect(() => {
    const search = scenarioSearch(raw);
    window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`);
    try { window.localStorage.setItem('pz-workflow-scenario', JSON.stringify(raw)); } catch {}
    document.querySelectorAll<HTMLAnchorElement>('a[href^="/en/workflow"],a[href^="/sk/workflow"],a[href^="/es/workflow"],a[href^="/de/workflow"],a[href^="/fr/workflow"],a[href^="/pt/workflow"],a[href^="/ja/workflow"]')
      .forEach((a) => { a.href = `${a.pathname}${search}`; });
  }, [raw]);

  const set = (patch: Record<string, string>) => setRaw((prev) => normalizeScenario({ ...prev, ...patch }));
  const summary = [
    s.os === 'windows' ? 'Windows → WSL2 Ubuntu' : s.os === 'macos' ? `macOS ${s.variant === 'arm64' ? 'Apple Silicon' : 'Intel'}` : `Linux ${s.variant}`,
    s.aiName,
    s.source === 'freellmapi' ? `FreeLLMAPI ${s.freeMethod === 'desktop' ? t.desktop : t.docker} :${s.port}` : t.own,
    s.redRoute === 'none' ? t.redNone : s.redRoute === 'docker' ? t.redDocker : t.redNative,
  ];
  const variantChoices: Choice[] = s.os === 'macos'
    ? [{ value: 'arm64', label: 'Apple Silicon (M1–M4)' }, { value: 'x64', label: 'Intel' }]
    : [{ value: 'ubuntu', label: 'Ubuntu / Debian' }, { value: 'fedora', label: 'Fedora' }, { value: 'arch', label: 'Arch' }];

  return (<>
    <section className="article-section"><h2>{c.tools}</h2>
      <div className="wf-tools">{tools.map(([name, img, href], i) => <a key={name} className="wf-tool" href={name === 'Tasks' ? `/${locale}/tasks` : href} target={name === 'Tasks' ? undefined : '_blank'} rel="noreferrer"><img src={`/workflow-tools/${img}.svg`} alt={name} width={800} height={500} loading="lazy" /><strong>{name}</strong><span>{t.toolsDesc[i]}</span></a>)}</div>
      <p className="wf-credits">{thumbnailCredit[locale]}</p>
      <p>{c.note}</p>
    </section>
    <section className="article-section wf-guide" id="setup-guide">
      <div className="section-kicker">SETUP</div>
      <h2>{t.guide}</h2><p>{t.guideLead}</p>
      <noscript><p className="wf-noscript">{t.noScript}</p></noscript>
      <Selector label={t.os} value={s.os} onChange={(v) => set({ os: v, variant: v === 'macos' ? 'arm64' : v === 'linux' ? 'ubuntu' : 'wsl', freeMethod: v === 'windows' ? 'docker' : raw.freeMethod })} choices={[
        { value: 'windows', label: 'Windows', sub: 'WSL2 Ubuntu', icon: <AppWindow size={20} /> },
        { value: 'macos', label: 'macOS', icon: <Apple size={20} /> },
        { value: 'linux', label: 'Linux', icon: <Terminal size={20} /> },
      ]} />
      {s.os !== 'windows' ? <Selector label={s.os === 'macos' ? t.variantMac : t.variantLinux} value={s.variant} onChange={(v) => set({ variant: v })} choices={variantChoices} /> : null}
      <Selector label={t.ai} value={s.ai} onChange={(v) => set({ ai: v })} choices={[
        { value: 'opencode', label: 'OpenCode', icon: <Terminal size={20} /> },
        { value: 'claude', label: 'Claude Code', icon: <Sparkles size={20} /> },
        { value: 'codex', label: 'Codex', icon: <Bot size={20} /> },
      ]} />
      <Selector label={t.source} value={s.source} onChange={(v) => set({ source: v })} choices={[
        { value: 'own', label: t.own, sub: t.ownSub },
        { value: 'freellmapi', label: t.free, sub: t.freeSub, icon: <Cpu size={20} /> },
      ]} />
      {s.source === 'freellmapi' ? <Selector label={t.freeMethod} value={s.freeMethod} onChange={(v) => set({ freeMethod: v })} choices={[
        { value: 'desktop', label: t.desktop, sub: '127.0.0.1:31415' },
        { value: 'docker', label: t.docker, sub: '127.0.0.1:3001' },
      ]} /> : null}
      <Selector label={s.source === 'freellmapi' ? t.red.replace('5.', '5.') : t.red.replace('5.', '4.')} value={s.redRoute} onChange={(v) => set({ redRoute: v })} choices={[
        { value: 'native', label: t.redNative },
        { value: 'docker', label: t.redDocker, sub: 'OpenCode' },
        { value: 'none', label: t.redNone },
      ]} />
      <div className="wf-selected wf-sticky"><Check size={18} /><span>{t.selected}: <strong>{summary.join(' + ')}</strong></span></div>
      {s.steps.map((step, i) => <section className="wf-step" key={step.id} id={`step-${step.id}`}>
        <div className="section-kicker">{String(i + 1).padStart(2, '0')} / {summary.join(' / ')}</div>
        <h3>{t.heads[step.id]}</h3>
        <p>{bodyFor(step.id, t, s)}</p>
        {step.links.length ? <div className="wf-links">{step.links.map(([label, href]) => <a key={label + href} href={href === 'TASKS' ? `/${locale}/tasks` : href} target={href === 'TASKS' ? undefined : '_blank'} rel="noreferrer">{t.openLink}: {label}<ExternalLink size={16} /></a>)}</div> : null}
        {step.code ? <p className="wf-paste">{t.pasteInto}: <strong>{step.id === 'prepare' && s.os === 'windows' ? 'PowerShell → Ubuntu' : s.terminal}</strong></p> : null}
        <Code text={step.code} t={t} />
        {step.advanced ? <details className="wf-advanced"><summary>{t.advanced}</summary><Code text={step.advanced} t={t} /></details> : null}
        <p className="wf-expected"><Check size={17} /><span><strong>{t.shouldSee}:</strong> {fill(t.expected[step.id] || '', s)}</span></p>
      </section>)}
    </section>
  </>);
}

export function PromptCard({ title, text, locale }: { title: string; text: string; locale: Locale }) {
  const t = guideText[locale];
  return <section className="article-section wf-prompt"><h2>{title}</h2><div className="wf-copy wf-copy-big"><CopyPromptButton prompt={text} label={t.copy} copiedLabel={t.copied} /></div><pre>{text}</pre></section>;
}
