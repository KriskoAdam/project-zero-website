import type { Locale } from '@/lib/content';

// One-click official download / provider buttons inside every guide step.
// Adam (2026-12-31): steps must contain one-click options to download the
// required things, e.g. go straight to the provider with the download/key
// link. Every URL below is the official page (verified 2026-12-31):
// FreeLLMAPI Microsoft Store + GitHub releases, OpenCode Desktop
// (opencode.ai/desktop), Claude download (claude.com/download) + Claude
// Code setup (code.claude.com), ChatGPT app with Codex inside
// (chatgpt.com/download), Node.js, Docker Desktop (Windows/macOS) /
// Docker Engine (Linux), WSL install, Groq/OpenRouter/Google key pages,
// DeepSeek chat, Discord invite. Labels are localized; product names stay.
//
// Truthfulness rules:
// - A button is only labelled as an exact file when its href really is
//   that file (OpenCode update-API assets, and only once the OS and the
//   Mac chip / Linux distro are actually chosen). FreeLLMAPI desktop
//   files have versioned names, so there is no stable exact-file URL:
//   the button opens the releases page and names the file pattern to
//   pick there (once OS + chip/distro are chosen), otherwise it says
//   generically to pick the file for your system on that page.
// - Only the chosen AI surface is primary ("required"); the other
//   surface is labelled optional on the install step and omitted in the
//   sign-in / connect / RedteamAgents repeats. Before the surface
//   question is answered neither surface is primary.
// - Claude desktop on Linux is an Ubuntu/Debian beta. It is blocked
//   only once a non-Ubuntu/Debian distro (Fedora/Arch/other) is
//   actually chosen: then no Claude Desktop download button is offered
//   at all, not even as an optional extra, and the terminal Claude
//   Code route is the primary fallback. Before the OS question, or
//   with Linux chosen but the distro question still unanswered, Claude
//   is not treated as blocked: no "Linux beta" suffix, no terminal
//   primacy the user did not pick.
// - The Node.js LTS button lives on the prepare step (step 0) only.
//   Every only-AI route that needs Node (terminal/both, including the
//   Linux Claude terminal fallback) includes step 0, and desktop-only
//   routes that skip step 0 do not need Node to install or sign in,
//   so the install step never repeats the Node button.
// - Goal guards: only-AI on the desktop FreeLLMAPI route (or own
//   account) gets no Docker links — Windows terminal/both gets WSL
//   only on step 0; Docker stays primary when the route is docker
//   or the goal is full/redteam. The quick
//   OpenCode+FreeLLMAPI goal gets no Discord/DeepSeek/RedteamAgents/
//   tasks links, and account links follow the chosen AI/goal.
// - Quick desktop (OpenCode + FreeLLMAPI desktop app, desktop surface):
//   no terminal-version or Docker button leaks into the link labels.
//   The install step shows only the desktop app, and the connect step's
//   download-page button is labelled generically for the collapsed
//   advanced alternative only — never as a click-path need, and with
//   no prerequisite or command wording in the visible label.
// - Internal links (Project Zero tasks) carry `internal: true`; the
//   renderer must not add the external ↗ arrow (or target=_blank) for
//   them. The FreeLLMAPI dashboard button always keeps its
//   "only after installing and starting the app" warning label.

export type StepLink = { label: string; href: string; primary?: boolean; internal?: boolean };
type Ctx = {
  locale: Locale; os: 'windows' | 'macos' | 'linux';
  ai: 'opencode' | 'claude' | 'codex'; surface: 'desktop' | 'terminal' | 'both'; chip?: 'arm64' | 'x64'; distro?: 'debian' | 'fedora' | 'arch';
  free: boolean; freeRoute: 'desktop' | 'docker'; freeUrl: string;
  goal: string; quickDesktop: boolean;
  // Whether the matching selector question has actually been answered.
  // Undefined is treated as "not chosen yet": links stay generic and
  // nothing OS-/variant-/surface-specific is presented as required.
  osChosen?: boolean; chipChosen?: boolean; distroChosen?: boolean; surfaceChosen?: boolean;
};

type Key =
  | 'dashboardAfter' | 'download' | 'open' | 'getKey' | 'tasks' | 'discord' | 'deepseek'
  | 'store' | 'terminal' | 'desktopApp' | 'setup' | 'optional' | 'chatgptApp'
  | 'claudeBetaOnly' | 'releasesPick' | 'releasesGeneric' | 'ocGeneric' | 'exactFile'
  | 'dockerEngine' | 'wslGuide' | 'signInClaude' | 'signInChatgpt' | 'signInOpencode' | 'advancedNode'
  | 'signInClaudeDesktop' | 'signInChatgptDesktop' | 'signInOpencodeDesktop'
  | 'signInClaudeBoth' | 'signInChatgptBoth' | 'signInOpencodeBoth';

const L: Record<Locale, Record<Key, string>> = {
  en: { dashboardAfter: 'Open dashboard — only after installing and starting the app, on this computer', download: 'Download', open: 'Open', getKey: 'Get API key at', tasks: 'Open Project Zero tasks', discord: 'Join Discord', deepseek: 'Open DeepSeek', store: 'Get it in Microsoft Store', terminal: 'terminal version', desktopApp: 'desktop app', setup: 'official setup page', optional: 'optional', chatgptApp: 'ChatGPT app (Codex inside)', claudeBetaOnly: 'Linux beta, Ubuntu/Debian only', releasesPick: 'Open the releases page and pick {file}', releasesGeneric: 'Open the releases page and pick the file for your system', ocGeneric: 'Open the official OpenCode Desktop download page and pick your system', exactFile: 'Download the exact file: {file}', dockerEngine: 'Docker Engine install (official)', wslGuide: 'WSL install guide (Microsoft)', signInClaude: 'Sign in / create a Claude account', signInChatgpt: 'Sign in / create a ChatGPT account (for Codex)', signInOpencode: 'OpenCode providers — sign in inside OpenCode with /connect', advancedNode: 'Open the official download page (advanced alternative only — not needed for the click path)', signInClaudeDesktop: 'Sign in inside the Claude Desktop app (create the account on claude.ai only if you do not have one)', signInChatgptDesktop: 'Sign in inside the ChatGPT app (create the account on chatgpt.com only if you do not have one)', signInOpencodeDesktop: 'OpenCode Desktop: sign in via Settings > Providers inside the app', signInClaudeBoth: 'Sign in inside the Claude Desktop app, and in Claude Code in the terminal', signInChatgptBoth: 'Sign in inside the ChatGPT app, and with codex login in the terminal', signInOpencodeBoth: 'OpenCode: Settings > Providers in the desktop app, /connect in the terminal' },
  sk: { dashboardAfter: 'Otvoriť dashboard — až po inštalácii a spustení aplikácie, na tomto počítači', download: 'Stiahnuť', open: 'Otvoriť', getKey: 'Získať API kľúč:', tasks: 'Otvoriť Project Zero úlohy', discord: 'Pripojiť sa na Discord', deepseek: 'Otvoriť DeepSeek', store: 'Stiahnuť z Microsoft Store', terminal: 'terminálová verzia', desktopApp: 'desktop aplikácia', setup: 'oficiálna stránka nastavenia', optional: 'voliteľné', chatgptApp: 'ChatGPT aplikácia (Codex vnútri)', claudeBetaOnly: 'Linux beta, len Ubuntu/Debian', releasesPick: 'Otvor stránku vydaní a vyber {file}', releasesGeneric: 'Otvor stránku vydaní a vyber súbor pre tvoj systém', ocGeneric: 'Otvor oficiálnu stránku sťahovania OpenCode Desktop a vyber svoj systém', exactFile: 'Stiahnuť presný súbor: {file}', dockerEngine: 'Inštalácia Docker Engine (oficiálna)', wslGuide: 'Návod na inštaláciu WSL (Microsoft)', signInClaude: 'Prihlásiť sa / vytvoriť Claude účet', signInChatgpt: 'Prihlásiť sa / vytvoriť ChatGPT účet (pre Codex)', signInOpencode: 'Poskytovatelia OpenCode — prihlás sa vnútri OpenCode cez /connect', advancedNode: 'Otvor oficiálnu stránku sťahovania (len pre pokročilú alternatívu — pri klikacej ceste netreba)', signInClaudeDesktop: 'Prihlás sa vnútri aplikácie Claude Desktop (účet vytvor na claude.ai, len ak ho ešte nemáš)', signInChatgptDesktop: 'Prihlás sa vnútri aplikácie ChatGPT (účet vytvor na chatgpt.com, len ak ho ešte nemáš)', signInOpencodeDesktop: 'OpenCode Desktop: prihlás sa cez Settings > Providers vnútri aplikácie', signInClaudeBoth: 'Prihlás sa vnútri aplikácie Claude Desktop a v Claude Code v termináli', signInChatgptBoth: 'Prihlás sa vnútri aplikácie ChatGPT a cez codex login v termináli', signInOpencodeBoth: 'OpenCode: Settings > Providers v desktop aplikácii, /connect v termináli' },
  es: { dashboardAfter: 'Abrir panel — solo tras instalar e iniciar la app, en esta computadora', download: 'Descargar', open: 'Abrir', getKey: 'Obtener clave API en', tasks: 'Abrir tareas de Project Zero', discord: 'Unirse a Discord', deepseek: 'Abrir DeepSeek', store: 'Obtener en Microsoft Store', terminal: 'versión de terminal', desktopApp: 'app de escritorio', setup: 'página oficial de instalación', optional: 'opcional', chatgptApp: 'App de ChatGPT (Codex dentro)', claudeBetaOnly: 'Beta de Linux, solo Ubuntu/Debian', releasesPick: 'Abre la página de versiones y elige {file}', releasesGeneric: 'Abre la página de versiones y elige el archivo para tu sistema', ocGeneric: 'Abre la página oficial de descarga de OpenCode Desktop y elige tu sistema', exactFile: 'Descargar el archivo exacto: {file}', dockerEngine: 'Instalación de Docker Engine (oficial)', wslGuide: 'Guía de instalación de WSL (Microsoft)', signInClaude: 'Iniciar sesión / crear una cuenta de Claude', signInChatgpt: 'Iniciar sesión / crear una cuenta de ChatGPT (para Codex)', signInOpencode: 'Proveedores de OpenCode: inicia sesión dentro de OpenCode con /connect', advancedNode: 'Abrir la página oficial de descarga (solo para la alternativa avanzada; no hace falta en la ruta de clics)', signInClaudeDesktop: 'Inicia sesión dentro de la app Claude Desktop (crea la cuenta en claude.ai solo si aún no la tienes)', signInChatgptDesktop: 'Inicia sesión dentro de la app de ChatGPT (crea la cuenta en chatgpt.com solo si aún no la tienes)', signInOpencodeDesktop: 'OpenCode Desktop: inicia sesión en Settings > Providers dentro de la app', signInClaudeBoth: 'Inicia sesión dentro de la app Claude Desktop y en Claude Code en el terminal', signInChatgptBoth: 'Inicia sesión dentro de la app de ChatGPT y con codex login en el terminal', signInOpencodeBoth: 'OpenCode: Settings > Providers en la app de escritorio, /connect en el terminal' },
  de: { dashboardAfter: 'Dashboard öffnen — erst nach Installation und Start der App, auf diesem Computer', download: 'Herunterladen', open: 'Öffnen', getKey: 'API-Schlüssel holen bei', tasks: 'Project-Zero-Aufgaben öffnen', discord: 'Discord beitreten', deepseek: 'DeepSeek öffnen', store: 'Im Microsoft Store holen', terminal: 'Terminal-Version', desktopApp: 'Desktop-App', setup: 'offizielle Einrichtungsseite', optional: 'optional', chatgptApp: 'ChatGPT-App (Codex darin)', claudeBetaOnly: 'Linux-Beta, nur Ubuntu/Debian', releasesPick: 'Releases-Seite öffnen und {file} wählen', releasesGeneric: 'Releases-Seite öffnen und die Datei für dein System wählen', ocGeneric: 'Offizielle Download-Seite von OpenCode Desktop öffnen und dein System wählen', exactFile: 'Genau diese Datei herunterladen: {file}', dockerEngine: 'Docker Engine installieren (offiziell)', wslGuide: 'WSL-Installationsanleitung (Microsoft)', signInClaude: 'Anmelden / Claude-Konto erstellen', signInChatgpt: 'Anmelden / ChatGPT-Konto erstellen (für Codex)', signInOpencode: 'OpenCode-Anbieter — in OpenCode mit /connect anmelden', advancedNode: 'Offizielle Download-Seite öffnen (nur für die erweiterte Alternative — beim Klickweg nicht nötig)', signInClaudeDesktop: 'In der Claude-Desktop-App anmelden (Konto nur auf claude.ai erstellen, wenn du noch keines hast)', signInChatgptDesktop: 'In der ChatGPT-App anmelden (Konto nur auf chatgpt.com erstellen, wenn du noch keines hast)', signInOpencodeDesktop: 'OpenCode Desktop: in der App über Settings > Providers anmelden', signInClaudeBoth: 'In der Claude-Desktop-App und in Claude Code im Terminal anmelden', signInChatgptBoth: 'In der ChatGPT-App und mit codex login im Terminal anmelden', signInOpencodeBoth: 'OpenCode: Settings > Providers in der Desktop-App, /connect im Terminal' },
  fr: { dashboardAfter: 'Ouvrir le tableau — seulement après installation et démarrage de l’app, sur cet ordinateur', download: 'Télécharger', open: 'Ouvrir', getKey: 'Obtenir une clé API chez', tasks: 'Ouvrir les tâches Project Zero', discord: 'Rejoindre Discord', deepseek: 'Ouvrir DeepSeek', store: 'Obtenir sur Microsoft Store', terminal: 'version terminal', desktopApp: 'application bureau', setup: 'page officielle d’installation', optional: 'optionnel', chatgptApp: 'Application ChatGPT (Codex dedans)', claudeBetaOnly: 'Bêta Linux, Ubuntu/Debian uniquement', releasesPick: 'Ouvrez la page des versions et choisissez {file}', releasesGeneric: 'Ouvrez la page des versions et choisissez le fichier pour votre système', ocGeneric: 'Ouvrez la page officielle de téléchargement d’OpenCode Desktop et choisissez votre système', exactFile: 'Télécharger le fichier exact : {file}', dockerEngine: 'Installation de Docker Engine (officielle)', wslGuide: 'Guide d’installation WSL (Microsoft)', signInClaude: 'Se connecter / créer un compte Claude', signInChatgpt: 'Se connecter / créer un compte ChatGPT (pour Codex)', signInOpencode: 'Fournisseurs OpenCode — connectez-vous dans OpenCode avec /connect', advancedNode: 'Ouvrir la page officielle de téléchargement (alternative avancée uniquement — inutile pour le parcours par clics)', signInClaudeDesktop: 'Connectez-vous dans l’application Claude Desktop (créez le compte sur claude.ai seulement si vous n’en avez pas)', signInChatgptDesktop: 'Connectez-vous dans l’application ChatGPT (créez le compte sur chatgpt.com seulement si vous n’en avez pas)', signInOpencodeDesktop: 'OpenCode Desktop : connectez-vous via Settings > Providers dans l’application', signInClaudeBoth: 'Connectez-vous dans l’application Claude Desktop et dans Claude Code dans le terminal', signInChatgptBoth: 'Connectez-vous dans l’application ChatGPT et avec codex login dans le terminal', signInOpencodeBoth: 'OpenCode : Settings > Providers dans l’application bureau, /connect dans le terminal' },
  pt: { dashboardAfter: 'Abrir painel — só depois de instalar e iniciar a app, neste computador', download: 'Baixar', open: 'Abrir', getKey: 'Obter chave API em', tasks: 'Abrir tarefas Project Zero', discord: 'Entrar no Discord', deepseek: 'Abrir DeepSeek', store: 'Obter na Microsoft Store', terminal: 'versão terminal', desktopApp: 'app desktop', setup: 'página oficial de instalação', optional: 'opcional', chatgptApp: 'App ChatGPT (Codex dentro)', claudeBetaOnly: 'Beta Linux, só Ubuntu/Debian', releasesPick: 'Abra a página de versões e escolha {file}', releasesGeneric: 'Abra a página de versões e escolha o ficheiro para o seu sistema', ocGeneric: 'Abra a página oficial de transferência do OpenCode Desktop e escolha o seu sistema', exactFile: 'Baixar o ficheiro exato: {file}', dockerEngine: 'Instalação do Docker Engine (oficial)', wslGuide: 'Guia de instalação WSL (Microsoft)', signInClaude: 'Iniciar sessão / criar conta Claude', signInChatgpt: 'Iniciar sessão / criar conta ChatGPT (para o Codex)', signInOpencode: 'Fornecedores OpenCode — inicie sessão dentro do OpenCode com /connect', advancedNode: 'Abrir a página oficial de transferência (apenas para a alternativa avançada — não é preciso no caminho por cliques)', signInClaudeDesktop: 'Inicie sessão dentro da app Claude Desktop (crie a conta em claude.ai apenas se ainda não a tiver)', signInChatgptDesktop: 'Inicie sessão dentro da app ChatGPT (crie a conta em chatgpt.com apenas se ainda não a tiver)', signInOpencodeDesktop: 'OpenCode Desktop: inicie sessão em Settings > Providers dentro da app', signInClaudeBoth: 'Inicie sessão dentro da app Claude Desktop e no Claude Code no terminal', signInChatgptBoth: 'Inicie sessão dentro da app ChatGPT e com codex login no terminal', signInOpencodeBoth: 'OpenCode: Settings > Providers na app desktop, /connect no terminal' },
  ja: { dashboardAfter: 'ダッシュボードを開く — アプリをインストールして起動した後、このコンピューターで', download: 'ダウンロード', open: '開く', getKey: 'APIキーを取得:', tasks: 'Project Zero タスクを開く', discord: 'Discord に参加', deepseek: 'DeepSeek を開く', store: 'Microsoft Store で入手', terminal: 'ターミナル版', desktopApp: 'デスクトップアプリ', setup: '公式セットアップページ', optional: '任意', chatgptApp: 'ChatGPT アプリ（Codex 内蔵）', claudeBetaOnly: 'Linux ベータ、Ubuntu/Debian のみ', releasesPick: 'リリースページを開いて {file} を選ぶ', releasesGeneric: 'リリースページを開いて、あなたのシステム用のファイルを選ぶ', ocGeneric: 'OpenCode Desktop の公式ダウンロードページを開いて、あなたのシステムを選ぶ', exactFile: '正確なファイルをダウンロード: {file}', dockerEngine: 'Docker Engine インストール（公式）', wslGuide: 'WSL インストールガイド（Microsoft）', signInClaude: 'Claude アカウントにサインイン / 作成', signInChatgpt: 'ChatGPT アカウントにサインイン / 作成（Codex 用）', signInOpencode: 'OpenCode プロバイダー — OpenCode 内で /connect からサインイン', advancedNode: '公式ダウンロードページを開く（高度な代替手段の場合のみ。クリックだけの方法では不要です）', signInClaudeDesktop: 'Claude Desktop アプリ内でサインイン（アカウントがない場合のみ claude.ai で作成）', signInChatgptDesktop: 'ChatGPT アプリ内でサインイン（アカウントがない場合のみ chatgpt.com で作成）', signInOpencodeDesktop: 'OpenCode Desktop：アプリ内の Settings > Providers からサインイン', signInClaudeBoth: 'Claude Desktop アプリ内と、ターミナルの Claude Code でサインイン', signInChatgptBoth: 'ChatGPT アプリ内と、ターミナルの codex login でサインイン', signInOpencodeBoth: 'OpenCode：デスクトップアプリでは Settings > Providers、ターミナルでは /connect' },
};

const URLS = {
  opencodeDesktopPage: 'https://opencode.ai/desktop',
  opencodeDocs: 'https://opencode.ai/docs/',
  claudeDownload: 'https://claude.com/download',
  claudeCodeSetup: 'https://code.claude.com/docs/en/setup',
  claudeAccount: 'https://claude.ai',
  chatgptDownload: 'https://chatgpt.com/download',
  chatgptAccount: 'https://chatgpt.com',
  codex: 'https://openai.com/codex',
  node: 'https://nodejs.org/en/download',
  dockerDesktop: 'https://www.docker.com/products/docker-desktop/',
  dockerEngine: 'https://docs.docker.com/engine/install/',
  wsl: 'https://learn.microsoft.com/en-us/windows/wsl/install',
  freeStore: 'https://apps.microsoft.com/detail/9PBN6G8K2B7F',
  freeReleases: 'https://github.com/tashfeenahmed/freellmapi/releases/latest',
  freeGithub: 'https://github.com/tashfeenahmed/freellmapi',
  redteam: 'https://github.com/NeoTheCapt/RedteamAgent',
  deepseek: 'https://chat.deepseek.com',
  discord: 'https://discord.gg/VW7K2w3Dk',
};

export function stepLinks(step: number, c: Ctx): StepLink[] {
  const t = L[c.locale];
  const goal = c.goal;
  const osChosen = !!c.osChosen;
  const surfaceChosen = !!c.surfaceChosen;
  const variantChosen = osChosen && (c.os === 'windows'
    || (c.os === 'macos' && !!c.chipChosen)
    || (c.os === 'linux' && !!c.distroChosen));
  const quick = goal === 'opencode-free';
  const quickDesktop = c.quickDesktop || (quick && c.freeRoute === 'desktop');
  const onlyAi = goal === 'ai';
  const tasksLink = (primary?: boolean): StepLink => ({ label: t.tasks, href: `/${c.locale}/tasks`, primary, internal: true });
  const dashboardLink = (primary?: boolean): StepLink => ({ label: t.dashboardAfter, href: c.freeUrl, primary });
  const nodeLink = (primary: boolean, optional = false): StepLink => ({
    label: `${t.download} Node.js LTS${optional ? ` (${t.optional})` : ''}`, href: URLS.node, primary,
  });

  // --- AI surface links -------------------------------------------------
  // OpenCode desktop exact asset only once OS + chip/distro are chosen;
  // before that, the generic official download page.
  const ocFile = c.os === 'windows' ? 'opencode-desktop-win-x64.exe'
    : c.os === 'macos' ? `opencode-desktop-mac-${c.chip === 'x64' ? 'x64' : 'arm64'}.dmg`
    : c.distro === 'fedora' ? 'opencode-desktop-linux-x86_64.rpm'
    : c.distro === 'arch' ? 'opencode-desktop-linux-x86_64.AppImage'
    : 'opencode-desktop-linux-amd64.deb';
  const ocExact = `https://opencode.ai/update/api/latest/desktop/opencode/${ocFile}`;
  // Claude desktop is only a real primary route where it exists:
  // Windows/macOS, or Linux once Ubuntu/Debian is actually chosen.
  // Blocked is only known once Linux AND a non-Ubuntu/Debian distro
  // are actually chosen. An unanswered OS or distro question is not a
  // block: it must not force the terminal route primary, claim a
  // Linux beta, or hide the desktop download.
  const claudeBlocked = c.ai === 'claude' && osChosen && c.os === 'linux'
    && !!c.distroChosen && c.distro !== 'debian';

  const desktopLink = (primary: boolean, optional: boolean): StepLink => {
    const suffix = optional ? ` (${t.optional})` : '';
    if (c.ai === 'opencode') {
      return variantChosen
        ? { label: `${t.exactFile.replace('{file}', ocFile)} — OpenCode ${t.desktopApp}${suffix}`, href: ocExact, primary }
        : { label: `${t.ocGeneric}${suffix}`, href: URLS.opencodeDesktopPage, primary };
    }
    if (c.ai === 'claude') {
      const beta = osChosen && c.os === 'linux' && c.distroChosen ? ` (${t.claudeBetaOnly})` : '';
      return { label: `${t.download} Claude — ${t.desktopApp}${beta}${suffix}`, href: URLS.claudeDownload, primary };
    }
    // Codex desktop is the ChatGPT app with Codex inside, in every locale.
    return { label: `${t.download} ${t.chatgptApp} — ${t.desktopApp}${suffix}`, href: URLS.chatgptDownload, primary };
  };
  const terminalLink = (primary: boolean, optional: boolean): StepLink => {
    const suffix = optional ? ` (${t.optional})` : '';
    const name = c.ai === 'claude' ? 'Claude Code' : c.ai === 'codex' ? 'Codex' : 'OpenCode';
    const href = c.ai === 'claude' ? URLS.claudeCodeSetup : c.ai === 'codex' ? URLS.codex : URLS.opencodeDocs;
    return { label: `${name} — ${t.terminal} (${t.setup})${suffix}`, href, primary };
  };
  // Install step: chosen surface primary, the other optional. Repeats
  // (sign-in/connect/RedteamAgents): only the chosen surface, the other
  // omitted. Unanswered surface question: both shown, neither primary.
  // Claude blocked on chosen Linux without Ubuntu/Debian: the desktop
  // download is not offered at all (not even optional, on any step);
  // terminal is the only route, primary once the surface is answered.
  const aiLinks = (repeat: boolean): StepLink[] => {
    if (c.ai === 'codex' && osChosen && c.os === 'linux') return [terminalLink(surfaceChosen, false)];
    if (claudeBlocked) return [terminalLink(surfaceChosen, false)];
    if (!surfaceChosen) {
      return [desktopLink(false, false), terminalLink(false, false)];
    }
    if (c.surface === 'both') {
      return [desktopLink(true, false), terminalLink(true, false)];
    }
    if (c.surface === 'desktop') {
      // Quick desktop path: no terminal-version button at all, not even
      // as an optional extra on the install step.
      if (repeat || quick || c.quickDesktop) return [desktopLink(true, false)];
      return [desktopLink(true, false), terminalLink(false, true)];
    }
    return repeat ? [terminalLink(true, false)] : [terminalLink(true, false), desktopLink(false, true)];
  };

  const providerLinks = (): StepLink[] => [
    { label: `${t.getKey} Groq`, href: 'https://console.groq.com/keys', primary: true },
    { label: `${t.getKey} OpenRouter`, href: 'https://openrouter.ai/keys', primary: true },
    { label: `${t.getKey} Google AI Studio`, href: 'https://aistudio.google.com/apikey', primary: true },
    dashboardLink(),
  ];

  switch (step) {
    case 0: { // prepare
      if (goal === 'deepseek') return [];
      // Node is required only once a terminal-using surface is chosen:
      // primary for terminal/both, optional for desktop-only, plain
      // (neither) before the surface question is answered.
      const nodePrimary = surfaceChosen && c.surface !== 'desktop';
      const nodeOptional = surfaceChosen && c.surface === 'desktop';
      // Only-AI and quick desktop need no WSL and no Docker at all.
      if (quickDesktop || (onlyAi && c.os !== 'windows' && (!c.free || c.freeRoute === 'desktop')) || (onlyAi && c.surface === 'desktop' && (!c.free || c.freeRoute === 'desktop'))) return [nodeLink(nodePrimary, nodeOptional)];
      const dockerDesktop = (primary: boolean): StepLink => ({ label: `${t.download} Docker Desktop`, href: URLS.dockerDesktop, primary });
      const dockerEngine = (primary: boolean): StepLink => ({ label: `${t.open} ${t.dockerEngine}`, href: URLS.dockerEngine, primary });
      if (!osChosen) {
        // Nothing OS-specific is required before the OS answer.
        return [nodeLink(false),
          { label: `${t.open} ${t.wslGuide} (Windows)`, href: URLS.wsl },
          { label: `${t.download} Docker Desktop (Windows/macOS)`, href: URLS.dockerDesktop },
          { label: `${t.open} ${t.dockerEngine} (Linux)`, href: URLS.dockerEngine }];
      }
      if (c.os === 'windows') {
        // Only-AI terminal/both on the desktop FreeLLMAPI route (or own
        // account): the terminal AI runs in WSL Ubuntu and FreeLLMAPI
        // is the native desktop app, so WSL is the only step-0 link —
        // no Docker Desktop. Docker stays primary below when the
        // route is docker or the goal is full/redteam.
        if (onlyAi && c.surface !== 'desktop' && (!c.free || c.freeRoute === 'desktop')) {
          return [{ label: `${t.open} ${t.wslGuide}`, href: URLS.wsl, primary: true }];
        }
        // Full/redteam Windows path runs inside WSL Ubuntu: WSL and
        // Docker Desktop are primary; a Windows Node.js installer is
        // not (Node belongs inside Ubuntu), so no Node button here.
        // The quick Docker route only needs Docker Desktop primary.
        return quick
          ? [dockerDesktop(true), { label: `${t.open} ${t.wslGuide}`, href: URLS.wsl }, nodeLink(false, true)]
          : [{ label: `${t.open} ${t.wslGuide}`, href: URLS.wsl, primary: true }, dockerDesktop(true)];
      }
      if (c.os === 'linux') {
        // Linux route is Docker Engine, never Docker Desktop.
        return [dockerEngine(true), nodeLink(false)];
      }
      return [dockerDesktop(true), nodeLink(true)]; // macOS
    }
    case 1: { // install AI
      if (goal === 'deepseek') return [];
      // No Node.js button here: it already sits on the prepare step
      // (step 0), which every terminal/both route (including the Linux
      // Claude terminal fallback) includes. Desktop-only routes skip
      // step 0 and need no Node to install or sign in, so repeating
      // the button here only duplicated it on prep + install.
      return aiLinks(false);
    }
    case 2: case 3: // RedteamAgents install/run: full/redteam goals only
      if (goal !== 'full' && goal !== 'redteam') return [];
      return [{ label: `${t.open} RedteamAgents (GitHub)`, href: URLS.redteam, primary: true }, ...aiLinks(true)];
    case 4: { // install FreeLLMAPI
      if (goal === 'deepseek' || !c.free) return [];
      if (c.freeRoute === 'docker') {
        const github: StepLink = { label: `${t.open} FreeLLMAPI (GitHub)`, href: URLS.freeGithub };
        if (!osChosen) {
          return [{ label: `${t.download} Docker Desktop (Windows/macOS)`, href: URLS.dockerDesktop },
            { label: `${t.open} ${t.dockerEngine} (Linux)`, href: URLS.dockerEngine },
            dashboardLink(), github];
        }
        // Linux Docker route = Docker Engine, not Docker Desktop.
        return c.os === 'linux'
          ? [{ label: `${t.open} ${t.dockerEngine}`, href: URLS.dockerEngine, primary: true }, dashboardLink(), github]
          : [{ label: `${t.download} Docker Desktop`, href: URLS.dockerDesktop, primary: true }, dashboardLink(), github];
      }
      // Desktop route: no stable exact-file URL exists (versioned file
      // names), so the button truthfully opens the releases page and
      // names the file pattern to pick once OS + chip/distro are known.
      const freeFile = c.os === 'windows' ? 'FreeLLMAPI-Setup-<version>.exe'
        : c.os === 'macos' ? `FreeLLMAPI-<version>-macos-${c.chip === 'x64' ? 'x64' : 'arm64'}.dmg`
        : c.distro === 'fedora' ? 'freellmapi-desktop-<version>.x86_64.rpm'
        : c.distro === 'arch' ? 'FreeLLMAPI-<version>.AppImage'
        : 'freellmapi-desktop_<version>_amd64.deb';
      const releases: StepLink = {
        label: `FreeLLMAPI — ${variantChosen ? t.releasesPick.replace('{file}', freeFile) : t.releasesGeneric}`,
        href: URLS.freeReleases,
        primary: !(osChosen && c.os === 'windows'),
      };
      return osChosen && c.os === 'windows'
        ? [{ label: `FreeLLMAPI — ${t.store}`, href: URLS.freeStore, primary: true }, releases, dashboardLink()]
        : [releases, dashboardLink()];
    }
    case 5: // providers: straight to each provider's key page, all primary
      if (goal === 'deepseek' || !c.free) return [];
      return providerLinks();
    case 6: { // connect: dashboard (with warning) + chosen surface only
      if (goal === 'deepseek' || !c.free) return [];
      // Quick desktop connect is click-only; the collapsed advanced
      // alternative needs the download behind this button. Label it
      // generically as advanced-only so the click path never reads as
      // needing a prerequisite or a command.
      const advancedNpxNode: StepLink[] = (quick || c.quickDesktop)
        && c.ai === 'opencode' && c.freeRoute === 'desktop'
        && surfaceChosen && c.surface === 'desktop'
        ? [{ label: t.advancedNode, href: URLS.node }]
        : [];
      return [dashboardLink(true), ...aiLinks(true), ...advancedNpxNode];
    }
    case 7: // daily workflow: full goal only
      if (goal !== 'full') return [];
      return [
        tasksLink(true),
        { label: t.deepseek, href: URLS.deepseek },
        { label: t.discord, href: URLS.discord },
        ...(c.free ? [dashboardLink()] : []),
      ];
    case 8: // accounts (DeepSeek + Discord): full goal only
      if (goal !== 'full') return [];
      return [
        { label: t.deepseek, href: URLS.deepseek, primary: true },
        { label: t.discord, href: URLS.discord, primary: true },
        tasksLink(),
      ];
    case 9: { // sign in: account link for the chosen AI and goal
      if (goal === 'deepseek') return [{ label: t.deepseek, href: URLS.deepseek, primary: true }];
      // FreeLLMAPI route needs no AI account/subscription: provider
      // keys + dashboard instead (also covers the quick goal).
      if (c.free || quick) return providerLinks();
      // Desktop sign-in happens inside the app, not on the web and
      // not with a terminal command: OpenCode Desktop uses
      // Settings > Providers (never /connect), Claude/Codex sign in
      // inside their app. The web account page is only for creating
      // an account the user does not have yet. Both names both places.
      const accountLabel = c.ai === 'claude'
        ? (c.surface === 'desktop' ? t.signInClaudeDesktop : c.surface === 'both' ? t.signInClaudeBoth : t.signInClaude)
        : c.ai === 'codex'
        ? (c.surface === 'desktop' ? t.signInChatgptDesktop : c.surface === 'both' ? t.signInChatgptBoth : t.signInChatgpt)
        : (c.surface === 'desktop' ? t.signInOpencodeDesktop : c.surface === 'both' ? t.signInOpencodeBoth : t.signInOpencode);
      const account: StepLink = {
        label: accountLabel,
        href: c.ai === 'claude' ? URLS.claudeAccount : c.ai === 'codex' ? URLS.chatgptAccount : URLS.opencodeDocs,
        primary: true,
      };
      // Chosen surface only as a secondary repeat; no DeepSeek/Discord/
      // tasks here for only-AI or redteam goals.
      const surfaceRepeat = aiLinks(true)
        .filter((l) => l.href !== account.href)
        .map((l) => ({ ...l, primary: false }));
      return [account, ...surfaceRepeat];
    }
    case 10: // DeepSeek loop
      if (goal === 'deepseek') return [{ label: t.deepseek, href: URLS.deepseek, primary: true }];
      if (goal !== 'full') return [];
      return [
        { label: t.deepseek, href: URLS.deepseek, primary: true },
        tasksLink(),
        { label: t.discord, href: URLS.discord },
      ];
    default: return [];
  }
}
