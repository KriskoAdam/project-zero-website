export const WORKFLOW_OSES = ['windows', 'macos', 'linux'];
export const WORKFLOW_AIS = ['opencode', 'claude', 'codex'];
export const WORKFLOW_SOURCES = ['own', 'freellmapi'];
export const WORKFLOW_FREE_METHODS = ['desktop', 'docker'];
export const WORKFLOW_RED_ROUTES = ['native', 'docker', 'none'];

const variants = {
  windows: ['wsl'],
  macos: ['arm64', 'x64'],
  linux: ['ubuntu', 'fedora', 'arch'],
};

export function normalizeScenario(input = {}) {
  const os = WORKFLOW_OSES.includes(input.os) ? input.os : 'windows';
  const variant = variants[os].includes(input.variant) ? input.variant : variants[os][0];
  const ai = WORKFLOW_AIS.includes(input.ai) ? input.ai : 'opencode';
  const source = WORKFLOW_SOURCES.includes(input.source) ? input.source : 'freellmapi';
  const freeMethod = WORKFLOW_FREE_METHODS.includes(input.freeMethod) ? input.freeMethod : (os === 'windows' ? 'docker' : 'desktop');
  const redRoute = WORKFLOW_RED_ROUTES.includes(input.redRoute) ? input.redRoute : 'native';
  return { os, variant, ai, source, freeMethod, redRoute };
}

export function scenarioFromSearch(search) {
  const p = new URLSearchParams(search || '');
  return normalizeScenario({
    os: p.get('os'), variant: p.get('variant'), ai: p.get('ai'),
    source: p.get('source'), freeMethod: p.get('free'), redRoute: p.get('red'),
  });
}

export function scenarioSearch(s) {
  const n = normalizeScenario(s);
  const p = new URLSearchParams({ os: n.os, variant: n.variant, ai: n.ai, source: n.source, free: n.freeMethod, red: n.redRoute });
  return `?${p.toString()}`;
}

const aiNames = { opencode: 'OpenCode', claude: 'Claude Code', codex: 'Codex' };

function prepCode(s, needsDocker, needsNode, needsNativeTools) {
  const lines = [];
  if (s.os === 'windows') {
    lines.push('# PowerShell (Run as administrator) — only for WSL setup:', 'wsl --install -d Ubuntu', 'wsl --update', 'wsl -l -v', 'wsl -d Ubuntu', '', '# Then open Ubuntu from Start. Every command below goes in Ubuntu, not PowerShell.', 'sudo apt update', 'sudo apt install -y curl git ca-certificates unzip' + (needsNativeTools ? ' jq sqlite3' : ''));
  } else if (s.os === 'macos') {
    lines.push('xcode-select -p || xcode-select --install', 'curl --version', 'git --version');
    if (needsNativeTools) lines.push('jq --version || { command -v brew >/dev/null || /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"; brew install jq; }', 'sqlite3 --version');
  } else if (s.variant === 'ubuntu') {
    lines.push('sudo apt update', 'sudo apt install -y curl git ca-certificates unzip' + (needsNativeTools ? ' jq sqlite3' : ''));
    if (needsDocker) lines.push('sudo apt install -y docker.io docker-compose-v2', 'sudo systemctl enable --now docker', 'sudo usermod -aG docker "$USER"', 'newgrp docker');
  } else if (s.variant === 'fedora') {
    lines.push('sudo dnf install -y curl git ca-certificates unzip' + (needsNativeTools ? ' jq sqlite' : ''));
    if (needsDocker) lines.push('sudo dnf install -y docker docker-compose-plugin', 'sudo systemctl enable --now docker', 'sudo usermod -aG docker "$USER"', 'newgrp docker');
  } else {
    lines.push('sudo pacman -Syu --needed curl git ca-certificates unzip' + (needsNativeTools ? ' jq sqlite' : ''));
    if (needsDocker) lines.push('sudo pacman -S --needed docker docker-compose', 'sudo systemctl enable --now docker', 'sudo usermod -aG docker "$USER"', 'newgrp docker');
  }
  if (needsDocker && s.os !== 'linux') lines.push('docker version', 'docker compose version', 'docker run hello-world');
  if (needsDocker && s.os === 'linux') lines.push('docker version', 'docker compose version', 'docker run hello-world');
  if (needsNode) lines.push('', '# Node.js LTS (needed for npx / OpenCode). Skip if node --version already prints a current LTS:', 'node --version', 'npm --version', 'curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash', 'export NVM_DIR="$HOME/.nvm"', '[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"', 'nvm install --lts', 'nvm alias default "lts/*"', 'node --version', 'npm --version', 'npx --version');
  return lines.join('\n');
}

function aiInstallCode(s) {
  if (s.ai === 'opencode') return 'npm install -g opencode-ai\nopencode --version';
  if (s.ai === 'claude') return 'curl -fsSL https://claude.ai/install.sh | bash\nclaude --version';
  return 'curl -fsSL https://chatgpt.com/codex/install.sh | sh\ncodex --version';
}

function ownCode(s) {
  if (s.ai === 'opencode') return 'opencode\n# Inside OpenCode: /connect  (choose your provider and sign in)\n# Then choose your model in the model picker.';
  if (s.ai === 'claude') return 'claude\n# Sign in with your Claude subscription or Anthropic Console account when asked.';
  return 'codex login\ncodex';
}

function freeDownload(s) {
  const links = [
    ['FreeLLMAPI latest release', 'https://github.com/tashfeenahmed/freellmapi/releases/latest'],
    ['All FreeLLMAPI releases', 'https://github.com/tashfeenahmed/freellmapi/releases'],
  ];
  let code = '';
  if (s.freeMethod === 'docker') {
    code = 'curl -fsSL https://freellmapi.co/install.sh | bash\n# Then open http://localhost:3001';
    links.push(['Docker download', 'https://docs.docker.com/get-docker/']);
  } else if (s.os === 'windows') {
    code = '# Easiest: install FreeLLMAPI from Microsoft Store.\n# Or download FreeLLMAPI-Setup-<version>.exe / FreeLLMAPI-<version>-win.zip from Latest release.\n# Start it, then tray icon (bottom-right) -> Open Dashboard\n# Dashboard: http://127.0.0.1:31415';
    links.unshift(['FreeLLMAPI on Microsoft Store', 'https://apps.microsoft.com/detail/9PBN6G8K2B7F']);
  } else if (s.os === 'macos') {
    code = `# Download the macOS .dmg for ${s.variant === 'arm64' ? 'arm64 (Apple Silicon)' : 'x64 (Intel)'} from Latest release.\n# Open the .dmg, drag FreeLLMAPI to Applications, start it.\n# Menu-bar icon -> Open Dashboard\n# Dashboard: http://127.0.0.1:31415`;
  } else if (s.variant === 'ubuntu') {
    code = '# Download the .deb file from Latest release, then in the download folder:\nsudo apt install ./freellmapi-desktop_*_amd64.deb\n# Or use the AppImage:\nchmod +x FreeLLMAPI-*.AppImage\n./FreeLLMAPI-*.AppImage\n# Dashboard: http://127.0.0.1:31415';
  } else if (s.variant === 'fedora') {
    code = '# Download the .rpm file from Latest release, then in the download folder:\nsudo dnf install ./freellmapi-desktop-*.x86_64.rpm\n# Or use the AppImage:\nchmod +x FreeLLMAPI-*.AppImage\n./FreeLLMAPI-*.AppImage\n# Dashboard: http://127.0.0.1:31415';
  } else {
    code = '# Download the .AppImage file from Latest release, then in the download folder:\nchmod +x FreeLLMAPI-*.AppImage\n./FreeLLMAPI-*.AppImage\n# Dashboard: http://127.0.0.1:31415';
  }
  const advanced = s.freeMethod === 'docker'
    ? '# Manual Docker Compose alternative:\ngit clone https://github.com/tashfeenahmed/freellmapi.git\ncd freellmapi\nENCRYPTION_KEY="$(openssl rand -hex 32)"\nprintf "ENCRYPTION_KEY=%s\\nPORT=3001\\n" "$ENCRYPTION_KEY" > .env\ndocker compose up -d\ndocker compose logs -f freellmapi'
    : '# Advanced source route (Node.js 20+):\ngit clone https://github.com/tashfeenahmed/freellmapi.git\ncd freellmapi\nnpm install\nENCRYPTION_KEY="$(node -e \'console.log(require("crypto").randomBytes(32).toString("hex"))\')"\nprintf "ENCRYPTION_KEY=%s\\nPORT=3001\\n" "$ENCRYPTION_KEY" > .env\nnpm run build\nnode server/dist/index.js';
  return { code, advanced, links };
}

function connectCode(s, base) {
  const key = 'YOUR_UNIFIED_KEY';
  if (s.ai === 'opencode') return `npx freellmapi setup-opencode --url ${base} --api-key ${key} --dry-run\nnpx freellmapi setup-opencode --url ${base} --api-key ${key}\nnpx freellmapi doctor`;
  if (s.ai === 'claude') return `npx freellmapi setup-claude --url ${base} --api-key ${key} --dry-run\nnpx freellmapi setup-claude --url ${base} --api-key ${key}\nnpx freellmapi doctor\n\n# Temporary alternative (one session, writes no permanent Claude config):\nnpx freellmapi launch --url ${base} --api-key ${key}`;
  return `npx freellmapi setup-codex --url ${base} --api-key ${key} --dry-run\nnpx freellmapi setup-codex --url ${base} --api-key ${key}\nnpx freellmapi doctor`;
}

function manualCode(s, base) {
  if (s.ai === 'claude') return `export ANTHROPIC_BASE_URL=${base}\nexport ANTHROPIC_AUTH_TOKEN=YOUR_UNIFIED_KEY\nunset ANTHROPIC_API_KEY\nclaude`;
  if (s.ai === 'codex') return `# ~/.codex/config.toml (generator above is preferred)\nmodel_provider = "freellmapi"\nmodel = "auto"\n\n[model_providers.freellmapi]\nname = "FreeLLMAPI"\nbase_url = "${base}/v1"\nenv_key = "FREELLMAPI_API_KEY"\nwire_api = "responses"\n\n# In the same terminal:\nexport FREELLMAPI_API_KEY=YOUR_UNIFIED_KEY\ncodex`;
  return `# OpenCode manual provider values (generator above is preferred)\n# Provider: freellmapi\n# Base URL: ${base}/v1\n# API key: YOUR_UNIFIED_KEY\n# Model: freellmapi/auto`;
}

function undoCode(s) {
  const aiUpdate = s.ai === 'opencode' ? 'npm install -g opencode-ai@latest' : s.ai === 'claude' ? 'curl -fsSL https://claude.ai/install.sh | bash' : 'curl -fsSL https://chatgpt.com/codex/install.sh | sh';
  if (s.source !== 'freellmapi') return `# Update ${aiNames[s.ai]}:\n${aiUpdate}`;
  const undo = s.ai === 'codex'
    ? 'npx freellmapi setup-codex --undo\ncodex login'
    : s.ai === 'claude'
      ? '# Close Claude Code. Restore the timestamped backup made by setup-claude\n# for ~/.claude/settings.json, or remove its ANTHROPIC_BASE_URL /\n# ANTHROPIC_AUTH_TOKEN entries. Then open a new terminal:\nunset ANTHROPIC_BASE_URL ANTHROPIC_AUTH_TOKEN\nclaude'
      : '# In OpenCode choose your own provider/model again with /connect.\n# If needed, remove only the freellmapi provider from\n# ~/.config/opencode/opencode.json (setup made a timestamped backup).';
  const freeUpdate = s.freeMethod === 'docker'
    ? 'cd ~/freellmapi\ndocker compose pull\ndocker compose up -d\n# Stop without deleting data: docker compose down'
    : '# Update FreeLLMAPI from Microsoft Store / the app update check /\n# by installing the newest release over the old desktop app.';
  return `${undo}\n\n# Update ${aiNames[s.ai]}:\n${aiUpdate}\n\n# Update FreeLLMAPI:\n${freeUpdate}`;
}

export function buildScenario(input = {}) {
  const s = normalizeScenario(input);
  const port = s.freeMethod === 'desktop' ? 31415 : 3001;
  const base = `http://127.0.0.1:${port}`;
  const needsDocker = s.redRoute !== 'none' || (s.source === 'freellmapi' && s.freeMethod === 'docker');
  const needsNode = s.ai === 'opencode' || s.source === 'freellmapi';
  const needsNativeTools = s.redRoute === 'native';
  const terminal = s.os === 'windows' ? 'Ubuntu (WSL2)' : s.os === 'macos' ? 'Terminal' : 'Terminal';
  const steps = [];
  const add = (id, code = '', links = [], advanced = '') => steps.push({ id, code, links, advanced });

  add('prepare', prepCode(s, needsDocker, needsNode, needsNativeTools), needsDocker ? [['Docker download', 'https://docs.docker.com/get-docker/']] : []);
  add('installAi', aiInstallCode(s));
  if (s.source === 'own') {
    add('ownAccount', ownCode(s));
  } else {
    const dl = freeDownload(s);
    add('freeDownload', dl.code, dl.links, dl.advanced);
    add('freeFirstSetup', `# Dashboard: ${base}\n# Keys -> Add key -> Groq / OpenRouter / Google\n# Playground -> model auto -> Say hi in one sentence.`, [
      ['Groq API keys', 'https://console.groq.com/keys'],
      ['OpenRouter API keys', 'https://openrouter.ai/keys'],
      ['Google AI Studio API keys', 'https://aistudio.google.com/apikey'],
      ['FreeLLMAPI model catalog', 'https://freellmapi.co/models'],
    ]);
    add('freeConnect', connectCode(s, base), [], manualCode(s, base) + (s.os === 'windows' && s.freeMethod === 'desktop' ? '\n\n# WSL test: curl ' + base + '/v1/models\n# If connection refused: use FreeLLMAPI Docker route (port 3001) or replace 127.0.0.1 with the Windows host IP from: grep nameserver /etc/resolv.conf' : ''));
    add('freeVerify', `curl ${base}/v1/models -H "Authorization: Bearer YOUR_UNIFIED_KEY"\n\n# Then start ${aiNames[s.ai]} in a test folder and ask:\n# Reply with exactly: FreeLLMAPI works\n# Check FreeLLMAPI Logs / Analytics for the request and provider.`);
  }
  if (s.redRoute === 'native') {
    add('redInstall', `bash <(curl -fsSL https://raw.githubusercontent.com/NeoTheCapt/RedteamAgent/v0.1.1/install.sh) ${s.ai}`, [['RedteamAgent on GitHub', 'https://github.com/NeoTheCapt/RedteamAgent']]);
    const usage = s.ai === 'codex'
      ? 'cd ~/redteam-agent\ncodex\n# Codex uses natural language, for example:\n# Show status. Resume the interrupted engagement. Generate the report.'
      : `cd ~/redteam-agent\n${s.ai}\n# Inside ${aiNames[s.ai]}: /status  /resume  /queue  /report  /stop  /config`;
    add('redRun', usage);
  } else if (s.redRoute === 'docker') {
    add('redInstall', 'bash <(curl -fsSL https://raw.githubusercontent.com/NeoTheCapt/RedteamAgent/v0.1.1/install.sh) docker', [['RedteamAgent on GitHub', 'https://github.com/NeoTheCapt/RedteamAgent']]);
    add('redRun', 'cd ~/redteam-docker\n./run.sh\n# Inside the bundled OpenCode: /status  /resume  /queue  /report  /stop  /config\n# Variants: ./run.sh --rebuild   or   ./run.sh --ephemeral-opencode');
  } else {
    add('noRed', `mkdir -p ~/switch\ncd ~/switch\n${s.ai}`);
  }
  add('projectZero', s.os === 'windows'
    ? '# Download switch.zip from Discord #switch_zip.\n# In Ubuntu, after copying it to your Ubuntu home folder:\nmkdir -p ~/switch\nunzip -o ~/switch.zip -d ~/switch\nls ~/switch'
    : '# Download switch.zip from Discord #switch_zip to your home folder:\nmkdir -p ~/switch\nunzip -o ~/switch.zip -d ~/switch\nls ~/switch', [['Project Zero tasks', 'TASKS']]);
  add('daily', [
    needsDocker ? 'docker info' : '',
    s.source === 'freellmapi' ? `# Start FreeLLMAPI first and keep it running. Dashboard: ${base}` : '',
    s.redRoute === 'native' ? `cd ~/redteam-agent\n${s.ai}` : s.redRoute === 'docker' ? 'cd ~/redteam-docker\n./run.sh' : `cd ~/switch\n${s.ai}`,
  ].filter(Boolean).join('\n'));
  add('troubleshoot', [
    `${s.ai} --version`,
    needsDocker ? 'docker version\ndocker compose version\ndocker info' : '',
    s.source === 'freellmapi' ? `curl ${base}/v1/models -H "Authorization: Bearer YOUR_UNIFIED_KEY"\nnpx freellmapi doctor` : '',
    s.redRoute === 'native' ? 'cd ~/redteam-agent\nls -la' : s.redRoute === 'docker' ? 'cd ~/redteam-docker\nls -la' : '',
  ].filter(Boolean).join('\n\n'));
  add('undoUpdate', undoCode(s));

  return {
    ...s, port, base, terminal, aiName: aiNames[s.ai], needsDocker, needsNode, steps,
    summary: [
      s.os === 'windows' ? 'Windows → WSL2 Ubuntu' : s.os === 'macos' ? `macOS ${s.variant === 'arm64' ? 'Apple Silicon' : 'Intel'}` : `Linux ${s.variant}`,
      aiNames[s.ai],
      s.source === 'freellmapi' ? `FreeLLMAPI ${s.freeMethod} :${port}` : 'own account',
      s.redRoute === 'none' ? 'no RedteamAgents' : `RedteamAgents ${s.redRoute}`,
    ],
  };
}
