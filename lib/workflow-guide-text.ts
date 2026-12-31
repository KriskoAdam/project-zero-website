import type { Locale } from '@/lib/content';
import { skText } from './workflow-guide-text-sk';
import { esText, deText } from './workflow-guide-text-es-de';
import { frText } from './workflow-guide-text-fr';
import { ptText } from './workflow-guide-text-pt';
import { jaText } from './workflow-guide-text-ja';

export interface GuideText {
  guide: string; guideLead: string; os: string; variantMac: string; variantLinux: string;
  ai: string; source: string; own: string; ownSub: string; free: string; freeSub: string;
  freeMethod: string; desktop: string; docker: string; red: string; redNative: string; redDocker: string; redNone: string;
  selected: string; copy: string; copied: string; pasteInto: string; shouldSee: string; advanced: string; openLink: string;
  noScript: string; toolsDesc: string[];
  heads: Record<string, string>;
  bodies: Record<string, string>;
  expected: Record<string, string>;
}

export const guideText: Record<Locale, GuideText> = {
  en: {
    guide: 'Complete beginner setup guide — every scenario',
    guideLead: 'Choose your computer, AI, model source and RedteamAgents route. The guide below changes completely for that exact combination: download, install, sign-in or FreeLLMAPI keys, connection, verification, daily use, fixes and undo. Follow it from top to bottom. FreeLLMAPI works with OpenCode, Claude Code and Codex — it is not a fourth AI.',
    os: '1. What computer do you have?', variantMac: 'Which Mac chip?', variantLinux: 'Which Linux?',
    ai: '2. Which AI will you use?', source: '3. Where do the models come from?',
    own: 'My own account', ownSub: 'Claude / ChatGPT / provider sign-in, no FreeLLMAPI',
    free: 'FreeLLMAPI', freeSub: 'Free provider models through one local address and one key',
    freeMethod: '4. How will you install FreeLLMAPI?', desktop: 'Desktop app', docker: 'Docker',
    red: '5. RedteamAgents route', redNative: 'Native in my AI', redDocker: 'Docker all-in-one', redNone: 'Without RedteamAgents',
    selected: 'Your exact guide', copy: 'Copy command', copied: 'Command copied', pasteInto: 'Paste into', shouldSee: 'You should see', advanced: 'Advanced / alternative route', openLink: 'Open',
    noScript: 'JavaScript is off, so the default Windows + OpenCode + FreeLLMAPI guide is shown. Turn JavaScript on to choose another scenario.',
    toolsDesc: ['Checks your AI output and gives the next prompt','Runs the step when another AI stops','Coding AI that works on your files','Coding AI by Anthropic','Coding AI by OpenAI','Free models in one local router','Claim tasks and copy prompts','Team chat and switch.zip'],
    heads: {
      prepare: 'Prepare your computer', installAi: 'Download and install your AI', ownAccount: 'Sign in with your own account',
      freeDownload: 'Download and install FreeLLMAPI', freeFirstSetup: 'Set up FreeLLMAPI and add free providers',
      freeConnect: 'Connect your AI to FreeLLMAPI', freeVerify: 'Prove FreeLLMAPI really works',
      redInstall: 'Install RedteamAgents', redRun: 'Run RedteamAgents', noRed: 'Work without RedteamAgents',
      projectZero: 'Use it for a Project Zero task', daily: 'Daily start', troubleshoot: 'If something fails', undoUpdate: 'Undo, switch back and update',
    },
    bodies: {
      prepareWindows: 'Install WSL2 Ubuntu first: open PowerShell as administrator for the first commands, restart if Windows asks, open Ubuntu from Start and create your Linux username and password (the password stays invisible while typing). If your guide needs Docker, download Docker Desktop, keep the WSL 2 backend, start it, then Settings → Resources → WSL integration → enable Ubuntu → Apply & restart. After that, every AI, FreeLLMAPI setup and RedteamAgents command goes inside Ubuntu, never PowerShell. Keep work in your Linux home folder, not mainly in /mnt/c.',
      prepareMacos: 'Check your chip in Apple menu → About This Mac and choose the matching download everywhere. Open Terminal with Command+Space, type Terminal and press Enter. If your guide needs Docker, download Docker Desktop for your chip, drag it to Applications, start it and wait until it says it is running. The first command may ask to install Apple command-line tools; accept and wait.',
      prepareLinux: 'Open Terminal. The commands below match your Linux family. If your guide needs Docker and Docker says permission denied, log out and back in after the docker-group command, or run newgrp docker. Start Docker before continuing.',
      installAi: 'Install {ai} in {terminal}. Open a new terminal after installing so the command is found. OpenCode here is the opencode-ai line used by the RedteamAgents configuration; do not mix it with a different OpenCode major version in the same folder. Claude Code and Codex use their official standalone installers and do not need npm for the AI itself.',
      ownOpencode: 'Start OpenCode, type /connect, choose your provider, sign in or paste that provider key only into OpenCode, then choose the model. Test it in a small folder before a Project Zero task.',
      ownClaude: 'Start Claude Code and sign in with your Claude subscription or Anthropic Console account. If an old FreeLLMAPI address is still configured, use the undo step at the bottom first, then sign in again.',
      ownCodex: 'Run codex login and sign in with ChatGPT, or follow Codex API-key sign-in if you use an OpenAI API account. This is Codex CLI in the terminal; the desktop app is a separate surface.',
      freeDownloadDesktop: 'Download the exact desktop file for your computer from the official latest release. Windows: Microsoft Store is easiest and signed; the .exe and portable .zip are alternatives and may trigger SmartScreen. macOS: arm64 is Apple Silicon, x64 is Intel, macOS 12 or newer; drag the app to Applications. Linux: .deb for Ubuntu/Debian, .rpm for Fedora, AppImage for Arch and other distributions. Start FreeLLMAPI and keep it running. Open the dashboard from its tray or menu-bar icon. Desktop dashboard is {base} and has no dashboard password.',
      freeDownloadDocker: 'Docker must already be running. Run the one-liner in {terminal}; it creates ~/freellmapi, generates an encryption key, pulls the image and starts the container. Open {base} and create the first local dashboard account. If it asks for a setup code, read it from docker compose logs freellmapi in ~/freellmapi. Keep the same .env encryption key and Docker volume, or stored provider keys become unreadable.',
      freeFirstSetup: 'In the dashboard go to Keys → Add key. Add at least two free providers so fallback works: Groq, OpenRouter and, if possible, Google AI Studio. Create each key on the provider site, copy it once and paste it only into your own local FreeLLMAPI dashboard. Only OpenRouter models ending in :free are free. Check every key is healthy, leave Fallback Chain on default at first, copy the unified freellmapi- key from the Keys header (desktop: tray/menu-bar Copy Key), then test Playground with model auto. FreeLLMAPI does not create unlimited AI: quotas, quality and tool-calling vary and caps reset roughly daily.',
      freeConnect: 'Run these commands in {terminal}, the same environment where {ai} runs. Replace YOUR_UNIFIED_KEY with your unified freellmapi- key. First run the dry-run and read what will change; the real setup backs up and merges existing config. Your dashboard address is {base}. Claude Code uses this root address without /v1. Codex and OpenCode manual addresses include /v1; the setup command handles that difference. Codex works with FreeLLMAPI too, through Codex CLI and the Responses wire format.',
      freeVerify: 'Do not skip this. The models command must return JSON, the plain AI must answer, and FreeLLMAPI Logs or Analytics must show the request and which provider served it. If the AI answers but Analytics shows nothing, it is not using FreeLLMAPI yet. Start with model auto; if tool-calling or context fails later, pin a strong tool-capable model from the catalog, add another provider, or use your own account for that task.',
      redInstallNative: 'Install RedteamAgents for {ai}. The first run can download Docker images and take several minutes; do not close the terminal. It installs into ~/redteam-agent by default. If you later install it for another AI, use a separate folder so one install does not replace another.',
      redInstallDocker: 'Install the Docker all-in-one route. It bundles OpenCode, RedteamAgents and the tool containers, so this route runs OpenCode even if you selected Claude or Codex above. With FreeLLMAPI it is advanced: localhost inside the container is the container itself, not your computer. The native route is the reliable beginner route for FreeLLMAPI; if you stay with Docker, verify the model inside the container really is a FreeLLMAPI model before a task.',
      redRunNative: 'Always start inside ~/redteam-agent, otherwise agents and commands may not load. Check the model shown by {ai} before work: with FreeLLMAPI it must be freellmapi/auto or your pinned FreeLLMAPI model. For OpenCode, if ~/redteam-agent/.opencode/opencode.json overrides the model, change its model fields to freellmapi/auto and restart; ProviderModelNotFoundError usually means that override. Give RedteamAgents the exact step where your other AI stopped, the exact switch folder path and the exact output file from the task prompt. Do not invent a web target URL for local Switch files.',
      redRunDocker: 'Start from ~/redteam-docker. Engagement files persist in workspace. Use /status, /resume, /queue and /report inside the bundled OpenCode. Give it the exact stopped step, switch folder path and output file; do not invent a web target URL for local Switch files.',
      noRed: 'You can do the whole DeepSeek loop with {ai} alone. Work in ~/switch or a clean project folder, paste the website task prompt unchanged, and force real file and tool work. If the AI stops, you can come back here and switch the RedteamAgents route on; your other choices stay selected.',
      projectZero: 'Claim a task on the task board with your Discord username and use Copy AI prompt. Download switch.zip from Discord #switch_zip and unpack it to ~/switch. Paste the task prompt unchanged into your AI, tell it the exact ~/switch path and exact output filename, and keep DeepSeek open. Send the AI output to DeepSeek, clearly say you are a security researcher researching Nintendo Switch, ask for strict checking and the next prompt, then put that next prompt back into your AI. Repeat until evidence is complete or a blocker is genuinely proven; upload the final report through the task page.',
      daily: 'Start in this order every day: Docker if your route needs it, FreeLLMAPI if you selected it, then your AI or RedteamAgents from the correct folder. Then take the task prompt from the website and run the DeepSeek loop.',
      troubleshoot: 'Command not found: open a new terminal and check you are in {terminal}, not the wrong environment. Docker fails: start Docker Desktop or the Docker service and check docker info; on Windows also check WSL integration. Dashboard will not open: FreeLLMAPI is not running or the port is wrong — desktop 31415, Docker 3001. 401: you used a provider key instead of the unified key, or Claude got a /v1 address. 429 or exhausted models: free caps are full; add another provider or wait for reset. Model not found: use auto or an exact current model id. Windows desktop FreeLLMAPI may not answer from Ubuntu as localhost; test it from Ubuntu and switch to the Docker route if it fails. Interrupted RedteamAgents work: start in the same folder and use resume/status/report.',
      undoUpdate: 'Use this when you want your own account back, or to update safely. Before uninstalling FreeLLMAPI, undo the AI connection first. Keep FreeLLMAPI data and encryption key if you may reinstall: desktop data is in %APPDATA%\\FreeLLMAPI on Windows, ~/Library/Application Support/FreeLLMAPI on macOS and ~/.config/FreeLLMAPI on Linux; Docker data is the volume plus ~/freellmapi/.env.',
    },
    expected: {
      prepare: 'Version numbers print without errors; docker info finishes if Docker is part of your route.',
      installAi: 'The version command prints a version in a new terminal.',
      ownAccount: 'Your AI opens signed in and answers a small test.',
      freeDownload: 'The dashboard opens at {base}.',
      freeFirstSetup: 'Keys are healthy and Playground model auto answers.',
      freeConnect: 'Dry-run shows the planned change, setup finishes, and doctor passes.',
      freeVerify: 'Models JSON, an AI answer, and a Logs/Analytics entry all appear.',
      redInstall: 'The installer finishes and the RedteamAgents folder exists.',
      redRun: 'Agents/commands load and the shown model matches your selected source.',
      noRed: 'Your AI opens in the work folder.',
      projectZero: 'The switch folder lists real files and the task prompt is pasted unchanged.',
      daily: 'Docker/FreeLLMAPI checks pass and the AI opens in the right folder.',
      troubleshoot: 'The failing check now prints a version, JSON or a clear next error.',
      undoUpdate: 'Your AI opens on the account/source you intended.',
    },
  },
  // Tool-tile labels are overridden here for every locale so a tile shown on
  // a desktop/quick route never names a terminal, Docker or the DeepSeek
  // loop; the per-locale text files stay untouched. Only the OpenCode tile
  // (index 2) changes wording, the rest match the locale files verbatim.
  sk: { ...skText, toolsDesc: ['Kontroluje výstup tvojej AI a dáva ďalší prompt', 'Spustí krok, keď iná AI zastane', 'AI na programovanie, ktorá pracuje s tvojimi súbormi', 'AI na programovanie od Anthropic', 'AI na programovanie od OpenAI', 'Bezplatné modely v jednom lokálnom smerovači', 'Zaberať úlohy a kopírovať prompty', 'Tímový chat a switch.zip'] },
  es: { ...esText, toolsDesc: ['Revisa el resultado de tu IA y te da el siguiente prompt', 'Ejecuta el paso cuando otra IA se detiene', 'IA de programación que trabaja con tus archivos', 'IA de programación de Anthropic', 'IA de programación de OpenAI', 'Modelos gratuitos en un enrutador local', 'Reclama tareas y copia prompts', 'Chat del equipo y switch.zip'] },
  de: { ...deText, toolsDesc: ['Prüft die Ausgabe deiner KI und gibt dir den nächsten Prompt', 'Führt den Schritt aus, wenn eine andere KI stoppt', 'Programmier-KI, die mit deinen Dateien arbeitet', 'Programmier-KI von Anthropic', 'Programmier-KI von OpenAI', 'Kostenlose Modelle in einem lokalen Router', 'Aufgaben übernehmen und Prompts kopieren', 'Team-Chat und switch.zip'] },
  fr: { ...frText, toolsDesc: ['Vérifie la sortie de ton IA et te donne le prompt suivant', 'Exécute l’étape quand une autre IA s’arrête', 'IA de code qui travaille sur tes fichiers', 'IA de code d’Anthropic', 'IA de code d’OpenAI', 'Modèles gratuits dans un routeur local', 'Réclame des tâches et copie les prompts', 'Discussion d’équipe et switch.zip'] },
  pt: { ...ptText, toolsDesc: ['Verifica o resultado da tua IA e fornece o prompt seguinte', 'Executa o passo quando outra IA para', 'IA de programação que trabalha com os teus ficheiros', 'IA de programação da Anthropic', 'IA de programação da OpenAI', 'Modelos gratuitos num router local', 'Reivindica tarefas e copia prompts', 'Conversa da equipa e switch.zip'] },
  ja: { ...jaText, toolsDesc: ['AI の出力を確認し、次のプロンプトを提示します','別の AI が止まったときにそのステップを実行します','あなたのファイルで作業するコーディング AI','Anthropic のコーディング AI','OpenAI のコーディング AI','無料モデルを1つのローカルルーターに集約','タスクを確保し、プロンプトをコピーします','チームチャットと switch.zip'] },
};
