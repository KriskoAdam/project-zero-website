import type { Locale } from '@/lib/content';

/**
 * Codex has two forms (Adam, 2026-12-31): the Codex view inside the
 * ChatGPT desktop app (clicking), and Codex in the terminal (typing).
 * The guide must offer desktop-only, terminal-only and both, with
 * FreeLLMAPI and with the user's own account, in beginner language.
 *
 * Facts this module is built on (checked 2026-12-31):
 * - There is NO separate Codex desktop download and NO address/key form
 *   inside the app. Codex lives inside the ChatGPT desktop app
 *   (chatgpt.com/download; Windows via Microsoft Store, Mac download).
 *   No Linux desktop app is claimed here: on Linux the guide gives
 *   terminal Codex only.
 * - `npx freellmapi setup-codex` switches BOTH forms at once: app and
 *   terminal read the same ~/.codex/config.toml. One connection, never
 *   connect twice. The generator writes the key itself into
 *   ~/.codex/.env (private, mode 0600) and points the config env_key
 *   at it, so the user never exports anything in the shell.
 * - Desktop-only still needs that ONE clearly labelled one-time setup
 *   command. It does not install or force terminal Codex use.
 * - After setup the ChatGPT app must be fully quit and reopened.
 *   Only the Codex view uses FreeLLMAPI; normal ChatGPT chats do not,
 *   so a normal chat answering is not proof. The app may still ask
 *   for a ChatGPT sign-in just to open; that does not decide routing.
 * - Proof = tiny test inside Codex + a new FreeLLMAPI Dashboard >
 *   Logs entry with the real provider/model.
 * - `npx freellmapi launch-codex` is a temporary, terminal-only try:
 *   it writes no settings and does not switch the desktop app.
 * - Undo: FreeLLMAPI dashboard > Agents > Codex > Undo, or
 *   `npx freellmapi setup-codex --undo`. Shared config, so undo
 *   switches app and terminal back together.
 * - Windows boundary: the ChatGPT app uses the Windows home folder,
 *   terminal Codex in Ubuntu (WSL2) has its own home. Settings are
 *   NOT shared across that boundary; run the setup command in the
 *   same place as the Codex form being switched (PowerShell for the
 *   app, Ubuntu for terminal/RedteamAgents; Both = once in each).
 * - Full workflow / RedteamAgents runs in the terminal, so a
 *   desktop-only choice there needs the gate text below and the
 *   terminal install as well (effectively Both).
 * - Image input on the FreeLLMAPI route is not reliable: the free
 *   model may reject or ignore attached pictures/screenshots.
 *
 * All code-block strings returned here are already localized (only
 * the `#` comments; commands/paths/placeholders stay byte-exact).
 * Integrator: insert them AFTER the localizeGuideCode map in
 * WorkflowGuide.tsx, like the OpenCode block does; do not run
 * localizeGuideCode over them again.
 */
export type CodexSurface = 'desktop' | 'terminal' | 'both';
export const CODEX_SURFACES: CodexSurface[] = ['desktop', 'terminal', 'both'];
export type CodexOs = 'windows' | 'macos' | 'linux';

export const CODEX_DOWNLOAD = {
  /** ChatGPT desktop app (Codex is inside it). No separate Codex app. */
  page: 'https://chatgpt.com/download',
  /** Terminal Codex official page. */
  terminalPage: 'https://openai.com/codex',
};

export const CODEX_CONFIG_PATH = '~/.codex/config.toml';
export const CODEX_ENV_PATH = '~/.codex/.env';
export const CODEX_ENV_KEY = 'FREELLMAPI_API_KEY';
/** Exact fallback line for ~/.codex/.env if Codex answers 401. */
export const CODEX_ENV_LINE = 'FREELLMAPI_API_KEY=YOUR_UNIFIED_KEY';

type CodexText = {
  q: string; help: string;
  labels: Record<CodexSurface, string>; descs: Record<CodexSurface, string>;
  /** Both-card description on Linux, where Both collapses to terminal only. */
  descBothLinux: string;
  download: string;
  insideApp: string;
  install: Record<CodexSurface, string>;
  installLinuxDesktop: string;
  shared: string; wslSplit: string;
  gateRedteam: string; gateLinux: string;
  connect: Record<CodexSurface, string>;
  setupWrites: string; reopen: string; onlyCodexView: string; signInToOpen: string;
  test: Record<CodexSurface, string>; logsProof: string;
  /** Code-block/advanced text: the ONLY place the filled launch URL appears. */
  launchTemp: string;
  /** Main connect-body text: no filled URL, no command to copy from prose. */
  launchTempBody: string;
  fallback401: string; undo: string; imageLimit: string;
  own: Record<CodexSurface, string>; ownInstall: Record<CodexSurface, string>;
  checkInstall: Record<CodexSurface, [string, string]>;
  checkConnect: [string, string]; checkOwn: [string, string]; checkOwnDesktop: [string, string];
  code: {
    oneTime: string; dryRunOptional: string; replaceKey: string; nodeNeeded: string;
    expectedDesktop: string; expectedTerminal: string;
    undo: string; winBoth: string; undoLater: string; undoWinBoth: string;
    ownDesktop: string; ownTerminal: string;
    installDesktop: string; installTerminal: string; testFirst: string;
  };
};

export const CODEX_SURFACE: Record<Locale, CodexText> = {
  en: {
    q: 'How do you want to use Codex?',
    help: 'Codex exists twice: inside the ChatGPT desktop app, where you click, and as a program in the terminal, where you type. Both can use FreeLLMAPI.',
    labels: { desktop: 'Codex in the ChatGPT app', terminal: 'Codex in Terminal', both: 'Both: app + Terminal' },
    descs: { desktop: 'Normal program with windows and buttons. Easiest to look at.', terminal: 'Type commands in a text window.', both: 'Install both. One connection below serves both — nothing twice. On Linux, this choice is terminal Codex only.' },
    descBothLinux: 'On Linux, Both is terminal Codex only in this guide: install Codex in the terminal below. No second form is installed.',
    download: 'Download the ChatGPT app (Codex is inside it)',
    insideApp: 'There is no separate Codex app to download and no settings form in the app where you type an address or key. Codex is a view inside the ChatGPT desktop app: install that app, open it, and choose Codex inside it. The connection to FreeLLMAPI is made once with the ready command in the connect step — the app then reads the same settings file (~/.codex/config.toml) as terminal Codex.',
    install: {
      desktop: 'Install the ChatGPT desktop app like a normal program with the button below (Windows: Microsoft Store; Mac: download from chatgpt.com/download), open it once, and choose Codex inside it. You do not install terminal Codex and you do not type install commands.',
      terminal: 'Install Codex in the terminal with the commands below. In the connect step one ready command connects it to FreeLLMAPI.',
      both: 'Install the ChatGPT desktop app with the button below and terminal Codex with the commands below. Then connect FreeLLMAPI only once in the connect step: both read the same settings file (~/.codex/config.toml), so the one connection switches both.',
    },
    installLinuxDesktop: 'On Linux this guide does not offer a ChatGPT desktop app, so there is no desktop Codex to install here. Use Codex in the terminal instead — choose Terminal or Both above; the steps below already show the terminal install.',
    shared: 'One connection for both: the Codex view in the app and terminal Codex on the same computer read the same settings file (~/.codex/config.toml). Connect once, then use whichever form you open. If the app was already open during setup, fully quit and reopen it.',
    wslSplit: 'Windows warning: the ChatGPT app reads the settings in your Windows home folder, while terminal Codex inside Ubuntu (WSL) has its own separate home folder. They do not share settings across that boundary, so the connect command must run in the same place as the Codex you use: PowerShell for the app, Ubuntu for terminal and RedteamAgents. For Both on Windows, run the same command once in each place.',
    gateRedteam: 'Important for the full workflow: RedteamAgents runs in the terminal, so the desktop app alone is not enough for this goal. Keep the app if you like it, but also install terminal Codex below — that is the Both choice. Nothing is connected twice.',
    gateLinux: 'On Linux this guide has no ChatGPT desktop app to give you. The steps below therefore install terminal Codex.',
    connect: {
      desktop: 'Keep FreeLLMAPI running. Then run the one ready command below once — that is the only terminal moment in this desktop path; you are not installing or using terminal Codex. It switches the Codex view in the app to FreeLLMAPI. Afterwards fully quit the ChatGPT app (not just close the window) and open it again, then choose Codex inside it.',
      terminal: 'Keep FreeLLMAPI running and run the commands below in the same terminal where Codex runs. The first command only previews the change; the second makes it. Then start codex and send one tiny test message.',
      both: 'Keep FreeLLMAPI running and run the commands below once. That one connection switches both terminal Codex and the Codex view in the app, because they read the same settings file. Afterwards fully quit and reopen the ChatGPT app, and test both forms with one tiny message each.',
    },
    setupWrites: 'You do not type any address or key into the app, and you do not set anything in the terminal yourself: the setup command writes the settings and saves your unified key itself in the private file ~/.codex/.env (only your user can read it).',
    reopen: 'Fully quit and reopen means: close the app completely so it is no longer running, then start it again. Just closing the window may leave it running with the old settings.',
    onlyCodexView: 'Only the Codex view inside the app uses FreeLLMAPI. Normal ChatGPT chats still use your ChatGPT account, so a normal chat answering proves nothing — always test inside Codex.',
    signInToOpen: 'The app may still ask you to sign in to ChatGPT just to open it. That sign-in does not decide where Codex sends its work; the connect step does. No ChatGPT subscription is needed for the FreeLLMAPI route itself.',
    test: {
      desktop: 'Test in the app: open the Codex view, start a new Codex task there and send one tiny message, for example: Reply with the word OK. It must answer.',
      terminal: 'Test in the terminal: start codex and send one tiny message, for example: Reply with the word OK. It must answer.',
      both: 'Test both: one tiny message in terminal Codex, and one tiny message in the Codex view of the app (after fully quitting and reopening it). Both must answer.',
    },
    logsProof: 'Proof it really used FreeLLMAPI: open the FreeLLMAPI dashboard and look at Logs — your test request must appear there with the real provider and model. No new Logs entry means the test did not go through FreeLLMAPI.',
    launchTemp: 'Temporary try without changing settings (terminal only): npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY starts terminal Codex through FreeLLMAPI for that one session only and writes no settings. It does not switch the desktop app.',
    launchTempBody: 'Optional temporary try (terminal only, advanced): the commented launch-codex command in the code block below starts terminal Codex through FreeLLMAPI for that one session only and writes no settings. You do not need it if the setup above worked. The filled-in address belongs only inside that command — do not type it anywhere else.',
    fallback401: 'If Codex answers with error 401 (key not accepted): first make sure FreeLLMAPI is running and you copied your real unified key. If it still fails, open the file {envPath} in your home folder and check it contains exactly this line, with your real unified key instead of YOUR_UNIFIED_KEY: {envLine} — the name before = must match the env_key name in ~/.codex/config.toml exactly. Save, fully quit and reopen the app (or start codex again), and test once more. Never share this file or key with anyone.',
    undo: 'To switch back to your own ChatGPT account: in the FreeLLMAPI dashboard open Agents, choose Codex and click Undo — or run the undo command below. Then fully quit and reopen the ChatGPT app. Because app and terminal share the settings, undo switches both back. Afterwards sign in with your own account again if Codex asks.',
    imageLimit: 'Images: on the FreeLLMAPI route, do not rely on Codex reading pictures or screenshots you attach — the free model behind it may reject or ignore images. Describe the problem in text or give file paths instead; use your own account route if you truly need image input.',
    own: {
      desktop: 'With your own account you need no connect command: open the ChatGPT app, sign in with your ChatGPT account, choose Codex inside it and send one tiny test message.',
      terminal: 'Sign in in the terminal with the commands below: codex login opens the browser for your ChatGPT account. Signing in to the desktop app does not sign in terminal Codex, and the other way round.',
      both: 'Sign in twice, once in each form: in the ChatGPT app for the Codex view, and with codex login in the terminal. The two sign-ins are separate; one does not cover the other. Test both with one tiny message each.',
    },
    ownInstall: {
      desktop: 'Install the ChatGPT desktop app like a normal program with the button below (Windows: Microsoft Store; Mac: download from chatgpt.com/download), open it once, and choose Codex inside it. There is no separate Codex download.',
      terminal: 'Install Codex in the terminal with the commands below, then sign in with your ChatGPT account in the next step.',
      both: 'Install the ChatGPT desktop app with the button below and terminal Codex with the commands below, then sign in separately in each form in the next step.',
    },
    checkInstall: {
      desktop: ['The ChatGPT app opens and you can choose Codex inside it.', 'Wrong download? Use the button above (Windows: Microsoft Store; Mac: chatgpt.com/download). There is no separate Codex download. If the app asks to sign in just to open, that is normal.'],
      terminal: ['codex --version prints a version number.', '“command not found”: open a new terminal and try again; if it still fails, run the installer above again in the same terminal.'],
      both: ['The app opens with Codex inside it, and codex --version prints a version.', 'Fix only the half that fails: app = download button above; terminal = new terminal window, then the installer again.'],
    },
    checkConnect: ['Your tiny Codex test answers, and FreeLLMAPI Dashboard > Logs shows that request with the real provider and model.', 'No Logs entry: you tested a normal ChatGPT chat, or the app was not fully quit and reopened. Error 401: use the 401 fix in this step. FreeLLMAPI not running? Start it first, then test again.'],
    checkOwn: ['Codex answers your tiny test message in the form you chose (app, terminal, or both).', 'App sign-in does not sign in the terminal: run codex login there. Terminal sign-in does not open the app: sign in inside the app. Check terminal state with codex login status.'],
    checkOwnDesktop: ['Codex inside the ChatGPT app answers your tiny test message.', 'Sign out and sign in again inside the ChatGPT app with your ChatGPT account, choose Codex inside it, and test in a new Codex task.'],
    code: {
      oneTime: 'ONE-TIME SETUP COMMAND for the desktop app — paste into {where}, press Enter, and wait until it finishes. This is the only command in the desktop path; it does not install terminal Codex.',
      dryRunOptional: 'Optional safe preview first (shows what would change, changes nothing). Type it yourself only if you want the preview:',
      replaceKey: 'Paste into {where}. Replace YOUR_UNIFIED_KEY with your real unified key from FreeLLMAPI Dashboard > Keys. The address is already filled in — do not change it.',
      nodeNeeded: 'If npx is not found, install Node.js LTS from nodejs.org, open a new {whereWindow} window and paste the command again.',
      expectedDesktop: 'Expected: it finishes without an error. Then fully quit the ChatGPT app, open it again, choose Codex inside it and send one tiny test message. Proof: FreeLLMAPI Dashboard > Logs shows the request.',
      expectedTerminal: 'Expected: setup finishes without an error, doctor reports the connection, and codex starts. Send one tiny test message. Proof: FreeLLMAPI Dashboard > Logs shows the request.',
      undo: 'Switch Codex back to your own account. Easier without a command: FreeLLMAPI dashboard > Agents > Codex > Undo. Or paste this into {where}:',
      winBoth: 'Windows, Both choice: after this, run the same command once in PowerShell too, so the app side is switched as well:',
      undoLater: 'ONLY LATER, if you want to switch Codex back to your own account — do not run this now. Easier without a command: FreeLLMAPI dashboard > Agents > Codex > Undo. Or type this command without the leading # into {where}:',
      undoWinBoth: 'Windows, Both choice: when undoing, also run the same command without the leading # once in PowerShell, so the app side switches back as well:',
      ownDesktop: 'No command needed: open the ChatGPT app, sign in with your ChatGPT account, choose Codex inside it and send one tiny test message.',
      ownTerminal: 'Paste into {where}. The browser opens: sign in with YOUR ChatGPT account. No browser on this machine: codex login --device-auth (it must first be allowed in your ChatGPT security settings).',
      installDesktop: 'No install command: use the download button above, install the ChatGPT app like a normal program, open it and choose Codex inside it. There is no separate Codex download.',
      installTerminal: 'Paste into {where}. If codex is not found afterwards, open a NEW terminal and run codex --version again. Alternative only if the installer fails: npm install -g @openai/codex',
      testFirst: 'Test plain Codex first, before RedteamAgents, with one tiny message.',
    },
  },
  sk: {
    q: 'Ako chceš používať Codex?',
    help: 'Codex existuje dvakrát: vnútri ChatGPT desktop aplikácie, kde klikaš, a ako program v termináli, kde píšeš. Obe vedia používať FreeLLMAPI.',
    labels: { desktop: 'Codex v ChatGPT aplikácii', terminal: 'Codex v termináli', both: 'Oboje: aplikácia + terminál' },
    descs: { desktop: 'Normálny program s oknami a tlačidlami. Najľahšie na pozeranie.', terminal: 'Píšeš príkazy v textovom okne.', both: 'Nainštaluj obe. Jedno pripojenie nižšie platí pre obe — nič dvakrát. Na Linuxe je táto voľba len terminálový Codex.' },
    descBothLinux: 'Na Linuxe je Oboje v tomto návode len terminálový Codex: nainštaluj Codex v termináli nižšie. Druhá forma sa neinštaluje.',
    download: 'Stiahnuť ChatGPT aplikáciu (Codex je vnútri nej)',
    insideApp: 'Neexistuje samostatná Codex aplikácia na stiahnutie ani formulár v aplikácii, kam by si písal adresu alebo kľúč. Codex je pohľad vnútri ChatGPT desktop aplikácie: nainštaluj tú aplikáciu, otvor ju a vyber v nej Codex. Pripojenie k FreeLLMAPI sa robí raz hotovým príkazom v kroku pripojenia — aplikácia potom číta ten istý súbor nastavení (~/.codex/config.toml) ako terminálový Codex.',
    install: {
      desktop: 'Nainštaluj ChatGPT desktop aplikáciu ako normálny program tlačidlom nižšie (Windows: Microsoft Store; Mac: stiahnutie z chatgpt.com/download), raz ju otvor a vyber v nej Codex. Terminálový Codex neinštaluješ a žiadne inštalačné príkazy nepíšeš.',
      terminal: 'Nainštaluj Codex v termináli príkazmi nižšie. V kroku pripojenia ho jeden hotový príkaz pripojí k FreeLLMAPI.',
      both: 'Nainštaluj ChatGPT desktop aplikáciu tlačidlom nižšie a terminálový Codex príkazmi nižšie. Potom FreeLLMAPI pripoj len raz v kroku pripojenia: obe čítajú ten istý súbor nastavení (~/.codex/config.toml), takže jedno pripojenie prepne obe.',
    },
    installLinuxDesktop: 'Na Linuxe tento návod ChatGPT desktop aplikáciu neponúka, takže tu nie je desktop Codex na inštaláciu. Použi namiesto toho Codex v termináli — vyber hore Terminál alebo Oboje; kroky nižšie už ukazujú terminálovú inštaláciu.',
    shared: 'Jedno pripojenie pre obe: Codex pohľad v aplikácii aj terminálový Codex na tom istom počítači čítajú ten istý súbor nastavení (~/.codex/config.toml). Pripoj raz a potom použi formu, ktorú otvoríš. Ak bola aplikácia počas nastavenia otvorená, úplne ju ukonči a otvor znova.',
    wslSplit: 'Upozornenie pre Windows: ChatGPT aplikácia číta nastavenia vo tvojom Windows domovskom priečinku, kým terminálový Codex vnútri Ubuntu (WSL) má vlastný samostatný domovský priečinok. Cez túto hranicu nastavenia nezdieľajú, takže pripojovací príkaz musí bežať tam, kde beží Codex, ktorý používaš: PowerShell pre aplikáciu, Ubuntu pre terminál a RedteamAgents. Pri voľbe Oboje na Windowse spusti ten istý príkaz raz na každom mieste.',
    gateRedteam: 'Dôležité pre celý workflow: RedteamAgents beží v termináli, takže samotná desktop aplikácia na tento cieľ nestačí. Aplikáciu si nechaj, ak sa ti páči, ale nižšie nainštaluj aj terminálový Codex — to je voľba Oboje. Nič sa nepripája dvakrát.',
    gateLinux: 'Na Linuxe tento návod nemá ChatGPT desktop aplikáciu, ktorú by ti dal. Kroky nižšie preto nainštalujú terminálový Codex.',
    connect: {
      desktop: 'Nechaj FreeLLMAPI bežať. Potom raz spusti jeden hotový príkaz nižšie — to je jediný terminálový moment na tejto desktop ceste; terminálový Codex neinštaluješ ani nepoužívaš. Prepne Codex pohľad v aplikácii na FreeLLMAPI. Potom ChatGPT aplikáciu úplne ukonči (nielen zavri okno), otvor ju znova a vyber v nej Codex.',
      terminal: 'Nechaj FreeLLMAPI bežať a príkazy nižšie spusti v tom istom termináli, kde beží Codex. Prvý príkaz zmenu len ukáže vopred; druhý ju urobí. Potom spusti codex a pošli jednu malú testovaciu správu.',
      both: 'Nechaj FreeLLMAPI bežať a príkazy nižšie spusti raz. To jedno pripojenie prepne terminálový Codex aj Codex pohľad v aplikácii, lebo čítajú ten istý súbor nastavení. Potom ChatGPT aplikáciu úplne ukonči a otvor znova a obe formy otestuj jednou malou správou.',
    },
    setupWrites: 'Do aplikácie nepíšeš žiadnu adresu ani kľúč a v termináli sám nič nenastavuješ: nastavovací príkaz zapíše nastavenia a tvoj jednotný kľúč sám uloží do súkromného súboru ~/.codex/.env (čítať ho môže len tvoj používateľ).',
    reopen: 'Úplne ukončiť a znova otvoriť znamená: aplikáciu celkom zavrieť, aby už nebežala, a potom ju znova spustiť. Samotné zavretie okna ju môže nechať bežať so starými nastaveniami.',
    onlyCodexView: 'FreeLLMAPI používa len Codex pohľad vnútri aplikácie. Normálne ChatGPT chaty stále používajú tvoj ChatGPT účet, takže odpoveď normálneho chatu nič nedokazuje — testuj vždy vnútri Codexu.',
    signInToOpen: 'Aplikácia môže aj tak pýtať prihlásenie do ChatGPT len na to, aby sa otvorila. To prihlásenie nerozhoduje, kam Codex posiela prácu; rozhoduje krok pripojenia. Na samotnú cestu cez FreeLLMAPI predplatné ChatGPT netreba.',
    test: {
      desktop: 'Test v aplikácii: otvor Codex pohľad, začni tam novú Codex úlohu a pošli jednu malú správu, napríklad: Reply with the word OK. Musí odpovedať.',
      terminal: 'Test v termináli: spusti codex a pošli jednu malú správu, napríklad: Reply with the word OK. Musí odpovedať.',
      both: 'Otestuj obe: jednu malú správu v terminálovom Codexe a jednu malú správu v Codex pohľade aplikácie (po úplnom ukončení a znova otvorení). Obe musia odpovedať.',
    },
    logsProof: 'Dôkaz, že naozaj použil FreeLLMAPI: otvor dashboard FreeLLMAPI a pozri Logs — tvoja testovacia požiadavka tam musí byť so skutočným poskytovateľom a modelom. Žiadny nový záznam v Logs znamená, že test cez FreeLLMAPI nešiel.',
    launchTemp: 'Dočasný pokus bez zmeny nastavení (len terminál): npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY spustí terminálový Codex cez FreeLLMAPI len pre tú jednu reláciu a žiadne nastavenia nezapíše. Desktop aplikáciu neprepne.',
    launchTempBody: 'Voliteľný dočasný pokus (len terminál, pokročilé): zakomentovaný príkaz launch-codex v bloku kódu nižšie spustí terminálový Codex cez FreeLLMAPI len pre tú jednu reláciu a žiadne nastavenia nezapíše. Ak nastavenie hore fungovalo, nepotrebuješ ho. Vyplnená adresa patrí len dovnútra toho príkazu — nikde inde ju nepíš.',
    fallback401: 'Ak Codex odpovie chybou 401 (kľúč neprijatý): najprv skontroluj, že FreeLLMAPI beží a skopíroval si skutočný jednotný kľúč. Ak to stále zlyháva, otvor súbor {envPath} vo svojom domovskom priečinku a skontroluj, že obsahuje presne tento riadok, so skutočným jednotným kľúčom namiesto YOUR_UNIFIED_KEY: {envLine} — názov pred = sa musí presne zhodovať s názvom env_key v ~/.codex/config.toml. Ulož, aplikáciu úplne ukonči a otvor znova (alebo znova spusti codex) a otestuj ešte raz. Tento súbor ani kľúč nikdy nikomu neposielaj.',
    undo: 'Prepnutie späť na vlastný ChatGPT účet: v dashboarde FreeLLMAPI otvor Agents, vyber Codex a klikni Undo — alebo spusti príkaz na vrátenie nižšie. Potom ChatGPT aplikáciu úplne ukonči a otvor znova. Keďže aplikácia a terminál nastavenia zdieľajú, vrátenie prepne späť obe. Potom sa znova prihlás vlastným účtom, ak to Codex pýta.',
    imageLimit: 'Obrázky: na ceste cez FreeLLMAPI sa nespoliehaj, že Codex prečíta obrázky alebo snímky obrazovky, ktoré priložíš — bezplatný model za ním môže obrázky odmietnuť alebo ignorovať. Problém opíš textom alebo daj cesty k súborom; ak naozaj potrebuješ vstup obrázkov, použi cestu s vlastným účtom.',
    own: {
      desktop: 'S vlastným účtom žiadny pripojovací príkaz nepotrebuješ: otvor ChatGPT aplikáciu, prihlás sa svojím ChatGPT účtom, vyber v nej Codex a pošli jednu malú testovaciu správu.',
      terminal: 'Prihlás sa v termináli príkazmi nižšie: codex login otvorí prehliadač pre tvoj ChatGPT účet. Prihlásenie do desktop aplikácie neprihlási terminálový Codex a naopak.',
      both: 'Prihlás sa dvakrát, raz v každej forme: v ChatGPT aplikácii pre Codex pohľad a cez codex login v termináli. Obe prihlásenia sú samostatné; jedno nepokrýva druhé. Obe otestuj jednou malou správou.',
    },
    ownInstall: {
      desktop: 'Nainštaluj ChatGPT desktop aplikáciu ako normálny program tlačidlom nižšie (Windows: Microsoft Store; Mac: stiahnutie z chatgpt.com/download), raz ju otvor a vyber v nej Codex. Samostatné stiahnutie Codexu neexistuje.',
      terminal: 'Nainštaluj Codex v termináli príkazmi nižšie a v ďalšom kroku sa prihlás svojím ChatGPT účtom.',
      both: 'Nainštaluj ChatGPT desktop aplikáciu tlačidlom nižšie a terminálový Codex príkazmi nižšie a v ďalšom kroku sa prihlás samostatne v každej forme.',
    },
    checkInstall: {
      desktop: ['ChatGPT aplikácia sa otvorí a vieš v nej vybrať Codex.', 'Zlé stiahnutie? Použi tlačidlo hore (Windows: Microsoft Store; Mac: chatgpt.com/download). Samostatné stiahnutie Codexu neexistuje. Ak aplikácia pýta prihlásenie len na otvorenie, je to normálne.'],
      terminal: ['codex --version vypíše číslo verzie.', '„command not found“: otvor nový terminál a skús znova; ak to stále zlyháva, spusti inštalátor hore znova v tom istom termináli.'],
      both: ['Aplikácia sa otvorí s Codexom vnútri a codex --version vypíše verziu.', 'Oprav len polovicu, ktorá zlyháva: aplikácia = tlačidlo na stiahnutie hore; terminál = nové okno terminálu a potom inštalátor znova.'],
    },
    checkConnect: ['Tvoj malý Codex test odpovie a FreeLLMAPI Dashboard > Logs ukáže tú požiadavku so skutočným poskytovateľom a modelom.', 'Žiadny záznam v Logs: testoval si normálny ChatGPT chat, alebo aplikácia nebola úplne ukončená a znova otvorená. Chyba 401: použi opravu 401 v tomto kroku. FreeLLMAPI nebeží? Najprv ho spusti a testuj znova.'],
    checkOwn: ['Codex odpovie na tvoju malú testovaciu správu vo forme, ktorú si vybral (aplikácia, terminál alebo obe).', 'Prihlásenie v aplikácii neprihlási terminál: spusti tam codex login. Prihlásenie v termináli neotvorí aplikáciu: prihlás sa vnútri aplikácie. Stav terminálu skontroluj cez codex login status.'],
    checkOwnDesktop: ['Codex vnútri ChatGPT aplikácie odpovie na tvoju malú testovaciu správu.', 'Odhlás sa a znova sa prihlás vnútri ChatGPT aplikácie svojím ChatGPT účtom, vyber v nej Codex a otestuj v novej Codex úlohe.'],
    code: {
      oneTime: 'JEDNORAZOVÝ NASTAVOVACÍ PRÍKAZ pre desktop aplikáciu — vlož do {where}, stlač Enter a počkaj, kým skončí. Toto je jediný príkaz na desktop ceste; terminálový Codex neinštaluje.',
      dryRunOptional: 'Voliteľný bezpečný náhľad vopred (ukáže, čo by sa zmenilo, nič nezmení). Napíš ho sám len ak náhľad chceš:',
      replaceKey: 'Vlož do {where}. Nahraď YOUR_UNIFIED_KEY skutočným jednotným kľúčom z FreeLLMAPI Dashboard > Keys. Adresa je už vyplnená — nemeň ju.',
      nodeNeeded: 'Ak sa npx nenájde, nainštaluj Node.js LTS z nodejs.org, otvor nové okno {whereWindow} a príkaz vlož znova.',
      expectedDesktop: 'Očakávané: skončí bez chyby. Potom ChatGPT aplikáciu úplne ukonči, otvor ju znova, vyber v nej Codex a pošli jednu malú testovaciu správu. Dôkaz: FreeLLMAPI Dashboard > Logs ukáže požiadavku.',
      expectedTerminal: 'Očakávané: nastavenie skončí bez chyby, doctor ohlási pripojenie a codex sa spustí. Pošli jednu malú testovaciu správu. Dôkaz: FreeLLMAPI Dashboard > Logs ukáže požiadavku.',
      undo: 'Prepnutie Codexu späť na vlastný účet. Jednoduchšie bez príkazu: dashboard FreeLLMAPI > Agents > Codex > Undo. Alebo vlož toto do {where}:',
      winBoth: 'Windows, voľba Oboje: potom ten istý príkaz spusti raz aj v PowerShelli, aby sa prepla aj strana aplikácie:',
      undoLater: 'AŽ NESKÔR, ak chceš Codex prepnúť späť na vlastný účet — teraz to nespúšťaj. Jednoduchšie bez príkazu: dashboard FreeLLMAPI > Agents > Codex > Undo. Alebo tento príkaz napíš bez úvodného # do {where}:',
      undoWinBoth: 'Windows, voľba Oboje: pri vracaní ten istý príkaz bez úvodného # spusti raz aj v PowerShelli, aby sa späť prepla aj strana aplikácie:',
      ownDesktop: 'Žiadny príkaz netreba: otvor ChatGPT aplikáciu, prihlás sa svojím ChatGPT účtom, vyber v nej Codex a pošli jednu malú testovaciu správu.',
      ownTerminal: 'Vlož do {where}. Otvorí sa prehliadač: prihlás sa SVOJÍM ChatGPT účtom. Na tomto počítači nie je prehliadač: codex login --device-auth (najprv to musí byť povolené v bezpečnostných nastaveniach tvojho ChatGPT).',
      installDesktop: 'Žiadny inštalačný príkaz: použi tlačidlo na stiahnutie hore, nainštaluj ChatGPT aplikáciu ako normálny program, otvor ju a vyber v nej Codex. Samostatné stiahnutie Codexu neexistuje.',
      installTerminal: 'Vlož do {where}. Ak sa codex potom nenájde, otvor NOVÝ terminál a znova spusti codex --version. Alternatíva len ak inštalátor zlyhá: npm install -g @openai/codex',
      testFirst: 'Najprv otestuj samotný Codex, pred RedteamAgents, jednou malou správou.',
    },
  },
  es: {
    q: '¿Cómo quieres usar Codex?',
    help: 'Codex existe dos veces: dentro de la app de escritorio de ChatGPT, donde haces clic, y como programa en el terminal, donde escribes. Ambas pueden usar FreeLLMAPI.',
    labels: { desktop: 'Codex en la app de ChatGPT', terminal: 'Codex en Terminal', both: 'Ambas: app + Terminal' },
    descs: { desktop: 'Programa normal con ventanas y botones. Lo más fácil de ver.', terminal: 'Escribe comandos en una ventana de texto.', both: 'Instala ambas. Una conexión siguiente sirve para las dos, nada dos veces. En Linux, esta opción es solo Codex en terminal.' },
    descBothLinux: 'En Linux, Ambas es solo Codex en terminal en esta guía: instala Codex en el terminal siguiente. No se instala una segunda forma.',
    download: 'Descargar la app de ChatGPT (Codex está dentro)',
    insideApp: 'No hay una app de Codex separada para descargar ni un formulario en la app donde escribas una dirección o clave. Codex es una vista dentro de la app de escritorio de ChatGPT: instala esa app, ábrela y elige Codex dentro. La conexión con FreeLLMAPI se hace una vez con el comando listo del paso de conexión; la app lee entonces el mismo archivo de ajustes (~/.codex/config.toml) que Codex en terminal.',
    install: {
      desktop: 'Instala la app de escritorio de ChatGPT como un programa normal con el botón siguiente (Windows: Microsoft Store; Mac: descarga de chatgpt.com/download), ábrela una vez y elige Codex dentro. No instalas Codex en terminal ni escribes comandos de instalación.',
      terminal: 'Instala Codex en el terminal con los comandos siguientes. En el paso de conexión, un comando listo lo conecta con FreeLLMAPI.',
      both: 'Instala la app de escritorio de ChatGPT con el botón siguiente y Codex en terminal con los comandos siguientes. Luego conecta FreeLLMAPI solo una vez en el paso de conexión: ambas leen el mismo archivo de ajustes (~/.codex/config.toml), así que una conexión cambia las dos.',
    },
    installLinuxDesktop: 'En Linux esta guía no ofrece una app de escritorio de ChatGPT, así que aquí no hay Codex de escritorio para instalar. Usa Codex en el terminal: elige Terminal o Ambas arriba; los pasos siguientes ya muestran la instalación de terminal.',
    shared: 'Una conexión para ambas: la vista Codex de la app y Codex en terminal en la misma computadora leen el mismo archivo de ajustes (~/.codex/config.toml). Conecta una vez y usa la forma que abras. Si la app estaba abierta durante la configuración, ciérrala del todo y vuelve a abrirla.',
    wslSplit: 'Aviso de Windows: la app de ChatGPT lee los ajustes de tu carpeta personal de Windows, mientras que Codex en terminal dentro de Ubuntu (WSL) tiene su propia carpeta personal separada. No comparten ajustes a través de esa frontera, así que el comando de conexión debe ejecutarse en el mismo sitio que el Codex que uses: PowerShell para la app, Ubuntu para terminal y RedteamAgents. Para Ambas en Windows, ejecuta el mismo comando una vez en cada sitio.',
    gateRedteam: 'Importante para el flujo completo: RedteamAgents funciona en el terminal, así que la app de escritorio sola no basta para este objetivo. Conserva la app si te gusta, pero instala también Codex en terminal abajo: esa es la opción Ambas. Nada se conecta dos veces.',
    gateLinux: 'En Linux esta guía no tiene una app de escritorio de ChatGPT para darte. Por eso los pasos siguientes instalan Codex en terminal.',
    connect: {
      desktop: 'Deja FreeLLMAPI funcionando. Luego ejecuta una vez el único comando listo siguiente: es el único momento de terminal en esta ruta de escritorio; no instalas ni usas Codex en terminal. Cambia la vista Codex de la app a FreeLLMAPI. Después cierra del todo la app de ChatGPT (no solo la ventana), vuelve a abrirla y elige Codex dentro.',
      terminal: 'Deja FreeLLMAPI funcionando y ejecuta los comandos siguientes en el mismo terminal donde funciona Codex. El primer comando solo muestra el cambio; el segundo lo hace. Luego inicia codex y envía un mensaje de prueba pequeño.',
      both: 'Deja FreeLLMAPI funcionando y ejecuta los comandos siguientes una vez. Esa única conexión cambia Codex en terminal y la vista Codex de la app, porque leen el mismo archivo de ajustes. Después cierra del todo y reabre la app de ChatGPT, y prueba ambas formas con un mensaje pequeño cada una.',
    },
    setupWrites: 'No escribes ninguna dirección ni clave en la app, ni ajustas nada tú mismo en el terminal: el comando de configuración escribe los ajustes y guarda tu clave unificada en el archivo privado ~/.codex/.env (solo tu usuario puede leerlo).',
    reopen: 'Cerrar del todo y reabrir significa: cerrar la app por completo para que ya no funcione y luego iniciarla otra vez. Cerrar solo la ventana puede dejarla funcionando con los ajustes viejos.',
    onlyCodexView: 'Solo la vista Codex dentro de la app usa FreeLLMAPI. Los chats normales de ChatGPT siguen usando tu cuenta de ChatGPT, así que un chat normal que responde no prueba nada: prueba siempre dentro de Codex.',
    signInToOpen: 'La app puede pedirte iniciar sesión en ChatGPT solo para abrirse. Ese inicio de sesión no decide adónde envía Codex su trabajo; lo decide el paso de conexión. Para la ruta FreeLLMAPI en sí no necesitas suscripción de ChatGPT.',
    test: {
      desktop: 'Prueba en la app: abre la vista Codex, inicia allí una tarea nueva de Codex y envía un mensaje pequeño, por ejemplo: Reply with the word OK. Debe responder.',
      terminal: 'Prueba en el terminal: inicia codex y envía un mensaje pequeño, por ejemplo: Reply with the word OK. Debe responder.',
      both: 'Prueba ambas: un mensaje pequeño en Codex en terminal y un mensaje pequeño en la vista Codex de la app (tras cerrarla del todo y reabrirla). Ambas deben responder.',
    },
    logsProof: 'Prueba de que realmente usó FreeLLMAPI: abre el dashboard de FreeLLMAPI y mira Logs: tu solicitud de prueba debe aparecer allí con el proveedor y modelo reales. Sin una entrada nueva en Logs, la prueba no pasó por FreeLLMAPI.',
    launchTemp: 'Intento temporal sin cambiar ajustes (solo terminal): npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY inicia Codex en terminal a través de FreeLLMAPI solo para esa sesión y no escribe ajustes. No cambia la app de escritorio.',
    launchTempBody: 'Intento temporal opcional (solo terminal, avanzado): el comando launch-codex comentado en el bloque de código siguiente inicia Codex en terminal a través de FreeLLMAPI solo para esa sesión y no escribe ajustes. No lo necesitas si la configuración anterior funcionó. La dirección ya puesta pertenece solo a ese comando: no la escribas en ningún otro sitio.',
    fallback401: 'Si Codex responde con error 401 (clave no aceptada): primero comprueba que FreeLLMAPI funciona y que copiaste tu clave unificada real. Si sigue fallando, abre el archivo {envPath} en tu carpeta personal y comprueba que contiene exactamente esta línea, con tu clave unificada real en lugar de YOUR_UNIFIED_KEY: {envLine} — el nombre antes de = debe coincidir exactamente con el nombre env_key de ~/.codex/config.toml. Guarda, cierra del todo y reabre la app (o inicia codex otra vez) y prueba una vez más. Nunca compartas este archivo ni la clave con nadie.',
    undo: 'Para volver a tu propia cuenta de ChatGPT: en el dashboard de FreeLLMAPI abre Agents, elige Codex y haz clic en Undo, o ejecuta el comando de deshacer siguiente. Luego cierra del todo y reabre la app de ChatGPT. Como app y terminal comparten los ajustes, deshacer cambia ambas de vuelta. Después inicia sesión con tu cuenta otra vez si Codex lo pide.',
    imageLimit: 'Imágenes: en la ruta FreeLLMAPI no cuentes con que Codex lea fotos o capturas que adjuntes: el modelo gratuito detrás puede rechazar o ignorar las imágenes. Describe el problema en texto o da rutas de archivos; usa la ruta de tu propia cuenta si realmente necesitas entrada de imágenes.',
    own: {
      desktop: 'Con tu propia cuenta no necesitas comando de conexión: abre la app de ChatGPT, inicia sesión con tu cuenta de ChatGPT, elige Codex dentro y envía un mensaje de prueba pequeño.',
      terminal: 'Inicia sesión en el terminal con los comandos siguientes: codex login abre el navegador para tu cuenta de ChatGPT. Iniciar sesión en la app de escritorio no inicia sesión en Codex en terminal, ni al revés.',
      both: 'Inicia sesión dos veces, una en cada forma: en la app de ChatGPT para la vista Codex y con codex login en el terminal. Los dos inicios de sesión son separados; uno no cubre el otro. Prueba ambas con un mensaje pequeño cada una.',
    },
    ownInstall: {
      desktop: 'Instala la app de escritorio de ChatGPT como un programa normal con el botón siguiente (Windows: Microsoft Store; Mac: descarga de chatgpt.com/download), ábrela una vez y elige Codex dentro. No hay una descarga separada de Codex.',
      terminal: 'Instala Codex en el terminal con los comandos siguientes e inicia sesión con tu cuenta de ChatGPT en el paso siguiente.',
      both: 'Instala la app de escritorio de ChatGPT con el botón siguiente y Codex de terminal con los comandos siguientes, e inicia sesión por separado en cada forma en el paso siguiente.',
    },
    checkInstall: {
      desktop: ['La app de ChatGPT se abre y puedes elegir Codex dentro.', '¿Descarga equivocada? Usa el botón de arriba (Windows: Microsoft Store; Mac: chatgpt.com/download). No hay descarga separada de Codex. Si la app pide iniciar sesión solo para abrirse, es normal.'],
      terminal: ['codex --version muestra un número de versión.', '“command not found”: abre un terminal nuevo e inténtalo otra vez; si sigue fallando, ejecuta el instalador de arriba otra vez en el mismo terminal.'],
      both: ['La app se abre con Codex dentro y codex --version muestra una versión.', 'Arregla solo la mitad que falla: app = botón de descarga de arriba; terminal = ventana de terminal nueva y luego el instalador otra vez.'],
    },
    checkConnect: ['Tu prueba pequeña de Codex responde y FreeLLMAPI Dashboard > Logs muestra esa solicitud con el proveedor y modelo reales.', 'Sin entrada en Logs: probaste un chat normal de ChatGPT, o la app no se cerró del todo y se reabrió. Error 401: usa la corrección 401 de este paso. ¿FreeLLMAPI no funciona? Inícialo primero y prueba otra vez.'],
    checkOwn: ['Codex responde a tu mensaje de prueba pequeño en la forma elegida (app, terminal o ambas).', 'El inicio de sesión de la app no inicia sesión en el terminal: ejecuta codex login allí. El inicio de sesión de terminal no abre la app: inicia sesión dentro de la app. Comprueba el estado de terminal con codex login status.'],
    checkOwnDesktop: ['Codex dentro de la app de ChatGPT responde a tu mensaje de prueba pequeño.', 'Cierra sesión e inicia sesión otra vez dentro de la app de ChatGPT con tu cuenta, elige Codex dentro y prueba en una tarea nueva de Codex.'],
    code: {
      oneTime: 'COMANDO DE CONFIGURACIÓN ÚNICO para la app de escritorio: pégalo en {where}, pulsa Enter y espera a que termine. Es el único comando de la ruta de escritorio; no instala Codex en terminal.',
      dryRunOptional: 'Vista previa segura opcional primero (muestra qué cambiaría, no cambia nada). Escríbela tú solo si quieres la vista previa:',
      replaceKey: 'Pega en {where}. Reemplaza YOUR_UNIFIED_KEY por tu clave unificada real de FreeLLMAPI Dashboard > Keys. La dirección ya está puesta: no la cambies.',
      nodeNeeded: 'Si no se encuentra npx, instala Node.js LTS desde nodejs.org, abre una ventana nueva {whereWindow} y pega el comando otra vez.',
      expectedDesktop: 'Esperado: termina sin error. Luego cierra del todo la app de ChatGPT, vuelve a abrirla, elige Codex dentro y envía un mensaje de prueba pequeño. Prueba: FreeLLMAPI Dashboard > Logs muestra la solicitud.',
      expectedTerminal: 'Esperado: la configuración termina sin error, doctor informa de la conexión y codex se inicia. Envía un mensaje de prueba pequeño. Prueba: FreeLLMAPI Dashboard > Logs muestra la solicitud.',
      undo: 'Volver Codex a tu propia cuenta. Más fácil sin comando: dashboard de FreeLLMAPI > Agents > Codex > Undo. O pega esto en {where}:',
      winBoth: 'Windows, opción Ambas: después ejecuta el mismo comando una vez también en PowerShell, para cambiar también el lado de la app:',
      undoLater: 'SOLO MÁS TARDE, si quieres volver Codex a tu propia cuenta: no lo ejecutes ahora. Más fácil sin comando: dashboard de FreeLLMAPI > Agents > Codex > Undo. O escribe este comando sin el # inicial en {where}:',
      undoWinBoth: 'Windows, opción Ambas: al deshacer, ejecuta también el mismo comando sin el # inicial una vez en PowerShell, para que el lado de la app también vuelva:',
      ownDesktop: 'No hace falta comando: abre la app de ChatGPT, inicia sesión con tu cuenta de ChatGPT, elige Codex dentro y envía un mensaje de prueba pequeño.',
      ownTerminal: 'Pega en {where}. Se abre el navegador: inicia sesión con TU cuenta de ChatGPT. Sin navegador en esta máquina: codex login --device-auth (primero debe estar permitido en los ajustes de seguridad de tu ChatGPT).',
      installDesktop: 'Sin comando de instalación: usa el botón de descarga de arriba, instala la app de ChatGPT como un programa normal, ábrela y elige Codex dentro. No hay descarga separada de Codex.',
      installTerminal: 'Pega en {where}. Si luego no se encuentra codex, abre un terminal NUEVO y ejecuta codex --version otra vez. Alternativa solo si el instalador falla: npm install -g @openai/codex',
      testFirst: 'Prueba primero Codex solo, antes de RedteamAgents, con un mensaje pequeño.',
    },
  },
  de: {
    q: 'Wie willst du Codex nutzen?',
    help: 'Codex gibt es zweimal: in der ChatGPT-Desktop-App, wo du klickst, und als Programm im Terminal, wo du tippst. Beide können FreeLLMAPI nutzen.',
    labels: { desktop: 'Codex in der ChatGPT-App', terminal: 'Codex im Terminal', both: 'Beides: App + Terminal' },
    descs: { desktop: 'Normales Programm mit Fenstern und Schaltflächen. Am leichtesten anzusehen.', terminal: 'Befehle in einem Textfenster tippen.', both: 'Beides installieren. Eine Verbindung unten gilt für beide — nichts doppelt. Unter Linux ist diese Wahl nur Codex im Terminal.' },
    descBothLinux: 'Unter Linux ist Beides in dieser Anleitung nur Codex im Terminal: Installiere Codex unten im Terminal. Keine zweite Form wird installiert.',
    download: 'ChatGPT-App herunterladen (Codex ist darin)',
    insideApp: 'Es gibt keine separate Codex-App zum Herunterladen und kein Einstellungsformular in der App, in das du eine Adresse oder einen Schlüssel tippst. Codex ist eine Ansicht in der ChatGPT-Desktop-App: Installiere diese App, öffne sie und wähle darin Codex. Die Verbindung zu FreeLLMAPI wird einmal mit dem fertigen Befehl im Verbindungsschritt gemacht — die App liest dann dieselbe Einstellungsdatei (~/.codex/config.toml) wie Codex im Terminal.',
    install: {
      desktop: 'Installiere die ChatGPT-Desktop-App wie ein normales Programm mit der Schaltfläche unten (Windows: Microsoft Store; Mac: Download von chatgpt.com/download), öffne sie einmal und wähle darin Codex. Du installierst kein Codex im Terminal und tippst keine Installationsbefehle.',
      terminal: 'Installiere Codex im Terminal mit den Befehlen unten. Im Verbindungsschritt verbindet ein fertiger Befehl es mit FreeLLMAPI.',
      both: 'Installiere die ChatGPT-Desktop-App mit der Schaltfläche unten und Codex im Terminal mit den Befehlen unten. Verbinde FreeLLMAPI dann nur einmal im Verbindungsschritt: Beide lesen dieselbe Einstellungsdatei (~/.codex/config.toml), eine Verbindung schaltet also beide um.',
    },
    installLinuxDesktop: 'Unter Linux bietet diese Anleitung keine ChatGPT-Desktop-App an, hier gibt es also kein Desktop-Codex zu installieren. Nutze stattdessen Codex im Terminal — wähle oben Terminal oder Beides; die Schritte unten zeigen bereits die Terminal-Installation.',
    shared: 'Eine Verbindung für beide: Die Codex-Ansicht in der App und Codex im Terminal auf demselben Computer lesen dieselbe Einstellungsdatei (~/.codex/config.toml). Einmal verbinden, dann die Form nutzen, die du öffnest. War die App während der Einrichtung offen, beende sie ganz und öffne sie neu.',
    wslSplit: 'Windows-Warnung: Die ChatGPT-App liest die Einstellungen in deinem Windows-Home-Ordner, Codex im Terminal in Ubuntu (WSL) hat einen eigenen, getrennten Home-Ordner. Über diese Grenze teilen sie keine Einstellungen, der Verbindungsbefehl muss also am selben Ort laufen wie das Codex, das du nutzt: PowerShell für die App, Ubuntu für Terminal und RedteamAgents. Für Beides unter Windows denselben Befehl einmal an jedem Ort ausführen.',
    gateRedteam: 'Wichtig für den vollen Workflow: RedteamAgents läuft im Terminal, die Desktop-App allein reicht für dieses Ziel also nicht. Behalte die App, wenn sie dir gefällt, installiere unten aber auch Codex im Terminal — das ist die Wahl Beides. Nichts wird doppelt verbunden.',
    gateLinux: 'Unter Linux hat diese Anleitung keine ChatGPT-Desktop-App für dich. Die Schritte unten installieren daher Codex im Terminal.',
    connect: {
      desktop: 'Lasse FreeLLMAPI laufen. Führe dann einmal den einen fertigen Befehl unten aus — das ist der einzige Terminal-Moment auf diesem Desktop-Weg; du installierst und nutzt kein Codex im Terminal. Er schaltet die Codex-Ansicht in der App auf FreeLLMAPI um. Beende danach die ChatGPT-App ganz (nicht nur das Fenster schließen), öffne sie neu und wähle darin Codex.',
      terminal: 'Lasse FreeLLMAPI laufen und führe die Befehle unten in demselben Terminal aus, in dem Codex läuft. Der erste Befehl zeigt die Änderung nur vorab; der zweite macht sie. Starte dann codex und sende eine kleine Testnachricht.',
      both: 'Lasse FreeLLMAPI laufen und führe die Befehle unten einmal aus. Diese eine Verbindung schaltet Codex im Terminal und die Codex-Ansicht in der App um, weil sie dieselbe Einstellungsdatei lesen. Beende danach die ChatGPT-App ganz, öffne sie neu und teste beide Formen mit je einer kleinen Nachricht.',
    },
    setupWrites: 'Du tippst keine Adresse und keinen Schlüssel in die App und stellst im Terminal selbst nichts ein: Der Setup-Befehl schreibt die Einstellungen und speichert deinen einheitlichen Schlüssel selbst in der privaten Datei ~/.codex/.env (nur dein Benutzer kann sie lesen).',
    reopen: 'Ganz beenden und neu öffnen heißt: Die App vollständig schließen, sodass sie nicht mehr läuft, und sie dann neu starten. Nur das Fenster zu schließen kann sie mit den alten Einstellungen weiterlaufen lassen.',
    onlyCodexView: 'Nur die Codex-Ansicht in der App nutzt FreeLLMAPI. Normale ChatGPT-Chats nutzen weiter dein ChatGPT-Konto, eine antwortende normale Unterhaltung beweist also nichts — teste immer in Codex.',
    signInToOpen: 'Die App kann trotzdem eine ChatGPT-Anmeldung nur zum Öffnen verlangen. Diese Anmeldung entscheidet nicht, wohin Codex seine Arbeit sendet; das entscheidet der Verbindungsschritt. Für den FreeLLMAPI-Weg selbst ist kein ChatGPT-Abo nötig.',
    test: {
      desktop: 'Test in der App: Öffne die Codex-Ansicht, starte dort eine neue Codex-Aufgabe und sende eine kleine Nachricht, zum Beispiel: Reply with the word OK. Sie muss antworten.',
      terminal: 'Test im Terminal: Starte codex und sende eine kleine Nachricht, zum Beispiel: Reply with the word OK. Es muss antworten.',
      both: 'Teste beides: eine kleine Nachricht in Codex im Terminal und eine kleine Nachricht in der Codex-Ansicht der App (nach ganzem Beenden und Neuöffnen). Beide müssen antworten.',
    },
    logsProof: 'Beweis, dass es wirklich FreeLLMAPI genutzt hat: Öffne das FreeLLMAPI-Dashboard und sieh in Logs nach — deine Testanfrage muss dort mit echtem Anbieter und Modell stehen. Kein neuer Logs-Eintrag heißt, der Test ging nicht über FreeLLMAPI.',
    launchTemp: 'Vorübergehender Versuch ohne Einstellungsänderung (nur Terminal): npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY startet Codex im Terminal nur für diese eine Sitzung über FreeLLMAPI und schreibt keine Einstellungen. Die Desktop-App schaltet es nicht um.',
    launchTempBody: 'Optionaler vorübergehender Versuch (nur Terminal, fortgeschritten): Der auskommentierte launch-codex-Befehl im Codeblock unten startet Codex im Terminal nur für diese eine Sitzung über FreeLLMAPI und schreibt keine Einstellungen. Du brauchst ihn nicht, wenn das Setup oben funktioniert hat. Die ausgefüllte Adresse gehört nur in diesen Befehl — tippe sie nirgends sonst ein.',
    fallback401: 'Antwortet Codex mit Fehler 401 (Schlüssel nicht angenommen): Stelle zuerst sicher, dass FreeLLMAPI läuft und du deinen echten einheitlichen Schlüssel kopiert hast. Schlägt es weiter fehl, öffne die Datei {envPath} in deinem Home-Ordner und prüfe, dass sie genau diese Zeile enthält, mit deinem echten einheitlichen Schlüssel statt YOUR_UNIFIED_KEY: {envLine} — der Name vor = muss genau mit dem env_key-Namen in ~/.codex/config.toml übereinstimmen. Speichern, App ganz beenden und neu öffnen (oder codex neu starten) und noch einmal testen. Teile diese Datei oder den Schlüssel nie mit jemandem.',
    undo: 'Zurück zu deinem eigenen ChatGPT-Konto: Öffne im FreeLLMAPI-Dashboard Agents, wähle Codex und klicke Undo — oder führe den Undo-Befehl unten aus. Beende danach die ChatGPT-App ganz und öffne sie neu. Weil App und Terminal die Einstellungen teilen, schaltet Undo beide zurück. Melde dich danach wieder mit deinem eigenen Konto an, wenn Codex fragt.',
    imageLimit: 'Bilder: Verlasse dich auf dem FreeLLMAPI-Weg nicht darauf, dass Codex angehängte Bilder oder Screenshots liest — das freie Modell dahinter kann Bilder ablehnen oder ignorieren. Beschreibe das Problem in Text oder gib Dateipfade an; nutze den Weg mit eigenem Konto, wenn du wirklich Bildeingabe brauchst.',
    own: {
      desktop: 'Mit eigenem Konto brauchst du keinen Verbindungsbefehl: Öffne die ChatGPT-App, melde dich mit deinem ChatGPT-Konto an, wähle darin Codex und sende eine kleine Testnachricht.',
      terminal: 'Melde dich im Terminal mit den Befehlen unten an: codex login öffnet den Browser für dein ChatGPT-Konto. In der Desktop-App angemeldet zu sein meldet Codex im Terminal nicht an, und umgekehrt.',
      both: 'Melde dich zweimal an, einmal in jeder Form: in der ChatGPT-App für die Codex-Ansicht und mit codex login im Terminal. Die beiden Anmeldungen sind getrennt; eine deckt die andere nicht ab. Teste beide mit je einer kleinen Nachricht.',
    },
    ownInstall: {
      desktop: 'Installiere die ChatGPT-Desktop-App wie ein normales Programm mit der Schaltfläche unten (Windows: Microsoft Store; Mac: Download von chatgpt.com/download), öffne sie einmal und wähle darin Codex. Es gibt keinen separaten Codex-Download.',
      terminal: 'Installiere Codex im Terminal mit den Befehlen unten und melde dich im nächsten Schritt mit deinem ChatGPT-Konto an.',
      both: 'Installiere die ChatGPT-Desktop-App mit der Schaltfläche unten und Codex im Terminal mit den Befehlen unten und melde dich im nächsten Schritt in jeder Form getrennt an.',
    },
    checkInstall: {
      desktop: ['Die ChatGPT-App öffnet sich und du kannst darin Codex wählen.', 'Falscher Download? Nutze die Schaltfläche oben (Windows: Microsoft Store; Mac: chatgpt.com/download). Einen separaten Codex-Download gibt es nicht. Verlangt die App eine Anmeldung nur zum Öffnen, ist das normal.'],
      terminal: ['codex --version zeigt eine Versionsnummer.', '„command not found“: Neues Terminal öffnen und erneut versuchen; schlägt es weiter fehl, den Installer oben im selben Terminal erneut ausführen.'],
      both: ['Die App öffnet sich mit Codex darin, und codex --version zeigt eine Version.', 'Nur die fehlschlagende Hälfte reparieren: App = Download-Schaltfläche oben; Terminal = neues Terminalfenster, dann Installer erneut.'],
    },
    checkConnect: ['Dein kleiner Codex-Test antwortet, und FreeLLMAPI Dashboard > Logs zeigt diese Anfrage mit echtem Anbieter und Modell.', 'Kein Logs-Eintrag: Du hast einen normalen ChatGPT-Chat getestet, oder die App wurde nicht ganz beendet und neu geöffnet. Fehler 401: die 401-Korrektur in diesem Schritt nutzen. FreeLLMAPI läuft nicht? Zuerst starten, dann erneut testen.'],
    checkOwn: ['Codex antwortet auf deine kleine Testnachricht in der gewählten Form (App, Terminal oder beides).', 'App-Anmeldung meldet das Terminal nicht an: dort codex login ausführen. Terminal-Anmeldung öffnet die App nicht: in der App anmelden. Terminal-Status mit codex login status prüfen.'],
    checkOwnDesktop: ['Codex in der ChatGPT-App antwortet auf deine kleine Testnachricht.', 'Melde dich in der ChatGPT-App ab und mit deinem ChatGPT-Konto wieder an, wähle darin Codex und teste in einer neuen Codex-Aufgabe.'],
    code: {
      oneTime: 'EINMALIGER SETUP-BEFEHL für die Desktop-App — in {where} einfügen, Enter drücken und warten, bis er fertig ist. Das ist der einzige Befehl auf dem Desktop-Weg; er installiert kein Codex im Terminal.',
      dryRunOptional: 'Optionale sichere Vorschau zuerst (zeigt, was sich ändern würde, ändert nichts). Nur selbst tippen, wenn du die Vorschau willst:',
      replaceKey: 'In {where} einfügen. YOUR_UNIFIED_KEY durch deinen echten einheitlichen Schlüssel aus FreeLLMAPI Dashboard > Keys ersetzen. Die Adresse ist schon eingetragen — nicht ändern.',
      nodeNeeded: 'Wird npx nicht gefunden, Node.js LTS von nodejs.org installieren, ein neues {whereWindow}-Fenster öffnen und den Befehl erneut einfügen.',
      expectedDesktop: 'Erwartet: Er endet ohne Fehler. Dann ChatGPT-App ganz beenden, neu öffnen, darin Codex wählen und eine kleine Testnachricht senden. Beweis: FreeLLMAPI Dashboard > Logs zeigt die Anfrage.',
      expectedTerminal: 'Erwartet: Setup endet ohne Fehler, doctor meldet die Verbindung, und codex startet. Eine kleine Testnachricht senden. Beweis: FreeLLMAPI Dashboard > Logs zeigt die Anfrage.',
      undo: 'Codex auf das eigene Konto zurückschalten. Einfacher ohne Befehl: FreeLLMAPI-Dashboard > Agents > Codex > Undo. Oder dies in {where} einfügen:',
      winBoth: 'Windows, Wahl Beides: Danach denselben Befehl einmal auch in PowerShell ausführen, damit auch die App-Seite umgeschaltet wird:',
      undoLater: 'ERST SPÄTER, wenn du Codex auf dein eigenes Konto zurückschalten willst — jetzt nicht ausführen. Einfacher ohne Befehl: FreeLLMAPI-Dashboard > Agents > Codex > Undo. Oder diesen Befehl ohne das führende # in {where} tippen:',
      undoWinBoth: 'Windows, Wahl Beides: Beim Zurückschalten denselben Befehl ohne das führende # einmal auch in PowerShell ausführen, damit auch die App-Seite zurückgeschaltet wird:',
      ownDesktop: 'Kein Befehl nötig: ChatGPT-App öffnen, mit dem ChatGPT-Konto anmelden, darin Codex wählen und eine kleine Testnachricht senden.',
      ownTerminal: 'In {where} einfügen. Der Browser öffnet sich: mit DEINEM ChatGPT-Konto anmelden. Kein Browser auf diesem Rechner: codex login --device-auth (muss zuerst in deinen ChatGPT-Sicherheitseinstellungen erlaubt werden).',
      installDesktop: 'Kein Installationsbefehl: Download-Schaltfläche oben nutzen, ChatGPT-App wie ein normales Programm installieren, öffnen und darin Codex wählen. Einen separaten Codex-Download gibt es nicht.',
      installTerminal: 'In {where} einfügen. Wird codex danach nicht gefunden, ein NEUES Terminal öffnen und codex --version erneut ausführen. Alternative nur, wenn der Installer fehlschlägt: npm install -g @openai/codex',
      testFirst: 'Zuerst Codex allein testen, vor RedteamAgents, mit einer kleinen Nachricht.',
    },
  },
  fr: {
    q: 'Comment voulez-vous utiliser Codex ?',
    help: 'Codex existe deux fois : dans l’application bureau ChatGPT, où vous cliquez, et comme programme dans le terminal, où vous tapez. Les deux peuvent utiliser FreeLLMAPI.',
    labels: { desktop: 'Codex dans l’application ChatGPT', terminal: 'Codex dans le terminal', both: 'Les deux : application + terminal' },
    descs: { desktop: 'Programme normal avec fenêtres et boutons. Le plus simple à regarder.', terminal: 'Taper des commandes dans une fenêtre texte.', both: 'Installer les deux. Une connexion ci-dessous sert aux deux, rien en double. Sous Linux, ce choix est Codex en terminal seulement.' },
    descBothLinux: 'Sous Linux, Les deux est Codex en terminal seulement dans ce guide : installez Codex dans le terminal ci-dessous. Aucune deuxième forme n’est installée.',
    download: 'Télécharger l’application ChatGPT (Codex est dedans)',
    insideApp: 'Il n’y a pas d’application Codex séparée à télécharger ni de formulaire dans l’application où taper une adresse ou une clé. Codex est une vue dans l’application bureau ChatGPT : installez cette application, ouvrez-la et choisissez Codex dedans. La connexion à FreeLLMAPI se fait une fois avec la commande prête de l’étape de connexion ; l’application lit alors le même fichier de réglages (~/.codex/config.toml) que Codex en terminal.',
    install: {
      desktop: 'Installez l’application bureau ChatGPT comme un programme normal avec le bouton ci-dessous (Windows : Microsoft Store ; Mac : téléchargement depuis chatgpt.com/download), ouvrez-la une fois et choisissez Codex dedans. Vous n’installez pas Codex en terminal et ne tapez aucune commande d’installation.',
      terminal: 'Installez Codex dans le terminal avec les commandes ci-dessous. À l’étape de connexion, une commande prête le relie à FreeLLMAPI.',
      both: 'Installez l’application bureau ChatGPT avec le bouton ci-dessous et Codex en terminal avec les commandes ci-dessous. Connectez ensuite FreeLLMAPI une seule fois à l’étape de connexion : les deux lisent le même fichier de réglages (~/.codex/config.toml), une connexion bascule donc les deux.',
    },
    installLinuxDesktop: 'Sous Linux, ce guide ne propose pas d’application bureau ChatGPT, il n’y a donc pas de Codex bureau à installer ici. Utilisez Codex dans le terminal : choisissez « Terminal » ou « Les deux » ci-dessus ; les étapes ci-dessous montrent déjà l’installation terminal.',
    shared: 'Une connexion pour les deux : la vue Codex de l’application et Codex en terminal sur le même ordinateur lisent le même fichier de réglages (~/.codex/config.toml). Connectez une fois, puis utilisez la forme que vous ouvrez. Si l’application était ouverte pendant la configuration, quittez-la complètement et rouvrez-la.',
    wslSplit: 'Avertissement Windows : l’application ChatGPT lit les réglages de votre dossier personnel Windows, tandis que Codex en terminal dans Ubuntu (WSL) a son propre dossier personnel séparé. Ils ne partagent pas les réglages à travers cette frontière, la commande de connexion doit donc tourner au même endroit que le Codex utilisé : PowerShell pour l’application, Ubuntu pour le terminal et RedteamAgents. Pour l’option « Les deux » sous Windows, exécutez la même commande une fois à chaque endroit.',
    gateRedteam: 'Important pour le flux complet : RedteamAgents tourne dans le terminal, l’application bureau seule ne suffit donc pas pour cet objectif. Gardez l’application si elle vous plaît, mais installez aussi Codex en terminal ci-dessous : c’est le choix « Les deux ». Rien n’est connecté deux fois.',
    gateLinux: 'Sous Linux, ce guide n’a pas d’application bureau ChatGPT à vous donner. Les étapes ci-dessous installent donc Codex en terminal.',
    connect: {
      desktop: 'Laissez FreeLLMAPI tourner. Exécutez ensuite une fois l’unique commande prête ci-dessous : c’est le seul moment terminal de ce parcours bureau ; vous n’installez ni n’utilisez Codex en terminal. Elle bascule la vue Codex de l’application vers FreeLLMAPI. Quittez ensuite complètement l’application ChatGPT (pas seulement fermer la fenêtre), rouvrez-la et choisissez Codex dedans.',
      terminal: 'Laissez FreeLLMAPI tourner et exécutez les commandes ci-dessous dans le même terminal que Codex. La première commande montre seulement le changement ; la deuxième le fait. Démarrez ensuite codex et envoyez un petit message de test.',
      both: 'Laissez FreeLLMAPI tourner et exécutez les commandes ci-dessous une fois. Cette unique connexion bascule Codex en terminal et la vue Codex de l’application, car ils lisent le même fichier de réglages. Quittez ensuite complètement l’application ChatGPT, rouvrez-la et testez les deux formes avec un petit message chacune.',
    },
    setupWrites: 'Vous ne tapez aucune adresse ni clé dans l’application et ne réglez rien vous-même dans le terminal : la commande de configuration écrit les réglages et enregistre elle-même votre clé unifiée dans le fichier privé ~/.codex/.env (seul votre utilisateur peut le lire).',
    reopen: 'Quitter complètement et rouvrir signifie : fermer l’application entièrement pour qu’elle ne tourne plus, puis la redémarrer. Fermer seulement la fenêtre peut la laisser tourner avec les anciens réglages.',
    onlyCodexView: 'Seule la vue Codex dans l’application utilise FreeLLMAPI. Les chats ChatGPT normaux utilisent toujours votre compte ChatGPT, un chat normal qui répond ne prouve donc rien : testez toujours dans Codex.',
    signInToOpen: 'L’application peut quand même demander une connexion ChatGPT juste pour s’ouvrir. Cette connexion ne décide pas où Codex envoie son travail ; l’étape de connexion le décide. Aucun abonnement ChatGPT n’est requis pour la route FreeLLMAPI elle-même.',
    test: {
      desktop: 'Test dans l’application : ouvrez la vue Codex, démarrez-y une nouvelle tâche Codex et envoyez un petit message, par exemple : Reply with the word OK. Il doit répondre.',
      terminal: 'Test dans le terminal : démarrez codex et envoyez un petit message, par exemple : Reply with the word OK. Il doit répondre.',
      both: 'Testez les deux : un petit message dans Codex en terminal et un petit message dans la vue Codex de l’application (après l’avoir complètement quittée et rouverte). Les deux doivent répondre.',
    },
    logsProof: 'Preuve qu’il a vraiment utilisé FreeLLMAPI : ouvrez le dashboard FreeLLMAPI et regardez Logs — votre demande de test doit y figurer avec le vrai fournisseur et modèle. Aucune nouvelle entrée Logs signifie que le test n’est pas passé par FreeLLMAPI.',
    launchTemp: 'Essai temporaire sans changer les réglages (terminal seulement) : npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY démarre Codex en terminal via FreeLLMAPI pour cette seule session et n’écrit aucun réglage. Il ne bascule pas l’application bureau.',
    launchTempBody: 'Essai temporaire facultatif (terminal seulement, avancé) : la commande launch-codex en commentaire dans le bloc de code ci-dessous démarre Codex en terminal via FreeLLMAPI pour cette seule session et n’écrit aucun réglage. Vous n’en avez pas besoin si la configuration ci-dessus a fonctionné. L’adresse déjà remplie appartient uniquement à cette commande — ne la tapez nulle part ailleurs.',
    fallback401: 'Si Codex répond par l’erreur 401 (clé non acceptée) : vérifiez d’abord que FreeLLMAPI tourne et que vous avez copié votre vraie clé unifiée. Si cela échoue encore, ouvrez le fichier {envPath} dans votre dossier personnel et vérifiez qu’il contient exactement cette ligne, avec votre vraie clé unifiée au lieu de YOUR_UNIFIED_KEY : {envLine} — le nom avant = doit correspondre exactement au nom env_key dans ~/.codex/config.toml. Enregistrez, quittez complètement et rouvrez l’application (ou redémarrez codex) et testez encore une fois. Ne partagez jamais ce fichier ni cette clé.',
    undo: 'Pour revenir à votre propre compte ChatGPT : dans le dashboard FreeLLMAPI, ouvrez Agents, choisissez Codex et cliquez Undo — ou exécutez la commande d’annulation ci-dessous. Quittez ensuite complètement l’application ChatGPT et rouvrez-la. Comme application et terminal partagent les réglages, l’annulation rebascule les deux. Reconnectez-vous ensuite avec votre compte si Codex le demande.',
    imageLimit: 'Images : sur la route FreeLLMAPI, ne comptez pas sur Codex pour lire les images ou captures jointes — le modèle gratuit derrière peut refuser ou ignorer les images. Décrivez le problème en texte ou donnez des chemins de fichiers ; utilisez la route de votre propre compte si vous avez vraiment besoin d’entrée image.',
    own: {
      desktop: 'Avec votre propre compte, aucune commande de connexion : ouvrez l’application ChatGPT, connectez-vous avec votre compte ChatGPT, choisissez Codex dedans et envoyez un petit message de test.',
      terminal: 'Connectez-vous dans le terminal avec les commandes ci-dessous : codex login ouvre le navigateur pour votre compte ChatGPT. Être connecté à l’application bureau ne connecte pas Codex en terminal, ni l’inverse.',
      both: 'Connectez-vous deux fois, une dans chaque forme : dans l’application ChatGPT pour la vue Codex et avec codex login dans le terminal. Les deux connexions sont séparées ; l’une ne couvre pas l’autre. Testez les deux avec un petit message chacune.',
    },
    ownInstall: {
      desktop: 'Installez l’application bureau ChatGPT comme un programme normal avec le bouton ci-dessous (Windows : Microsoft Store ; Mac : téléchargement depuis chatgpt.com/download), ouvrez-la une fois et choisissez Codex dedans. Il n’y a pas de téléchargement Codex séparé.',
      terminal: 'Installez Codex dans le terminal avec les commandes ci-dessous, puis connectez-vous avec votre compte ChatGPT à l’étape suivante.',
      both: 'Installez l’application bureau ChatGPT avec le bouton ci-dessous et Codex en terminal avec les commandes ci-dessous, puis connectez-vous séparément dans chaque forme à l’étape suivante.',
    },
    checkInstall: {
      desktop: ['L’application ChatGPT s’ouvre et vous pouvez choisir Codex dedans.', 'Mauvais téléchargement ? Utilisez le bouton ci-dessus (Windows : Microsoft Store ; Mac : chatgpt.com/download). Il n’y a pas de téléchargement Codex séparé. Si l’application demande une connexion juste pour s’ouvrir, c’est normal.'],
      terminal: ['codex --version affiche un numéro de version.', '« command not found » : ouvrez un nouveau terminal et réessayez ; si cela échoue encore, relancez l’installateur ci-dessus dans le même terminal.'],
      both: ['L’application s’ouvre avec Codex dedans et codex --version affiche une version.', 'Réparez seulement la moitié qui échoue : application = bouton de téléchargement ci-dessus ; terminal = nouvelle fenêtre terminal, puis installateur à nouveau.'],
    },
    checkConnect: ['Votre petit test Codex répond et FreeLLMAPI Dashboard > Logs montre cette demande avec le vrai fournisseur et modèle.', 'Aucune entrée Logs : vous avez testé un chat ChatGPT normal, ou l’application n’a pas été complètement quittée et rouverte. Erreur 401 : utilisez la correction 401 de cette étape. FreeLLMAPI ne tourne pas ? Démarrez-le d’abord, puis testez à nouveau.'],
    checkOwn: ['Codex répond à votre petit message de test dans la forme choisie (application, terminal ou les deux).', 'La connexion application ne connecte pas le terminal : exécutez-y codex login. La connexion terminal n’ouvre pas l’application : connectez-vous dans l’application. Vérifiez l’état terminal avec codex login status.'],
    checkOwnDesktop: ['Codex dans l’application ChatGPT répond à votre petit message de test.', 'Déconnectez-vous et reconnectez-vous dans l’application ChatGPT avec votre compte, choisissez Codex dedans et testez dans une nouvelle tâche Codex.'],
    code: {
      oneTime: 'COMMANDE DE CONFIGURATION UNIQUE pour l’application bureau — collez-la dans {where}, appuyez sur Entrée et attendez la fin. C’est la seule commande du parcours bureau ; elle n’installe pas Codex en terminal.',
      dryRunOptional: 'Aperçu sûr facultatif d’abord (montre ce qui changerait, ne change rien). Tapez-le vous-même seulement si vous voulez l’aperçu :',
      replaceKey: 'Collez dans {where}. Remplacez YOUR_UNIFIED_KEY par votre vraie clé unifiée de FreeLLMAPI Dashboard > Keys. L’adresse est déjà remplie — ne la changez pas.',
      nodeNeeded: 'Si npx est introuvable, installez Node.js LTS depuis nodejs.org, ouvrez une nouvelle fenêtre {whereWindow} et collez à nouveau la commande.',
      expectedDesktop: 'Attendu : elle se termine sans erreur. Quittez ensuite complètement l’application ChatGPT, rouvrez-la, choisissez Codex dedans et envoyez un petit message de test. Preuve : FreeLLMAPI Dashboard > Logs montre la demande.',
      expectedTerminal: 'Attendu : la configuration se termine sans erreur, doctor signale la connexion et codex démarre. Envoyez un petit message de test. Preuve : FreeLLMAPI Dashboard > Logs montre la demande.',
      undo: 'Rebasculer Codex vers votre propre compte. Plus simple sans commande : dashboard FreeLLMAPI > Agents > Codex > Undo. Ou collez ceci dans {where} :',
      winBoth: 'Windows, choix « Les deux » : exécutez ensuite la même commande une fois aussi dans PowerShell, pour basculer aussi le côté application :',
      undoLater: 'SEULEMENT PLUS TARD, si vous voulez rebasculer Codex vers votre propre compte — ne l’exécutez pas maintenant. Plus simple sans commande : dashboard FreeLLMAPI > Agents > Codex > Undo. Ou tapez cette commande sans le # initial dans {where} :',
      undoWinBoth: 'Windows, choix « Les deux » : lors de l’annulation, exécutez aussi la même commande sans le # initial une fois dans PowerShell, pour rebasculer aussi le côté application :',
      ownDesktop: 'Aucune commande nécessaire : ouvrez l’application ChatGPT, connectez-vous avec votre compte ChatGPT, choisissez Codex dedans et envoyez un petit message de test.',
      ownTerminal: 'Collez dans {where}. Le navigateur s’ouvre : connectez-vous avec VOTRE compte ChatGPT. Pas de navigateur sur cette machine : codex login --device-auth (cela doit d’abord être autorisé dans les réglages de sécurité de votre ChatGPT).',
      installDesktop: 'Aucune commande d’installation : utilisez le bouton de téléchargement ci-dessus, installez l’application ChatGPT comme un programme normal, ouvrez-la et choisissez Codex dedans. Il n’y a pas de téléchargement Codex séparé.',
      installTerminal: 'Collez dans {where}. Si codex reste introuvable, ouvrez un NOUVEAU terminal et relancez codex --version. Alternative seulement si l’installateur échoue : npm install -g @openai/codex',
      testFirst: 'Testez d’abord Codex seul, avant RedteamAgents, avec un petit message.',
    },
  },
  pt: {
    q: 'Como quer usar o Codex?',
    help: 'O Codex existe duas vezes: dentro da app desktop do ChatGPT, onde clica, e como programa no terminal, onde escreve. Ambas podem usar o FreeLLMAPI.',
    labels: { desktop: 'Codex na app do ChatGPT', terminal: 'Codex no Terminal', both: 'Ambas: app + Terminal' },
    descs: { desktop: 'Programa normal com janelas e botões. O mais fácil de ver.', terminal: 'Escrever comandos numa janela de texto.', both: 'Instalar ambas. Uma ligação abaixo serve as duas — nada duas vezes. No Linux, esta escolha é só Codex no terminal.' },
    descBothLinux: 'No Linux, Ambas é só Codex no terminal neste guia: instale o Codex no terminal abaixo. Não se instala uma segunda forma.',
    download: 'Transferir a app do ChatGPT (o Codex está dentro dela)',
    insideApp: 'Não há uma app Codex separada para transferir nem um formulário na app onde escreva um endereço ou chave. O Codex é uma vista dentro da app desktop do ChatGPT: instale essa app, abra-a e escolha Codex dentro dela. A ligação ao FreeLLMAPI faz-se uma vez com o comando pronto do passo de ligação — a app lê então o mesmo ficheiro de definições (~/.codex/config.toml) que o Codex no terminal.',
    install: {
      desktop: 'Instale a app desktop do ChatGPT como um programa normal com o botão abaixo (Windows: Microsoft Store; Mac: transferência de chatgpt.com/download), abra-a uma vez e escolha Codex dentro dela. Não instala o Codex no terminal nem escreve comandos de instalação.',
      terminal: 'Instale o Codex no terminal com os comandos abaixo. No passo de ligação, um comando pronto liga-o ao FreeLLMAPI.',
      both: 'Instale a app desktop do ChatGPT com o botão abaixo e o Codex no terminal com os comandos abaixo. Depois ligue o FreeLLMAPI só uma vez no passo de ligação: ambas leem o mesmo ficheiro de definições (~/.codex/config.toml), por isso uma ligação muda as duas.',
    },
    installLinuxDesktop: 'No Linux este guia não oferece uma app desktop do ChatGPT, por isso aqui não há Codex desktop para instalar. Use o Codex no terminal — escolha Terminal ou Ambas acima; os passos abaixo já mostram a instalação no terminal.',
    shared: 'Uma ligação para ambas: a vista Codex da app e o Codex no terminal no mesmo computador leem o mesmo ficheiro de definições (~/.codex/config.toml). Ligue uma vez e use a forma que abrir. Se a app estava aberta durante a configuração, feche-a totalmente e reabra-a.',
    wslSplit: 'Aviso Windows: a app do ChatGPT lê as definições da sua pasta pessoal do Windows, enquanto o Codex no terminal dentro do Ubuntu (WSL) tem a sua própria pasta pessoal separada. Não partilham definições através dessa fronteira, por isso o comando de ligação tem de correr no mesmo sítio que o Codex que usa: PowerShell para a app, Ubuntu para terminal e RedteamAgents. Para Ambas no Windows, execute o mesmo comando uma vez em cada sítio.',
    gateRedteam: 'Importante para o fluxo completo: o RedteamAgents corre no terminal, por isso a app desktop sozinha não chega para este objetivo. Fique com a app se gostar dela, mas instale também o Codex no terminal abaixo — é a escolha Ambas. Nada é ligado duas vezes.',
    gateLinux: 'No Linux este guia não tem uma app desktop do ChatGPT para lhe dar. Os passos abaixo instalam por isso o Codex no terminal.',
    connect: {
      desktop: 'Deixe o FreeLLMAPI a funcionar. Depois execute uma vez o único comando pronto abaixo — é o único momento de terminal neste caminho desktop; não instala nem usa o Codex no terminal. Muda a vista Codex da app para o FreeLLMAPI. Depois feche totalmente a app do ChatGPT (não só a janela), reabra-a e escolha Codex dentro dela.',
      terminal: 'Deixe o FreeLLMAPI a funcionar e execute os comandos abaixo no mesmo terminal onde o Codex corre. O primeiro comando só mostra a alteração; o segundo faz-a. Depois inicie codex e envie uma mensagem de teste pequena.',
      both: 'Deixe o FreeLLMAPI a funcionar e execute os comandos abaixo uma vez. Essa única ligação muda o Codex no terminal e a vista Codex da app, porque leem o mesmo ficheiro de definições. Depois feche totalmente e reabra a app do ChatGPT e teste ambas as formas com uma mensagem pequena cada.',
    },
    setupWrites: 'Não escreve nenhum endereço nem chave na app, nem ajusta nada sozinho no terminal: o comando de configuração escreve as definições e guarda a sua chave unificada no ficheiro privado ~/.codex/.env (só o seu utilizador o pode ler).',
    reopen: 'Fechar totalmente e reabrir significa: fechar a app por completo para já não estar a funcionar e depois iniciá-la outra vez. Fechar só a janela pode deixá-la a funcionar com as definições antigas.',
    onlyCodexView: 'Só a vista Codex dentro da app usa o FreeLLMAPI. Os chats normais do ChatGPT continuam a usar a sua conta ChatGPT, por isso um chat normal a responder não prova nada — teste sempre dentro do Codex.',
    signInToOpen: 'A app pode mesmo assim pedir início de sessão no ChatGPT só para abrir. Esse início de sessão não decide para onde o Codex envia o trabalho; quem decide é o passo de ligação. Para a rota FreeLLMAPI em si não precisa de subscrição ChatGPT.',
    test: {
      desktop: 'Teste na app: abra a vista Codex, inicie lá uma nova tarefa Codex e envie uma mensagem pequena, por exemplo: Reply with the word OK. Tem de responder.',
      terminal: 'Teste no terminal: inicie codex e envie uma mensagem pequena, por exemplo: Reply with the word OK. Tem de responder.',
      both: 'Teste ambas: uma mensagem pequena no Codex no terminal e uma mensagem pequena na vista Codex da app (depois de a fechar totalmente e reabrir). Ambas têm de responder.',
    },
    logsProof: 'Prova de que usou mesmo o FreeLLMAPI: abra o dashboard do FreeLLMAPI e veja Logs — o seu pedido de teste tem de aparecer lá com o fornecedor e modelo reais. Sem uma entrada nova em Logs, o teste não passou pelo FreeLLMAPI.',
    launchTemp: 'Tentativa temporária sem mudar definições (só terminal): npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY inicia o Codex no terminal através do FreeLLMAPI só para essa sessão e não escreve definições. Não muda a app desktop.',
    launchTempBody: 'Tentativa temporária opcional (só terminal, avançado): o comando launch-codex comentado no bloco de código abaixo inicia o Codex no terminal através do FreeLLMAPI só para essa sessão e não escreve definições. Não precisa dele se a configuração acima funcionou. O endereço já preenchido pertence só a esse comando — não o escreva em mais lado nenhum.',
    fallback401: 'Se o Codex responder com erro 401 (chave não aceite): primeiro confirme que o FreeLLMAPI está a funcionar e que copiou a sua chave unificada real. Se continuar a falhar, abra o ficheiro {envPath} na sua pasta pessoal e confirme que contém exatamente esta linha, com a sua chave unificada real em vez de YOUR_UNIFIED_KEY: {envLine} — o nome antes de = tem de coincidir exatamente com o nome env_key em ~/.codex/config.toml. Guarde, feche totalmente e reabra a app (ou inicie codex outra vez) e teste mais uma vez. Nunca partilhe este ficheiro nem a chave com ninguém.',
    undo: 'Para voltar à sua própria conta ChatGPT: no dashboard do FreeLLMAPI abra Agents, escolha Codex e clique Undo — ou execute o comando de anular abaixo. Depois feche totalmente e reabra a app do ChatGPT. Como app e terminal partilham as definições, anular volta a mudar ambas. Depois inicie sessão com a sua conta outra vez se o Codex pedir.',
    imageLimit: 'Imagens: na rota FreeLLMAPI não conte com o Codex a ler fotografias ou capturas que anexe — o modelo gratuito por trás pode rejeitar ou ignorar imagens. Descreva o problema em texto ou dê caminhos de ficheiros; use a rota da sua própria conta se precisar mesmo de entrada de imagens.',
    own: {
      desktop: 'Com a sua própria conta não precisa de comando de ligação: abra a app do ChatGPT, inicie sessão com a sua conta ChatGPT, escolha Codex dentro dela e envie uma mensagem de teste pequena.',
      terminal: 'Inicie sessão no terminal com os comandos abaixo: codex login abre o navegador para a sua conta ChatGPT. Iniciar sessão na app desktop não inicia sessão no Codex no terminal, nem o contrário.',
      both: 'Inicie sessão duas vezes, uma em cada forma: na app do ChatGPT para a vista Codex e com codex login no terminal. Os dois inícios de sessão são separados; um não cobre o outro. Teste ambas com uma mensagem pequena cada.',
    },
    ownInstall: {
      desktop: 'Instale a app desktop do ChatGPT como um programa normal com o botão abaixo (Windows: Microsoft Store; Mac: transferência de chatgpt.com/download), abra-a uma vez e escolha Codex dentro dela. Não há uma transferência separada do Codex.',
      terminal: 'Instale o Codex no terminal com os comandos abaixo e inicie sessão com a sua conta ChatGPT no passo seguinte.',
      both: 'Instale a app desktop do ChatGPT com o botão abaixo e o Codex de terminal com os comandos abaixo, e inicie sessão separadamente em cada forma no passo seguinte.',
    },
    checkInstall: {
      desktop: ['A app do ChatGPT abre e consegue escolher Codex dentro dela.', 'Transferência errada? Use o botão acima (Windows: Microsoft Store; Mac: chatgpt.com/download). Não há transferência separada do Codex. Se a app pedir início de sessão só para abrir, é normal.'],
      terminal: ['codex --version mostra um número de versão.', '“command not found”: abra um terminal novo e tente outra vez; se continuar a falhar, execute o instalador acima outra vez no mesmo terminal.'],
      both: ['A app abre com o Codex dentro e codex --version mostra uma versão.', 'Corrija só a metade que falha: app = botão de transferência acima; terminal = janela de terminal nova e depois o instalador outra vez.'],
    },
    checkConnect: ['O seu teste pequeno do Codex responde e FreeLLMAPI Dashboard > Logs mostra esse pedido com o fornecedor e modelo reais.', 'Sem entrada em Logs: testou um chat normal do ChatGPT, ou a app não foi fechada totalmente e reaberta. Erro 401: use a correção 401 deste passo. O FreeLLMAPI não está a funcionar? Inicie-o primeiro e teste outra vez.'],
    checkOwn: ['O Codex responde à sua mensagem de teste pequena na forma escolhida (app, terminal ou ambas).', 'O início de sessão da app não inicia sessão no terminal: execute codex login lá. O início de sessão no terminal não abre a app: inicie sessão dentro da app. Verifique o estado do terminal com codex login status.'],
    checkOwnDesktop: ['O Codex dentro da app do ChatGPT responde à sua mensagem de teste pequena.', 'Termine sessão e inicie sessão outra vez dentro da app do ChatGPT com a sua conta, escolha Codex dentro dela e teste numa tarefa nova do Codex.'],
    code: {
      oneTime: 'COMANDO DE CONFIGURAÇÃO ÚNICO para a app desktop — cole no {where}, prima Enter e espere até terminar. É o único comando do caminho desktop; não instala o Codex no terminal.',
      dryRunOptional: 'Pré-visualização segura opcional primeiro (mostra o que mudaria, não muda nada). Escreva-a só se quiser a pré-visualização:',
      replaceKey: 'Cole no {where}. Substitua YOUR_UNIFIED_KEY pela sua chave unificada real de FreeLLMAPI Dashboard > Keys. O endereço já está preenchido — não o mude.',
      nodeNeeded: 'Se o npx não for encontrado, instale o Node.js LTS de nodejs.org, abra uma nova janela {whereWindow} e cole o comando outra vez.',
      expectedDesktop: 'Esperado: termina sem erro. Depois feche totalmente a app do ChatGPT, reabra-a, escolha Codex dentro dela e envie uma mensagem de teste pequena. Prova: FreeLLMAPI Dashboard > Logs mostra o pedido.',
      expectedTerminal: 'Esperado: a configuração termina sem erro, o doctor indica a ligação e o codex inicia. Envie uma mensagem de teste pequena. Prova: FreeLLMAPI Dashboard > Logs mostra o pedido.',
      undo: 'Voltar o Codex à sua própria conta. Mais fácil sem comando: dashboard do FreeLLMAPI > Agents > Codex > Undo. Ou cole isto no {where}:',
      winBoth: 'Windows, escolha Ambas: depois execute o mesmo comando uma vez também no PowerShell, para mudar também o lado da app:',
      undoLater: 'SÓ MAIS TARDE, se quiser voltar o Codex à sua própria conta — não o execute agora. Mais fácil sem comando: dashboard do FreeLLMAPI > Agents > Codex > Undo. Ou escreva este comando sem o # inicial no {where}:',
      undoWinBoth: 'Windows, escolha Ambas: ao anular, execute também o mesmo comando sem o # inicial uma vez no PowerShell, para o lado da app também voltar:',
      ownDesktop: 'Não é preciso comando: abra a app do ChatGPT, inicie sessão com a sua conta ChatGPT, escolha Codex dentro dela e envie uma mensagem de teste pequena.',
      ownTerminal: 'Cole no {where}. O navegador abre: inicie sessão com a SUA conta ChatGPT. Sem navegador nesta máquina: codex login --device-auth (tem de ser primeiro permitido nas definições de segurança do seu ChatGPT).',
      installDesktop: 'Sem comando de instalação: use o botão de transferência acima, instale a app do ChatGPT como um programa normal, abra-a e escolha Codex dentro dela. Não há transferência separada do Codex.',
      installTerminal: 'Cole no {where}. Se depois o codex não for encontrado, abra um terminal NOVO e execute codex --version outra vez. Alternativa só se o instalador falhar: npm install -g @openai/codex',
      testFirst: 'Teste primeiro o Codex sozinho, antes do RedteamAgents, com uma mensagem pequena.',
    },
  },
  ja: {
    q: 'Codex をどう使いますか？',
    help: 'Codex は2つあります。クリックする ChatGPT デスクトップアプリの中と、入力するターミナルのプログラムです。どちらも FreeLLMAPI を使えます。',
    labels: { desktop: 'ChatGPT アプリ内の Codex', terminal: 'ターミナルの Codex', both: '両方：アプリ + ターミナル' },
    descs: { desktop: 'ウィンドウとボタンの通常プログラム。最も見やすいです。', terminal: 'テキストウィンドウでコマンドを入力。', both: '両方インストール。下の接続1回で両方に効きます。2回は不要です。Linux では、この選択はターミナルの Codex のみです。' },
    descBothLinux: 'Linux では、このガイドの「両方」はターミナルの Codex のみです。下でターミナルの Codex をインストールしてください。2つ目の形式はインストールされません。',
    download: 'ChatGPT アプリをダウンロード（Codex はその中）',
    insideApp: '別にダウンロードする Codex アプリはなく、アプリ内でアドレスやキーを入力する設定フォームもありません。Codex は ChatGPT デスクトップアプリの中のビューです。そのアプリをインストールして開き、中で Codex を選んでください。FreeLLMAPI への接続は、接続ステップの用意されたコマンドで1回だけ行います。アプリはその後、ターミナルの Codex と同じ設定ファイル（~/.codex/config.toml）を読みます。',
    install: {
      desktop: '下のボタンで ChatGPT デスクトップアプリを通常プログラムとしてインストールし（Windows：Microsoft Store、Mac：chatgpt.com/download からダウンロード）、1回開いて中で Codex を選んでください。ターミナルの Codex はインストールせず、インストールコマンドも入力しません。',
      terminal: '下のコマンドでターミナルに Codex をインストールしてください。接続ステップで用意されたコマンド1つが FreeLLMAPI に接続します。',
      both: '下のボタンで ChatGPT デスクトップアプリを、下のコマンドでターミナルの Codex をインストールしてください。その後、接続ステップで FreeLLMAPI に1回だけ接続します。両方が同じ設定ファイル（~/.codex/config.toml）を読むため、接続1回で両方が切り替わります。',
    },
    installLinuxDesktop: 'Linux ではこのガイドは ChatGPT デスクトップアプリを提供しないため、ここにインストールするデスクトップ Codex はありません。代わりにターミナルの Codex を使ってください。上でターミナルか両方を選んでください。下のステップはすでにターミナルインストールを示しています。',
    shared: '両方に接続は1回です。アプリの Codex ビューとターミナルの Codex は、同じコンピューターでは同じ設定ファイル（~/.codex/config.toml）を読みます。1回接続すれば、開いた形式をそのまま使えます。設定中にアプリが開いていた場合は、完全に終了して開き直してください。',
    wslSplit: 'Windows の警告：ChatGPT アプリは Windows のホームフォルダーの設定を読み、Ubuntu（WSL）内のターミナル Codex は別のホームフォルダーを持ちます。その境界を越えて設定は共有されません。そのため接続コマンドは、使う Codex と同じ場所で実行しなければなりません。アプリ用は PowerShell、ターミナルと RedteamAgents 用は Ubuntu です。Windows で両方の場合は、同じコマンドを各場所で1回ずつ実行してください。',
    gateRedteam: '全ワークフローで重要です。RedteamAgents はターミナルで動くため、デスクトップアプリだけではこの目標には足りません。アプリが気に入れば残してよいですが、下でターミナルの Codex もインストールしてください。それが「両方」の選択です。接続を2回することはありません。',
    gateLinux: 'Linux ではこのガイドに渡せる ChatGPT デスクトップアプリがありません。そのため下のステップはターミナルの Codex をインストールします。',
    connect: {
      desktop: 'FreeLLMAPI を動かしたままにしてください。次に下の用意されたコマンドを1回だけ実行してください。これがこのデスクトップ経路で唯一のターミナル作業です。ターミナルの Codex をインストールしたり使ったりはしません。アプリの Codex ビューを FreeLLMAPI に切り替えます。その後 ChatGPT アプリを完全に終了し（ウィンドウを閉じるだけではなく）、開き直して中で Codex を選んでください。',
      terminal: 'FreeLLMAPI を動かしたまま、Codex が動く同じターミナルで下のコマンドを実行してください。最初のコマンドは変更を表示するだけ、2番目が実際に変更します。その後 codex を起動して小さいテストメッセージを1つ送ってください。',
      both: 'FreeLLMAPI を動かしたまま、下のコマンドを1回実行してください。その接続1回でターミナルの Codex とアプリの Codex ビューの両方が切り替わります。同じ設定ファイルを読むためです。その後 ChatGPT アプリを完全に終了して開き直し、両形式を小さいメッセージ1つずつでテストしてください。',
    },
    setupWrites: 'アプリにアドレスやキーを入力することはなく、ターミナルで自分で設定することもありません。設定コマンドが設定を書き、統一キーをプライベートファイル ~/.codex/.env に自分で保存します（あなたのユーザーだけが読めます）。',
    reopen: '完全に終了して開き直すとは、アプリを完全に閉じて動いていない状態にし、その後再び起動することです。ウィンドウを閉じるだけでは、古い設定のまま動き続けることがあります。',
    onlyCodexView: 'FreeLLMAPI を使うのはアプリ内の Codex ビューだけです。通常の ChatGPT チャットは今もあなたの ChatGPT アカウントを使うため、通常チャットが答えても証明にはなりません。必ず Codex の中でテストしてください。',
    signInToOpen: 'アプリを開くだけで ChatGPT サインインを求められることがあります。そのサインインは Codex の作業先を決めません。決めるのは接続ステップです。FreeLLMAPI 経路自体に ChatGPT サブスクリプションは不要です。',
    test: {
      desktop: 'アプリでテスト：Codex ビューを開き、そこで新しい Codex タスクを開始して小さいメッセージを1つ送ってください。例：Reply with the word OK。答えなければなりません。',
      terminal: 'ターミナルでテスト：codex を起動して小さいメッセージを1つ送ってください。例：Reply with the word OK。答えなければなりません。',
      both: '両方テスト：ターミナルの Codex で小さいメッセージ1つ、アプリの Codex ビューで小さいメッセージ1つ（完全に終了して開き直した後）。両方が答えなければなりません。',
    },
    logsProof: '本当に FreeLLMAPI を使った証明：FreeLLMAPI ダッシュボードを開いて Logs を見てください。テストリクエストが実際のプロバイダーとモデル付きでそこに表示されなければなりません。新しい Logs 項目がなければ、テストは FreeLLMAPI を通っていません。',
    launchTemp: '設定を変えない一時的な試行（ターミナルのみ）：npx freellmapi launch-codex --url {url} --api-key YOUR_UNIFIED_KEY は、そのセッションだけターミナルの Codex を FreeLLMAPI 経由で起動し、設定を書きません。デスクトップアプリは切り替えません。',
    launchTempBody: '任意の一時的な試行（ターミナルのみ、上級者向け）：下のコードブロックでコメントになっている launch-codex コマンドは、そのセッションだけターミナルの Codex を FreeLLMAPI 経由で起動し、設定を書きません。上の設定が動いたなら不要です。入力済みのアドレスはそのコマンドの中だけのものです。他のどこにも入力しないでください。',
    fallback401: 'Codex がエラー 401（キー不受理）を返した場合：まず FreeLLMAPI が動いていることと、実際の統一キーをコピーしたことを確認してください。それでも失敗する場合は、ホームフォルダーのファイル {envPath} を開き、YOUR_UNIFIED_KEY の代わりに実際の統一キーを入れた、正確にこの行が含まれているか確認してください：{envLine} — = の前の名前は ~/.codex/config.toml の env_key 名と正確に一致しなければなりません。保存し、アプリを完全に終了して開き直す（または codex を再起動する）して、もう1回テストしてください。このファイルやキーを誰にも共有しないでください。',
    undo: '自分の ChatGPT アカウントに戻す方法：FreeLLMAPI ダッシュボードで Agents を開き、Codex を選んで Undo をクリックするか、下の取り消しコマンドを実行してください。その後 ChatGPT アプリを完全に終了して開き直してください。アプリとターミナルは設定を共有するため、取り消しで両方が戻ります。その後 Codex が求めたら自分のアカウントで再びサインインしてください。',
    imageLimit: '画像：FreeLLMAPI 経路では、添付した写真やスクリーンショットを Codex が読むことに頼らないでください。背後の無料モデルが画像を拒否または無視することがあります。問題をテキストで説明するかファイルパスをください。本当に画像入力が必要なら自分のアカウント経路を使ってください。',
    own: {
      desktop: '自分のアカウントでは接続コマンドは不要です。ChatGPT アプリを開き、ChatGPT アカウントでサインインし、中で Codex を選んで小さいテストメッセージを1つ送ってください。アプリにターミナルのログインコマンドは不要です。',
      terminal: '下のコマンドでターミナルでサインインしてください。codex login が ChatGPT アカウント用にブラウザーを開きます。デスクトップアプリにサインインしてもターミナルの Codex にはサインインされず、逆も同じです。',
      both: '2回サインインしてください。各形式で1回ずつです。Codex ビュー用に ChatGPT アプリで、ターミナルでは codex login で。2つのサインインは別々で、一方が他方をカバーしません。両方を小さいメッセージ1つずつでテストしてください。',
    },
    ownInstall: {
      desktop: '下のボタンで ChatGPT デスクトップアプリを通常のプログラムとしてインストールし（Windows：Microsoft Store、Mac：chatgpt.com/download からダウンロード）、一度開いて中で Codex を選んでください。Codex だけの別ダウンロードはありません。',
      terminal: '下のコマンドでターミナルに Codex をインストールし、次のステップで ChatGPT アカウントにサインインしてください。',
      both: '下のボタンで ChatGPT デスクトップアプリを、下のコマンドでターミナルの Codex をインストールし、次のステップで各形式に別々にサインインしてください。',
    },
    checkInstall: {
      desktop: ['ChatGPT アプリが開き、中で Codex を選べます。', 'ダウンロードが違いますか？上のボタンを使ってください（Windows：Microsoft Store、Mac：chatgpt.com/download）。別の Codex ダウンロードはありません。開くだけでサインインを求められるのは正常です。'],
      terminal: ['codex --version がバージョン番号を表示します。', '「command not found」の場合：新しいターミナルを開いて再試行してください。それでも失敗する場合は、同じターミナルで上のインストーラーを再実行してください。'],
      both: ['アプリが Codex 入りで開き、codex --version がバージョンを表示します。', '失敗する半分だけ直してください。アプリ＝上のダウンロードボタン、ターミナル＝新しいターミナルウィンドウの後インストーラー再実行です。'],
    },
    checkConnect: ['小さい Codex テストが答え、FreeLLMAPI Dashboard > Logs がそのリクエストを実際のプロバイダーとモデル付きで表示します。', 'Logs 項目がない場合：通常の ChatGPT チャットをテストしたか、アプリが完全に終了・再オープンされていません。エラー 401 の場合はこのステップの 401 修正を使ってください。FreeLLMAPI が動いていませんか？先に起動して再テストしてください。'],
    checkOwn: ['選んだ形式（アプリ、ターミナル、または両方）で Codex が小さいテストメッセージに答えます。', 'アプリのサインインはターミナルにサインインしません。そこで codex login を実行してください。ターミナルのサインインはアプリを開きません。アプリ内でサインインしてください。ターミナル状態は codex login status で確認してください。'],
    checkOwnDesktop: ['ChatGPT アプリ内の Codex が小さいテストメッセージに答えます。', 'ChatGPT アプリ内でサインアウトし、ChatGPT アカウントでもう一度サインインして、中で Codex を選び、新しい Codex タスクでテストしてください。'],
    code: {
      oneTime: 'デスクトップアプリ用の一回限りの設定コマンド — {where} に貼り付け、Enter を押し、終わるまで待ってください。これがデスクトップ経路で唯一のコマンドです。ターミナルの Codex はインストールしません。',
      dryRunOptional: '任意の安全なプレビューを先に（何が変わるか表示し、何も変えません）。プレビューが欲しい場合だけ自分で入力してください：',
      replaceKey: '{where} に貼り付けてください。YOUR_UNIFIED_KEY を FreeLLMAPI Dashboard > Keys の実際の統一キーに置き換えてください。アドレスはすでに入っています。変更しないでください。',
      nodeNeeded: 'npx が見つからない場合は nodejs.org から Node.js LTS をインストールし、新しい {whereWindow} ウィンドウを開いてコマンドをもう一度貼り付けてください。',
      expectedDesktop: '期待結果：エラーなく終わります。その後 ChatGPT アプリを完全に終了し、開き直し、中で Codex を選んで小さいテストメッセージを1つ送ってください。証明：FreeLLMAPI Dashboard > Logs がリクエストを表示します。',
      expectedTerminal: '期待結果：設定がエラーなく終わり、doctor が接続を報告し、codex が起動します。小さいテストメッセージを1つ送ってください。証明：FreeLLMAPI Dashboard > Logs がリクエストを表示します。',
      undo: 'Codex を自分のアカウントに戻します。コマンドなしの方が簡単です：FreeLLMAPI ダッシュボード > Agents > Codex > Undo。またはこれを {where} に貼り付けてください：',
      winBoth: 'Windows、「両方」の選択：その後、同じコマンドを PowerShell でも1回実行し、アプリ側も切り替えてください：',
      undoLater: '後で自分のアカウントに戻したいときだけです。今は実行しないでください。コマンドなしの方が簡単です：FreeLLMAPI ダッシュボード > Agents > Codex > Undo。または先頭の # を付けずにこのコマンドを {where} に入力してください：',
      undoWinBoth: 'Windows、「両方」の選択：取り消すときは、先頭の # を付けずに同じコマンドを PowerShell でも1回実行し、アプリ側も戻してください：',
      ownDesktop: 'コマンドは不要です。ChatGPT アプリを開き、ChatGPT アカウントでサインインし、中で Codex を選んで小さいテストメッセージを1つ送ってください。',
      ownTerminal: '{where} に貼り付けてください。ブラウザーが開きます。あなたの ChatGPT アカウントでサインインしてください。このマシンにブラウザーがない場合は codex login --device-auth です（先に ChatGPT のセキュリティ設定で許可しなければなりません）。',
      installDesktop: 'インストールコマンドはありません。上のダウンロードボタンを使い、ChatGPT アプリを通常プログラムとしてインストールし、開いて中で Codex を選んでください。別の Codex ダウンロードはありません。',
      installTerminal: '{where} に貼り付けてください。その後 codex が見つからなければ、新しいターミナルを開いて codex --version を再実行してください。インストーラーが失敗した場合だけの代替：npm install -g @openai/codex',
      testFirst: 'RedteamAgents の前に、まず Codex 単体を小さいメッセージ1つでテストしてください。',
    },
  },
};


export type CodexDistro = 'debian' | 'fedora' | 'arch' | 'other';
type BeginnerText = {
  labelLinux: string; descDesktopLinux: string; distroHelp: string; distroOther: string;
  nodeButton: string; nodeDesktop: string; nodeLinux: string; nodeOther: string;
  tui: string; armTray: string; installWindows: string; installMacos: string; windowsBoth: string;
  finishTitleFree: string; finishTitleOwn: string; finishDoneDesktop: string;
  finishDoneTerminalDesktop: string; finishDoneTerminalDocker: string; finishDoneBoth: string; finishDoneOwn: string;
  finishUpdate: string; finishStopDesktop: string; finishStopTerminalDesktop: string; finishStopTerminalDocker: string; finishStopOwn: string; finishContinue: string;
};
export const CODEX_BEGINNER: Record<Locale, BeginnerText> = {
  en: {
    labelLinux: 'Codex in Terminal (Linux)', descDesktopLinux: 'No ChatGPT desktop app in this guide on Linux: this choice installs terminal Codex.',
    distroHelp: 'Not sure? Open Settings > About, or run cat /etc/os-release in Terminal and read NAME=. Ubuntu, Debian, Mint and Pop!_OS: choose Ubuntu / Debian. Fedora and RHEL-like systems: Fedora. Arch and Manjaro: Arch. Anything else: Other / not sure.',
    distroOther: 'Other / not sure', nodeButton: 'Download Node.js LTS (needed once for the setup command)',
    nodeDesktop: 'Node.js is required for the one setup command below, even though you will use Codex by clicking afterwards. Use the Node.js button in this step first if node --version or npx --version fails, install the LTS version, then open a new command window and continue.',
    nodeLinux: 'Node.js LTS is required for terminal Codex on the FreeLLMAPI route because the connect step uses npx. The install commands below install it for your Linux first; node, npm and npx must all print versions before you continue.',
    nodeOther: 'For Other Linux, install the current Node.js LTS with your package manager or from nodejs.org, then check node --version, npm --version and npx --version. Do not continue until all three print versions.',
    tui: 'First terminal start: Codex may ask whether you trust this folder. Choose trust only for your own project folder whose files you know; do not trust a random downloaded folder. On the own-account route, sign in when Codex asks. On the FreeLLMAPI route, a ChatGPT sign-in prompt is not proof of routing: finish the connect step, test, and check FreeLLMAPI Logs. To leave the Codex text screen, type /quit and press Enter if shown, or press Ctrl+C to interrupt and Ctrl+C again to exit; then you are back at the normal terminal prompt.',
    armTray: 'Linux ARM and tray warning: the FreeLLMAPI desktop files in this guide are for x86_64/amd64 computers. Run uname -m first: if it prints aarch64 or arm64, do not install the .deb/.rpm/AppImage desktop file; choose the Docker route instead. Some Linux desktops, especially GNOME, may show no tray icon: start FreeLLMAPI from the app menu and open its dashboard from the app window instead of hunting for a tray icon.',
    installWindows: 'Windows install: use Microsoft Store, search ChatGPT, check the publisher is OpenAI, then Get/Install and open ChatGPT from the Start menu. Do not install a random ChatGPT .exe from a search ad or unknown site.',
    installMacos: 'Mac install: download the .dmg from the official button, open it, drag ChatGPT into Applications, eject the .dmg, then open ChatGPT from Applications or Launchpad. If Gatekeeper asks, choose Open only for this official download; if blocked, use System Settings > Privacy & Security > Open Anyway. The current app needs macOS 14 or newer.',
    windowsBoth: 'Windows Both is two homes, not one connection: run setup once in Ubuntu for terminal Codex and once in PowerShell for the ChatGPT app side. Do both before the interactive codex test at the end; testing only one side does not prove the other side.',
    finishTitleFree: 'Finished: Codex + FreeLLMAPI', finishTitleOwn: 'Finished: Codex with your own account',
    finishDoneDesktop: 'Done means: after setup you fully quit and reopened ChatGPT, tested inside the Codex view only (not a normal ChatGPT chat), it answered, and FreeLLMAPI Dashboard > Logs shows the request. Every day: start FreeLLMAPI first, then open ChatGPT and choose Codex.',
    finishDoneTerminalDesktop: 'Done means: terminal Codex answered a tiny test and FreeLLMAPI Dashboard > Logs shows the request. Every day: start the FreeLLMAPI desktop app first, open Terminal in your project folder, then run codex.',
    finishDoneTerminalDocker: 'Done means: terminal Codex answered a tiny test and FreeLLMAPI Dashboard > Logs shows the request. Every day: start Docker, start FreeLLMAPI from its folder/dashboard, open Terminal in your project folder, then run codex.',
    finishDoneBoth: 'Done means: both forms answered a tiny test and FreeLLMAPI Dashboard > Logs shows the requests. Every day: start FreeLLMAPI first; for the app, fully quit and reopen ChatGPT if it was open during setup, and test in the Codex view only. On Windows, remember Ubuntu and PowerShell are separate homes.',
    finishDoneOwn: 'Done means: Codex answered a tiny test in the form you chose while signed in to your own account. Every day: open that same form; terminal and app sign-ins are separate.',
    finishUpdate: 'Update Codex/ChatGPT and FreeLLMAPI when they offer updates, then repeat one tiny test and check Logs again on the FreeLLMAPI route.',
    finishStopDesktop: 'Stop: close ChatGPT fully, then quit FreeLLMAPI from its tray/menu-bar icon. Your keys and settings stay saved.',
    finishStopTerminalDesktop: 'Stop: leave Codex with /quit or Ctrl+C, then quit the FreeLLMAPI desktop app from its tray/menu-bar icon.',
    finishStopTerminalDocker: 'Stop: leave Codex with /quit or Ctrl+C, then stop FreeLLMAPI in its Docker folder with docker compose down. Do not delete its data folder or encryption key.',
    finishStopOwn: 'Stop: close the app or leave terminal Codex with /quit or Ctrl+C. Your sign-in stays saved.',
    finishContinue: 'Want the full Project Zero workflow later? Continue from here; keep the same Codex form and FreeLLMAPI route unless the guide tells you to switch.',
  },
  sk: {
    labelLinux: 'Codex v termináli (Linux)', descDesktopLinux: 'Na Linuxe tento návod nemá ChatGPT desktop aplikáciu: táto voľba nainštaluje terminálový Codex.',
    distroHelp: 'Nevieš? Otvor Nastavenia > O systéme, alebo v termináli spusti cat /etc/os-release a prečítaj NAME=. Ubuntu, Debian, Mint a Pop!_OS: vyber Ubuntu / Debian. Fedora a RHEL podobné systémy: Fedora. Arch a Manjaro: Arch. Čokoľvek iné: Iné / neviem.',
    distroOther: 'Iné / neviem', nodeButton: 'Stiahnuť Node.js LTS (treba raz pre nastavovací príkaz)',
    nodeDesktop: 'Node.js je potrebný pre jeden nastavovací príkaz nižšie, aj keď potom budeš Codex používať klikaním. Ak node --version alebo npx --version zlyhá, najprv použi tlačidlo Node.js v tomto kroku, nainštaluj LTS verziu, otvor nové okno príkazov a pokračuj.',
    nodeLinux: 'Node.js LTS je potrebný pre terminálový Codex na ceste FreeLLMAPI, lebo krok pripojenia používa npx. Inštalačné príkazy nižšie ho najprv nainštalujú pre tvoj Linux; node, npm aj npx musia vypísať verzie, až potom pokračuj.',
    nodeOther: 'Pri inom Linuxe nainštaluj aktuálny Node.js LTS správcom balíkov alebo z nodejs.org a potom skontroluj node --version, npm --version a npx --version. Nepokračuj, kým všetky tri nevypíšu verzie.',
    tui: 'Prvé spustenie v termináli: Codex sa môže pýtať, či dôveruješ tomuto priečinku. Dôveru vyber len pre vlastný projektový priečinok, ktorého súbory poznáš; nedôveruj náhodnému stiahnutému priečinku. Na ceste s vlastným účtom sa prihlás, keď to Codex pýta. Na ceste FreeLLMAPI prihlásenie do ChatGPT nie je dôkaz smerovania: dokonči krok pripojenia, otestuj a skontroluj FreeLLMAPI Logs. Z textovej obrazovky Codexu odídeš cez /quit a Enter, ak sa zobrazuje, alebo Ctrl+C na prerušenie a znova Ctrl+C na ukončenie; potom si späť v normálnom termináli.',
    armTray: 'Upozornenie Linux ARM a tray: desktop súbory FreeLLMAPI v tomto návode sú pre počítače x86_64/amd64. Najprv spusti uname -m: ak vypíše aarch64 alebo arm64, neinštaluj desktop súbor .deb/.rpm/AppImage; vyber namiesto toho cestu Docker. Niektoré Linux desktopy, najmä GNOME, nemusia ukazovať tray ikonu: FreeLLMAPI spusti z menu aplikácií a dashboard otvor z okna aplikácie, nehľadaj tray ikonu.',
    installWindows: 'Inštalácia Windows: použi Microsoft Store, vyhľadaj ChatGPT, skontroluj, že vydavateľ je OpenAI, potom Získať/Inštalovať a ChatGPT otvor z menu Štart. Neinštaluj náhodný ChatGPT .exe z reklamy vo vyhľadávaní alebo neznámej stránky.',
    installMacos: 'Inštalácia Mac: stiahni .dmg oficiálnym tlačidlom, otvor ho, presuň ChatGPT do Applications, vysuň .dmg a ChatGPT otvor z Applications alebo Launchpadu. Ak sa Gatekeeper pýta, Open vyber len pre toto oficiálne stiahnutie; ak je blokované, použi System Settings > Privacy & Security > Open Anyway. Aktuálna aplikácia potrebuje macOS 14 alebo novší.',
    windowsBoth: 'Windows Oboje sú dva domovy, nie jedno pripojenie: nastavenie spusti raz v Ubuntu pre terminálový Codex a raz v PowerShelli pre stranu ChatGPT aplikácie. Urob obe pred interaktívnym testom codex na konci; test len jednej strany nedokazuje druhú stranu.',
    finishTitleFree: 'Hotovo: Codex + FreeLLMAPI', finishTitleOwn: 'Hotovo: Codex s tvojím vlastným účtom',
    finishDoneDesktop: 'Hotovo znamená: po nastavení si ChatGPT úplne ukončil a znova otvoril, testoval si len vnútri Codex pohľadu (nie normálny ChatGPT chat), odpovedal a FreeLLMAPI Dashboard > Logs ukáže požiadavku. Každý deň: najprv spusti FreeLLMAPI, potom otvor ChatGPT a vyber Codex.',
    finishDoneTerminalDesktop: 'Hotovo znamená: terminálový Codex odpovedal na malý test a FreeLLMAPI Dashboard > Logs ukáže požiadavku. Každý deň: najprv spusti FreeLLMAPI desktop aplikáciu, otvor terminál v projektovom priečinku a potom spusti codex.',
    finishDoneTerminalDocker: 'Hotovo znamená: terminálový Codex odpovedal na malý test a FreeLLMAPI Dashboard > Logs ukáže požiadavku. Každý deň: spusti Docker, spusti FreeLLMAPI z jeho priečinka/dashboardu, otvor terminál v projektovom priečinku a potom spusti codex.',
    finishDoneBoth: 'Hotovo znamená: obe formy odpovedali na malý test a FreeLLMAPI Dashboard > Logs ukáže požiadavky. Každý deň: najprv spusti FreeLLMAPI; pri aplikácii ChatGPT úplne ukonči a znova otvor, ak bola počas nastavenia otvorená, a testuj len v Codex pohľade. Na Windowse pamätaj, že Ubuntu a PowerShell sú samostatné domovy.',
    finishDoneOwn: 'Hotovo znamená: Codex odpovedal na malý test vo forme, ktorú si vybral, a si prihlásený do vlastného účtu. Každý deň: otvor tú istú formu; prihlásenia terminálu a aplikácie sú samostatné.',
    finishUpdate: 'Aktualizuj Codex/ChatGPT aj FreeLLMAPI, keď ponúknu aktualizácie, potom zopakuj jeden malý test a na ceste FreeLLMAPI znova skontroluj Logs.',
    finishStopDesktop: 'Stop: ChatGPT úplne zavri a potom FreeLLMAPI ukonči cez ikonu v lište/menu. Kľúče a nastavenia zostanú uložené.',
    finishStopTerminalDesktop: 'Stop: z Codexu odíď cez /quit alebo Ctrl+C a potom FreeLLMAPI desktop aplikáciu ukonči cez ikonu v lište/menu.',
    finishStopTerminalDocker: 'Stop: z Codexu odíď cez /quit alebo Ctrl+C a potom FreeLLMAPI zastav v jeho Docker priečinku cez docker compose down. Nemaž jeho dátový priečinok ani šifrovací kľúč.',
    finishStopOwn: 'Stop: zavri aplikáciu alebo z terminálového Codexu odíď cez /quit alebo Ctrl+C. Prihlásenie zostane uložené.',
    finishContinue: 'Chceš neskôr celý Project Zero workflow? Pokračuj odtiaľto; nechaj tú istú formu Codexu a cestu FreeLLMAPI, kým ti návod nepovie prepnúť.',
  },
  es: {
    labelLinux: 'Codex en Terminal (Linux)', descDesktopLinux: 'En Linux esta guía no tiene app de escritorio de ChatGPT: esta opción instala Codex en terminal.',
    distroHelp: '¿No lo sabes? Abre Ajustes > Acerca de, o ejecuta cat /etc/os-release en Terminal y lee NAME=. Ubuntu, Debian, Mint y Pop!_OS: elige Ubuntu / Debian. Fedora y sistemas tipo RHEL: Fedora. Arch y Manjaro: Arch. Cualquier otro: Otro / no lo sé.',
    distroOther: 'Otro / no lo sé', nodeButton: 'Descargar Node.js LTS (necesario una vez para el comando de configuración)',
    nodeDesktop: 'Node.js es necesario para el único comando de configuración siguiente, aunque después uses Codex haciendo clic. Si node --version o npx --version falla, usa primero el botón de Node.js de este paso, instala la versión LTS, abre una ventana de comandos nueva y continúa.',
    nodeLinux: 'Node.js LTS es necesario para Codex en terminal en la ruta FreeLLMAPI porque el paso de conexión usa npx. Los comandos siguientes lo instalan primero para tu Linux; node, npm y npx deben mostrar versiones antes de continuar.',
    nodeOther: 'En otro Linux, instala el Node.js LTS actual con tu gestor de paquetes o desde nodejs.org y comprueba node --version, npm --version y npx --version. No continúes hasta que los tres muestren versiones.',
    tui: 'Primer inicio en terminal: Codex puede preguntar si confías en esta carpeta. Confía solo en tu propia carpeta de proyecto cuyos archivos conoces; no confíes en una carpeta descargada al azar. En la ruta de tu cuenta, inicia sesión cuando Codex lo pida. En la ruta FreeLLMAPI, un aviso de inicio de sesión de ChatGPT no prueba la ruta: termina el paso de conexión, prueba y mira FreeLLMAPI Logs. Para salir de la pantalla de texto de Codex, escribe /quit y pulsa Enter si aparece, o pulsa Ctrl+C para interrumpir y Ctrl+C otra vez para salir; volverás al terminal normal.',
    armTray: 'Aviso Linux ARM y bandeja: los archivos de escritorio de FreeLLMAPI de esta guía son para computadoras x86_64/amd64. Ejecuta primero uname -m: si muestra aarch64 o arm64, no instales el archivo .deb/.rpm/AppImage; elige la ruta Docker. Algunos escritorios Linux, sobre todo GNOME, pueden no mostrar icono de bandeja: inicia FreeLLMAPI desde el menú de apps y abre su dashboard desde la ventana de la app.',
    installWindows: 'Instalación en Windows: usa Microsoft Store, busca ChatGPT, comprueba que el editor es OpenAI, luego Obtener/Instalar y abre ChatGPT desde el menú Inicio. No instales un .exe de ChatGPT al azar de un anuncio o sitio desconocido.',
    installMacos: 'Instalación en Mac: descarga el .dmg con el botón oficial, ábrelo, arrastra ChatGPT a Applications, expulsa el .dmg y abre ChatGPT desde Applications o Launchpad. Si Gatekeeper pregunta, elige Open solo para esta descarga oficial; si está bloqueado, usa System Settings > Privacy & Security > Open Anyway. La app actual necesita macOS 14 o posterior.',
    windowsBoth: 'Ambas en Windows son dos hogares, no una conexión: ejecuta la configuración una vez en Ubuntu para Codex en terminal y una vez en PowerShell para el lado de la app de ChatGPT. Haz ambas antes de la prueba interactiva codex del final; probar un solo lado no prueba el otro.',
    finishTitleFree: 'Terminado: Codex + FreeLLMAPI', finishTitleOwn: 'Terminado: Codex con tu propia cuenta',
    finishDoneDesktop: 'Terminado significa: tras la configuración cerraste del todo y reabriste ChatGPT, probaste solo dentro de la vista Codex (no un chat normal de ChatGPT), respondió y FreeLLMAPI Dashboard > Logs muestra la solicitud. Cada día: inicia primero FreeLLMAPI, luego abre ChatGPT y elige Codex.',
    finishDoneTerminalDesktop: 'Terminado significa: Codex en terminal respondió a una prueba pequeña y FreeLLMAPI Dashboard > Logs muestra la solicitud. Cada día: inicia primero la app de escritorio FreeLLMAPI, abre Terminal en tu carpeta de proyecto y luego ejecuta codex.',
    finishDoneTerminalDocker: 'Terminado significa: Codex en terminal respondió a una prueba pequeña y FreeLLMAPI Dashboard > Logs muestra la solicitud. Cada día: inicia Docker, inicia FreeLLMAPI desde su carpeta/dashboard, abre Terminal en tu carpeta de proyecto y luego ejecuta codex.',
    finishDoneBoth: 'Terminado significa: ambas formas respondieron a una prueba pequeña y FreeLLMAPI Dashboard > Logs muestra las solicitudes. Cada día: inicia primero FreeLLMAPI; para la app, cierra del todo y reabre ChatGPT si estaba abierta durante la configuración, y prueba solo en la vista Codex. En Windows, Ubuntu y PowerShell son hogares separados.',
    finishDoneOwn: 'Terminado significa: Codex respondió a una prueba pequeña en la forma elegida con tu propia cuenta. Cada día: abre esa misma forma; los inicios de sesión de terminal y app son separados.',
    finishUpdate: 'Actualiza Codex/ChatGPT y FreeLLMAPI cuando ofrezcan actualizaciones, luego repite una prueba pequeña y mira Logs otra vez en la ruta FreeLLMAPI.',
    finishStopDesktop: 'Parar: cierra ChatGPT del todo y luego sal de FreeLLMAPI desde su icono de bandeja/barra de menú. Tus claves y ajustes quedan guardados.',
    finishStopTerminalDesktop: 'Parar: sal de Codex con /quit o Ctrl+C y luego sal de la app de escritorio FreeLLMAPI desde su icono de bandeja/barra de menú.',
    finishStopTerminalDocker: 'Parar: sal de Codex con /quit o Ctrl+C y luego detén FreeLLMAPI en su carpeta Docker con docker compose down. No borres su carpeta de datos ni su clave de cifrado.',
    finishStopOwn: 'Parar: cierra la app o sal de Codex en terminal con /quit o Ctrl+C. Tu inicio de sesión queda guardado.',
    finishContinue: '¿Quieres luego el flujo completo de Project Zero? Continúa desde aquí; conserva la misma forma de Codex y ruta FreeLLMAPI salvo que la guía te diga cambiar.',
  },
  de: {
    labelLinux: 'Codex im Terminal (Linux)', descDesktopLinux: 'Unter Linux hat diese Anleitung keine ChatGPT-Desktop-App: Diese Wahl installiert Codex im Terminal.',
    distroHelp: 'Nicht sicher? Öffne Einstellungen > Info oder führe im Terminal cat /etc/os-release aus und lies NAME=. Ubuntu, Debian, Mint und Pop!_OS: Ubuntu / Debian wählen. Fedora und RHEL-ähnliche Systeme: Fedora. Arch und Manjaro: Arch. Alles andere: Andere / nicht sicher.',
    distroOther: 'Andere / nicht sicher', nodeButton: 'Node.js LTS herunterladen (einmal für den Setup-Befehl nötig)',
    nodeDesktop: 'Node.js ist für den einen Setup-Befehl unten nötig, auch wenn du Codex danach per Klick nutzt. Schlägt node --version oder npx --version fehl, nutze zuerst die Node.js-Schaltfläche in diesem Schritt, installiere die LTS-Version, öffne ein neues Befehlsfenster und fahre fort.',
    nodeLinux: 'Node.js LTS ist für Codex im Terminal auf dem FreeLLMAPI-Weg nötig, weil der Verbindungsschritt npx nutzt. Die Installationsbefehle unten installieren es zuerst für dein Linux; node, npm und npx müssen Versionen ausgeben, bevor du fortfährst.',
    nodeOther: 'Bei anderem Linux installiere das aktuelle Node.js LTS mit deinem Paketmanager oder von nodejs.org und prüfe node --version, npm --version und npx --version. Fahre nicht fort, bis alle drei Versionen ausgeben.',
    tui: 'Erster Terminal-Start: Codex kann fragen, ob du diesem Ordner vertraust. Vertraue nur deinem eigenen Projektordner, dessen Dateien du kennst; vertraue keinem zufällig heruntergeladenen Ordner. Auf dem eigenen Konto-Weg melde dich an, wenn Codex es verlangt. Auf dem FreeLLMAPI-Weg ist eine ChatGPT-Anmeldeaufforderung kein Routing-Beweis: Verbindungsschritt beenden, testen und FreeLLMAPI Logs prüfen. Zum Verlassen des Codex-Textbildschirms /quit eingeben und Enter drücken, falls angezeigt, oder Ctrl+C zum Unterbrechen und nochmals Ctrl+C zum Beenden; danach bist du wieder im normalen Terminal.',
    armTray: 'Linux-ARM- und Tray-Warnung: Die FreeLLMAPI-Desktop-Dateien dieser Anleitung sind für x86_64/amd64-Computer. Führe zuerst uname -m aus: Zeigt es aarch64 oder arm64, installiere die .deb/.rpm/AppImage-Desktop-Datei nicht; wähle stattdessen den Docker-Weg. Manche Linux-Desktops, besonders GNOME, zeigen kein Tray-Symbol: FreeLLMAPI aus dem App-Menü starten und das Dashboard aus dem App-Fenster öffnen.',
    installWindows: 'Windows-Installation: Microsoft Store nutzen, ChatGPT suchen, prüfen, dass der Herausgeber OpenAI ist, dann Holen/Installieren und ChatGPT aus dem Startmenü öffnen. Kein zufälliges ChatGPT-.exe aus einer Suchanzeige oder unbekannten Seite installieren.',
    installMacos: 'Mac-Installation: .dmg über die offizielle Schaltfläche laden, öffnen, ChatGPT in Applications ziehen, .dmg auswerfen und ChatGPT aus Applications oder Launchpad öffnen. Fragt Gatekeeper, Open nur für diesen offiziellen Download wählen; bei Blockade System Settings > Privacy & Security > Open Anyway nutzen. Die aktuelle App braucht macOS 14 oder neuer.',
    windowsBoth: 'Beides unter Windows sind zwei Homes, nicht eine Verbindung: Setup einmal in Ubuntu für Codex im Terminal und einmal in PowerShell für die ChatGPT-App-Seite ausführen. Beides vor dem interaktiven codex-Test am Ende machen; nur eine Seite zu testen beweist die andere nicht.',
    finishTitleFree: 'Fertig: Codex + FreeLLMAPI', finishTitleOwn: 'Fertig: Codex mit deinem eigenen Konto',
    finishDoneDesktop: 'Fertig heißt: Nach dem Setup hast du ChatGPT ganz beendet und neu geöffnet, nur in der Codex-Ansicht getestet (kein normaler ChatGPT-Chat), es antwortete und FreeLLMAPI Dashboard > Logs zeigt die Anfrage. Jeden Tag: zuerst FreeLLMAPI starten, dann ChatGPT öffnen und Codex wählen.',
    finishDoneTerminalDesktop: 'Fertig heißt: Codex im Terminal antwortete auf einen kleinen Test und FreeLLMAPI Dashboard > Logs zeigt die Anfrage. Jeden Tag: zuerst die FreeLLMAPI-Desktop-App starten, Terminal im Projektordner öffnen, dann codex ausführen.',
    finishDoneTerminalDocker: 'Fertig heißt: Codex im Terminal antwortete auf einen kleinen Test und FreeLLMAPI Dashboard > Logs zeigt die Anfrage. Jeden Tag: Docker starten, FreeLLMAPI aus seinem Ordner/Dashboard starten, Terminal im Projektordner öffnen, dann codex ausführen.',
    finishDoneBoth: 'Fertig heißt: Beide Formen antworteten auf einen kleinen Test und FreeLLMAPI Dashboard > Logs zeigt die Anfragen. Jeden Tag: zuerst FreeLLMAPI starten; für die App ChatGPT ganz beenden und neu öffnen, falls es beim Setup offen war, und nur in der Codex-Ansicht testen. Unter Windows sind Ubuntu und PowerShell getrennte Homes.',
    finishDoneOwn: 'Fertig heißt: Codex antwortete auf einen kleinen Test in der gewählten Form mit deinem eigenen Konto. Jeden Tag: dieselbe Form öffnen; Terminal- und App-Anmeldungen sind getrennt.',
    finishUpdate: 'Codex/ChatGPT und FreeLLMAPI aktualisieren, wenn sie Updates anbieten, dann einen kleinen Test wiederholen und auf dem FreeLLMAPI-Weg Logs erneut prüfen.',
    finishStopDesktop: 'Stopp: ChatGPT ganz schließen, dann FreeLLMAPI über sein Tray-/Menüleisten-Symbol beenden. Schlüssel und Einstellungen bleiben gespeichert.',
    finishStopTerminalDesktop: 'Stopp: Codex mit /quit oder Ctrl+C verlassen, dann die FreeLLMAPI-Desktop-App über ihr Tray-/Menüleisten-Symbol beenden.',
    finishStopTerminalDocker: 'Stopp: Codex mit /quit oder Ctrl+C verlassen, dann FreeLLMAPI in seinem Docker-Ordner mit docker compose down stoppen. Datenordner und Verschlüsselungsschlüssel nicht löschen.',
    finishStopOwn: 'Stopp: App schließen oder Codex im Terminal mit /quit oder Ctrl+C verlassen. Deine Anmeldung bleibt gespeichert.',
    finishContinue: 'Später den vollen Project-Zero-Workflow? Von hier fortfahren; dieselbe Codex-Form und FreeLLMAPI-Route behalten, außer die Anleitung sagt wechseln.',
  },
  fr: {
    labelLinux: 'Codex dans le terminal (Linux)', descDesktopLinux: 'Sous Linux, ce guide n’a pas d’application bureau ChatGPT : ce choix installe Codex dans le terminal.',
    distroHelp: 'Vous ne savez pas ? Ouvrez Paramètres > À propos, ou lancez cat /etc/os-release dans le terminal et lisez NAME=. Ubuntu, Debian, Mint et Pop!_OS : choisissez Ubuntu / Debian. Fedora et systèmes type RHEL : Fedora. Arch et Manjaro : Arch. Tout autre : Autre / je ne sais pas.',
    distroOther: 'Autre / je ne sais pas', nodeButton: 'Télécharger Node.js LTS (nécessaire une fois pour la commande de configuration)',
    nodeDesktop: 'Node.js est nécessaire pour l’unique commande de configuration ci-dessous, même si vous utiliserez ensuite Codex en cliquant. Si node --version ou npx --version échoue, utilisez d’abord le bouton Node.js de cette étape, installez la version LTS, ouvrez une nouvelle fenêtre de commandes et continuez.',
    nodeLinux: 'Node.js LTS est nécessaire pour Codex dans le terminal sur le parcours FreeLLMAPI car l’étape de connexion utilise npx. Les commandes ci-dessous l’installent d’abord pour votre Linux ; node, npm et npx doivent afficher des versions avant de continuer.',
    nodeOther: 'Pour un autre Linux, installez le Node.js LTS actuel avec votre gestionnaire de paquets ou depuis nodejs.org, puis vérifiez node --version, npm --version et npx --version. Ne continuez pas avant que les trois affichent des versions.',
    tui: 'Premier démarrage dans le terminal : Codex peut demander si vous faites confiance à ce dossier. Faites confiance seulement à votre propre dossier de projet dont vous connaissez les fichiers ; pas à un dossier téléchargé au hasard. Sur le parcours compte personnel, connectez-vous quand Codex le demande. Sur le parcours FreeLLMAPI, une demande de connexion ChatGPT ne prouve pas le routage : terminez l’étape de connexion, testez et vérifiez FreeLLMAPI Logs. Pour quitter l’écran texte de Codex, tapez /quit et Entrée si affiché, ou Ctrl+C pour interrompre et Ctrl+C encore pour sortir ; vous revenez au terminal normal.',
    armTray: 'Avertissement Linux ARM et zone de notification : les fichiers bureau FreeLLMAPI de ce guide sont pour ordinateurs x86_64/amd64. Lancez d’abord uname -m : s’il affiche aarch64 ou arm64, n’installez pas le fichier .deb/.rpm/AppImage ; choisissez le parcours Docker. Certains bureaux Linux, surtout GNOME, peuvent ne montrer aucune icône de zone de notification : lancez FreeLLMAPI depuis le menu d’applications et ouvrez son tableau depuis la fenêtre de l’app.',
    installWindows: 'Installation Windows : utilisez Microsoft Store, cherchez ChatGPT, vérifiez que l’éditeur est OpenAI, puis Obtenir/Installer et ouvrez ChatGPT depuis le menu Démarrer. N’installez pas un .exe ChatGPT au hasard depuis une annonce ou un site inconnu.',
    installMacos: 'Installation Mac : téléchargez le .dmg avec le bouton officiel, ouvrez-le, glissez ChatGPT dans Applications, éjectez le .dmg, puis ouvrez ChatGPT depuis Applications ou Launchpad. Si Gatekeeper demande, choisissez Open seulement pour ce téléchargement officiel ; si bloqué, utilisez System Settings > Privacy & Security > Open Anyway. L’app actuelle exige macOS 14 ou plus récent.',
    windowsBoth: 'Les deux sous Windows sont deux dossiers personnels, pas une seule connexion : lancez la configuration une fois dans Ubuntu pour Codex terminal et une fois dans PowerShell pour le côté app ChatGPT. Faites les deux avant le test interactif codex à la fin ; tester un seul côté ne prouve pas l’autre.',
    finishTitleFree: 'Terminé : Codex + FreeLLMAPI', finishTitleOwn: 'Terminé : Codex avec votre propre compte',
    finishDoneDesktop: 'Terminé signifie : après configuration, vous avez quitté complètement et rouvert ChatGPT, testé seulement dans la vue Codex (pas un chat ChatGPT normal), il a répondu et FreeLLMAPI Dashboard > Logs montre la demande. Chaque jour : démarrez d’abord FreeLLMAPI, puis ouvrez ChatGPT et choisissez Codex.',
    finishDoneTerminalDesktop: 'Terminé signifie : Codex terminal a répondu à un petit test et FreeLLMAPI Dashboard > Logs montre la demande. Chaque jour : démarrez d’abord l’app bureau FreeLLMAPI, ouvrez le terminal dans votre dossier de projet, puis lancez codex.',
    finishDoneTerminalDocker: 'Terminé signifie : Codex terminal a répondu à un petit test et FreeLLMAPI Dashboard > Logs montre la demande. Chaque jour : démarrez Docker, démarrez FreeLLMAPI depuis son dossier/tableau, ouvrez le terminal dans votre dossier de projet, puis lancez codex.',
    finishDoneBoth: 'Terminé signifie : les deux formes ont répondu à un petit test et FreeLLMAPI Dashboard > Logs montre les demandes. Chaque jour : démarrez d’abord FreeLLMAPI ; pour l’app, quittez complètement et rouvrez ChatGPT s’il était ouvert pendant la configuration, et testez seulement dans la vue Codex. Sous Windows, Ubuntu et PowerShell sont des dossiers séparés.',
    finishDoneOwn: 'Terminé signifie : Codex a répondu à un petit test dans la forme choisie avec votre propre compte. Chaque jour : ouvrez cette même forme ; les connexions terminal et app sont séparées.',
    finishUpdate: 'Mettez à jour Codex/ChatGPT et FreeLLMAPI quand ils proposent des mises à jour, puis répétez un petit test et vérifiez Logs sur le parcours FreeLLMAPI.',
    finishStopDesktop: 'Arrêt : fermez complètement ChatGPT, puis quittez FreeLLMAPI depuis son icône de zone de notification/barre de menus. Vos clés et réglages restent enregistrés.',
    finishStopTerminalDesktop: 'Arrêt : quittez Codex avec /quit ou Ctrl+C, puis quittez l’app bureau FreeLLMAPI depuis son icône de zone de notification/barre de menus.',
    finishStopTerminalDocker: 'Arrêt : quittez Codex avec /quit ou Ctrl+C, puis arrêtez FreeLLMAPI dans son dossier Docker avec docker compose down. Ne supprimez pas son dossier de données ni sa clé de chiffrement.',
    finishStopOwn: 'Arrêt : fermez l’app ou quittez Codex terminal avec /quit ou Ctrl+C. Votre connexion reste enregistrée.',
    finishContinue: 'Vous voulez plus tard le workflow Project Zero complet ? Continuez d’ici ; gardez la même forme Codex et le même parcours FreeLLMAPI sauf si le guide dit de changer.',
  },
  pt: {
    labelLinux: 'Codex no Terminal (Linux)', descDesktopLinux: 'No Linux este guia não tem app desktop ChatGPT: esta opção instala Codex no terminal.',
    distroHelp: 'Não sabe? Abra Definições > Acerca de, ou execute cat /etc/os-release no Terminal e leia NAME=. Ubuntu, Debian, Mint e Pop!_OS: escolha Ubuntu / Debian. Fedora e sistemas tipo RHEL: Fedora. Arch e Manjaro: Arch. Qualquer outro: Outro / não sei.',
    distroOther: 'Outro / não sei', nodeButton: 'Baixar Node.js LTS (necessário uma vez para o comando de configuração)',
    nodeDesktop: 'O Node.js é necessário para o único comando de configuração abaixo, mesmo que depois use o Codex clicando. Se node --version ou npx --version falhar, use primeiro o botão Node.js desta etapa, instale a versão LTS, abra uma nova janela de comandos e continue.',
    nodeLinux: 'O Node.js LTS é necessário para Codex no terminal na rota FreeLLMAPI porque a etapa de ligação usa npx. Os comandos abaixo instalam-no primeiro para o seu Linux; node, npm e npx têm de mostrar versões antes de continuar.',
    nodeOther: 'Noutro Linux, instale o Node.js LTS atual com o gestor de pacotes ou de nodejs.org e verifique node --version, npm --version e npx --version. Não continue até os três mostrarem versões.',
    tui: 'Primeiro arranque no terminal: o Codex pode perguntar se confia nesta pasta. Confie apenas na sua pasta de projeto cujos ficheiros conhece; não confie numa pasta baixada ao acaso. Na rota da sua conta, inicie sessão quando o Codex pedir. Na rota FreeLLMAPI, um pedido de início de sessão ChatGPT não prova o encaminhamento: termine a etapa de ligação, teste e verifique FreeLLMAPI Logs. Para sair do ecrã de texto do Codex, escreva /quit e Enter se aparecer, ou Ctrl+C para interromper e Ctrl+C outra vez para sair; volta ao terminal normal.',
    armTray: 'Aviso Linux ARM e bandeja: os ficheiros desktop FreeLLMAPI deste guia são para computadores x86_64/amd64. Execute primeiro uname -m: se mostrar aarch64 ou arm64, não instale o ficheiro .deb/.rpm/AppImage; escolha a rota Docker. Alguns desktops Linux, sobretudo GNOME, podem não mostrar ícone de bandeja: inicie FreeLLMAPI pelo menu de apps e abra o painel pela janela da app.',
    installWindows: 'Instalação Windows: use a Microsoft Store, procure ChatGPT, confirme que o editor é OpenAI, depois Obter/Instalar e abra ChatGPT pelo menu Iniciar. Não instale um .exe ChatGPT ao acaso de um anúncio ou site desconhecido.',
    installMacos: 'Instalação Mac: baixe o .dmg pelo botão oficial, abra-o, arraste ChatGPT para Applications, ejete o .dmg e abra ChatGPT por Applications ou Launchpad. Se o Gatekeeper perguntar, escolha Open apenas para este download oficial; se bloqueado, use System Settings > Privacy & Security > Open Anyway. A app atual precisa de macOS 14 ou posterior.',
    windowsBoth: 'Ambas no Windows são duas pastas pessoais, não uma ligação: execute a configuração uma vez no Ubuntu para Codex terminal e uma vez no PowerShell para o lado da app ChatGPT. Faça ambas antes do teste interativo codex no fim; testar um lado não prova o outro.',
    finishTitleFree: 'Terminado: Codex + FreeLLMAPI', finishTitleOwn: 'Terminado: Codex com a sua própria conta',
    finishDoneDesktop: 'Terminado significa: após a configuração fechou totalmente e reabriu ChatGPT, testou apenas dentro da vista Codex (não um chat normal ChatGPT), respondeu e FreeLLMAPI Dashboard > Logs mostra o pedido. Todos os dias: inicie primeiro FreeLLMAPI, depois abra ChatGPT e escolha Codex.',
    finishDoneTerminalDesktop: 'Terminado significa: Codex terminal respondeu a um pequeno teste e FreeLLMAPI Dashboard > Logs mostra o pedido. Todos os dias: inicie primeiro a app desktop FreeLLMAPI, abra o Terminal na pasta do projeto e depois execute codex.',
    finishDoneTerminalDocker: 'Terminado significa: Codex terminal respondeu a um pequeno teste e FreeLLMAPI Dashboard > Logs mostra o pedido. Todos os dias: inicie Docker, inicie FreeLLMAPI pela pasta/painel, abra o Terminal na pasta do projeto e depois execute codex.',
    finishDoneBoth: 'Terminado significa: ambas as formas responderam a um pequeno teste e FreeLLMAPI Dashboard > Logs mostra os pedidos. Todos os dias: inicie primeiro FreeLLMAPI; para a app, feche totalmente e reabra ChatGPT se estava aberto durante a configuração, e teste apenas na vista Codex. No Windows, Ubuntu e PowerShell são pastas separadas.',
    finishDoneOwn: 'Terminado significa: Codex respondeu a um pequeno teste na forma escolhida com a sua própria conta. Todos os dias: abra essa mesma forma; inícios de sessão terminal e app são separados.',
    finishUpdate: 'Atualize Codex/ChatGPT e FreeLLMAPI quando oferecerem atualizações, depois repita um pequeno teste e verifique Logs na rota FreeLLMAPI.',
    finishStopDesktop: 'Parar: feche totalmente ChatGPT e depois saia do FreeLLMAPI pelo ícone de bandeja/barra de menus. Chaves e definições ficam guardadas.',
    finishStopTerminalDesktop: 'Parar: saia do Codex com /quit ou Ctrl+C e depois saia da app desktop FreeLLMAPI pelo ícone de bandeja/barra de menus.',
    finishStopTerminalDocker: 'Parar: saia do Codex com /quit ou Ctrl+C e depois pare FreeLLMAPI na pasta Docker com docker compose down. Não apague a pasta de dados nem a chave de encriptação.',
    finishStopOwn: 'Parar: feche a app ou saia do Codex terminal com /quit ou Ctrl+C. O início de sessão fica guardado.',
    finishContinue: 'Quer depois o fluxo completo Project Zero? Continue daqui; mantenha a mesma forma Codex e rota FreeLLMAPI salvo se o guia disser para mudar.',
  },
  ja: {
    labelLinux: 'ターミナルの Codex（Linux）', descDesktopLinux: 'Linux ではこのガイドに ChatGPT デスクトップアプリはありません。この選択ではターミナルの Codex をインストールします。',
    distroHelp: '分からない場合は、設定 > 概要を開くか、ターミナルで cat /etc/os-release を実行して NAME= を読んでください。Ubuntu、Debian、Mint、Pop!_OS は Ubuntu / Debian、Fedora と RHEL 系は Fedora、Arch と Manjaro は Arch、それ以外は その他 / 分からない を選んでください。',
    distroOther: 'その他 / 分からない', nodeButton: 'Node.js LTS をダウンロード（設定コマンドに一度必要）',
    nodeDesktop: '下の1つの設定コマンドには Node.js が必要です。その後クリックで Codex を使う場合でも同じです。node --version または npx --version が失敗したら、まずこのステップの Node.js ボタンを使い、LTS 版をインストールし、新しいコマンドウィンドウを開いて続けてください。',
    nodeLinux: 'FreeLLMAPI 経路のターミナル Codex には Node.js LTS が必要です。接続ステップで npx を使うためです。下のコマンドが先にあなたの Linux 用にインストールします。続ける前に node、npm、npx がすべてバージョンを表示しなければなりません。',
    nodeOther: 'その他の Linux では、パッケージマネージャーまたは nodejs.org から現在の Node.js LTS をインストールし、node --version、npm --version、npx --version を確認してください。3つすべてがバージョンを表示するまで続けないでください。',
    tui: 'ターミナル初回起動時、Codex がこのフォルダーを信頼するか聞く場合があります。ファイルを知っている自分のプロジェクトフォルダーだけを信頼し、ランダムにダウンロードしたフォルダーは信頼しないでください。自分のアカウント経路では、Codex が求めたらサインインしてください。FreeLLMAPI 経路では ChatGPT サインイン表示はルーティングの証明ではありません。接続ステップを終え、テストし、FreeLLMAPI Logs を確認してください。Codex のテキスト画面を出るには、表示されれば /quit と Enter、または Ctrl+C で中断し、もう一度 Ctrl+C で終了します。通常のターミナルに戻ります。',
    armTray: 'Linux ARM とトレイの警告：このガイドの FreeLLMAPI デスクトップファイルは x86_64/amd64 コンピューター用です。まず uname -m を実行してください。aarch64 または arm64 と出たら .deb/.rpm/AppImage デスクトップファイルはインストールせず、Docker 経路を選んでください。GNOME など一部の Linux デスクトップではトレイアイコンが出ない場合があります。アプリメニューから FreeLLMAPI を起動し、アプリウィンドウからダッシュボードを開いてください。',
    installWindows: 'Windows インストール：Microsoft Store を使い、ChatGPT を検索し、発行元が OpenAI であることを確認して、入手/インストールし、スタートメニューから ChatGPT を開いてください。検索広告や不明なサイトのランダムな ChatGPT .exe はインストールしないでください。',
    installMacos: 'Mac インストール：公式ボタンから .dmg をダウンロードし、開いて ChatGPT を Applications にドラッグし、.dmg を取り出し、Applications または Launchpad から ChatGPT を開いてください。Gatekeeper が聞いたら、この公式ダウンロードの場合だけ Open を選び、ブロックされたら System Settings > Privacy & Security > Open Anyway を使ってください。現在のアプリには macOS 14 以降が必要です。',
    windowsBoth: 'Windows の両方は1つの接続ではなく2つのホームです。ターミナル Codex 用に Ubuntu で1回、ChatGPT アプリ側用に PowerShell で1回設定を実行してください。最後の対話型 codex テストの前に両方行ってください。片側だけのテストでは反対側は証明できません。',
    finishTitleFree: '完了：Codex + FreeLLMAPI', finishTitleOwn: '完了：自分のアカウントの Codex',
    finishDoneDesktop: '完了とは、設定後に ChatGPT を完全に終了して開き直し、通常の ChatGPT チャットではなく Codex ビュー内だけでテストし、応答があり、FreeLLMAPI Dashboard > Logs にリクエストが出ることです。毎日、まず FreeLLMAPI を起動し、次に ChatGPT を開いて Codex を選んでください。',
    finishDoneTerminalDesktop: '完了とは、ターミナル Codex が小さいテストに応答し、FreeLLMAPI Dashboard > Logs にリクエストが出ることです。毎日、まず FreeLLMAPI デスクトップアプリを起動し、プロジェクトフォルダーでターミナルを開き、codex を実行してください。',
    finishDoneTerminalDocker: '完了とは、ターミナル Codex が小さいテストに応答し、FreeLLMAPI Dashboard > Logs にリクエストが出ることです。毎日、Docker を起動し、フォルダー/ダッシュボードから FreeLLMAPI を起動し、プロジェクトフォルダーでターミナルを開き、codex を実行してください。',
    finishDoneBoth: '完了とは、両方の形式が小さいテストに応答し、FreeLLMAPI Dashboard > Logs にリクエストが出ることです。毎日、まず FreeLLMAPI を起動してください。アプリは設定中に開いていたら完全に終了して開き直し、Codex ビュー内だけでテストしてください。Windows では Ubuntu と PowerShell は別々のホームです。',
    finishDoneOwn: '完了とは、選んだ形式で自分のアカウントにより Codex が小さいテストに応答することです。毎日同じ形式を開いてください。ターミナルとアプリのサインインは別々です。',
    finishUpdate: 'Codex/ChatGPT と FreeLLMAPI が更新を提示したら更新し、小さいテストを繰り返し、FreeLLMAPI 経路では Logs を再確認してください。',
    finishStopDesktop: '停止：ChatGPT を完全に閉じ、トレイ/メニューバーアイコンから FreeLLMAPI を終了してください。キーと設定は保存されます。',
    finishStopTerminalDesktop: '停止：/quit または Ctrl+C で Codex を出て、トレイ/メニューバーアイコンから FreeLLMAPI デスクトップアプリを終了してください。',
    finishStopTerminalDocker: '停止：/quit または Ctrl+C で Codex を出て、Docker フォルダーで docker compose down により FreeLLMAPI を停止してください。データフォルダーや暗号化キーは削除しないでください。',
    finishStopOwn: '停止：アプリを閉じるか、/quit または Ctrl+C でターミナル Codex を出てください。サインインは保存されます。',
    finishContinue: '後で Project Zero の完全ワークフローが必要ですか。ここから続けてください。ガイドが変更を指示しない限り、同じ Codex 形式と FreeLLMAPI 経路を保ってください。',
  },
};

type Ctx = { surface: CodexSurface; os: CodexOs; needsTerminal?: boolean; distro?: CodexDistro; free?: boolean; freeRoute?: 'desktop' | 'docker' };

/**
 * The form the steps must actually show: Linux has no desktop app in
 * this guide, and a desktop-only choice cannot run RedteamAgents, so
 * those cases fall back to terminal / both instead of dead-ending.
 */
export function codexEffectiveSurface({ surface, os, needsTerminal }: Ctx): CodexSurface {
  if (os === 'linux' && surface !== 'terminal') return 'terminal';
  if (needsTerminal && surface === 'desktop') return 'both';
  return surface;
}

/** Gate/warning text for impossible combinations, '' when none. */
export function codexGateText(locale: Locale, ctx: Ctx): string {
  const t = CODEX_SURFACE[locale];
  const gates: string[] = [];
  if (ctx.os === 'linux' && ctx.surface !== 'terminal') gates.push(t.gateLinux);
  if (ctx.needsTerminal && ctx.surface === 'desktop') gates.push(t.gateRedteam);
  return gates.join(' ');
}

/**
 * Surface-choice labels/descriptions for one OS. On Linux, Both
 * collapses to terminal Codex only, so its card (and any summary
 * built from these) must say terminal only, matching the effective
 * surface the steps and the selected-summary already use.
 */
export function codexSurfaceLabels(locale: Locale, os: CodexOs): Record<CodexSurface, string> {
  const t = CODEX_SURFACE[locale];
  return os === 'linux' ? { desktop: CODEX_BEGINNER[locale].labelLinux, terminal: t.labels.terminal, both: CODEX_BEGINNER[locale].labelLinux } : t.labels;
}
export function codexSurfaceDescs(locale: Locale, os: CodexOs): Record<CodexSurface, string> {
  const t = CODEX_SURFACE[locale];
  return os === 'linux' ? { ...t.descs, desktop: CODEX_BEGINNER[locale].descDesktopLinux, both: t.descBothLinux } : t.descs;
}

function fill(text: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), text);
}

/**
 * Where a command for one side runs, in the reader's language and in the
 * grammatical form the templates need: `whereFor` after a locative
 * preposition (into/do/en/in/dans/no/に), `whereWindowFor` inside the
 * nodeNeeded "new … window" phrase. PowerShell/Ubuntu stay proper names;
 * only the word for terminal (and its article/case) is localized.
 * Semantics unchanged: Windows desktop side = PowerShell, Windows
 * terminal side = Ubuntu (WSL2), everything else = the terminal.
 */
type WhereKind = 'terminal' | 'powershell' | 'ubuntu';
const WHERE: Record<Locale, Record<WhereKind, string>> = {
  en: { terminal: 'the terminal', powershell: 'PowerShell', ubuntu: 'the Ubuntu (WSL2) terminal' },
  sk: { terminal: 'terminálu', powershell: 'PowerShellu', ubuntu: 'terminálu Ubuntu (WSL2)' },
  es: { terminal: 'el terminal', powershell: 'PowerShell', ubuntu: 'el terminal de Ubuntu (WSL2)' },
  de: { terminal: 'das Terminal', powershell: 'die PowerShell', ubuntu: 'das Ubuntu-(WSL2)-Terminal' },
  fr: { terminal: 'le terminal', powershell: 'PowerShell', ubuntu: 'le terminal Ubuntu (WSL2)' },
  pt: { terminal: 'terminal', powershell: 'PowerShell', ubuntu: 'terminal do Ubuntu (WSL2)' },
  ja: { terminal: 'ターミナル', powershell: 'PowerShell', ubuntu: 'Ubuntu (WSL2) のターミナル' },
};
const WHERE_WINDOW: Record<Locale, Record<WhereKind, string>> = {
  en: { terminal: 'terminal', powershell: 'PowerShell', ubuntu: 'Ubuntu (WSL2) terminal' },
  sk: { terminal: 'terminálu', powershell: 'PowerShellu', ubuntu: 'terminálu Ubuntu (WSL2)' },
  es: { terminal: 'del terminal', powershell: 'de PowerShell', ubuntu: 'del terminal de Ubuntu (WSL2)' },
  de: { terminal: 'Terminal', powershell: 'PowerShell', ubuntu: 'Ubuntu-(WSL2)-Terminal' },
  fr: { terminal: 'du terminal', powershell: 'PowerShell', ubuntu: 'du terminal Ubuntu (WSL2)' },
  pt: { terminal: 'do terminal', powershell: 'do PowerShell', ubuntu: 'do terminal do Ubuntu (WSL2)' },
  ja: { terminal: 'ターミナル', powershell: 'PowerShell', ubuntu: 'Ubuntu (WSL2) のターミナル' },
};
function whereKind(os: CodexOs, side: 'desktop' | 'terminal'): WhereKind {
  if (os !== 'windows') return 'terminal';
  return side === 'desktop' ? 'powershell' : 'ubuntu';
}
function whereFor(locale: Locale, os: CodexOs, side: 'desktop' | 'terminal'): string {
  return WHERE[locale][whereKind(os, side)];
}
function whereWindowFor(locale: Locale, os: CodexOs, side: 'desktop' | 'terminal'): string {
  return WHERE_WINDOW[locale][whereKind(os, side)];
}

/** Wrap a localized sentence as `#` comment lines for a code block. */
function comment(text: string): string {
  const lines: string[] = [];
  let line = '#';
  for (const word of text.split(' ')) {
    if (line.length > 1 && line.length + 1 + word.length > 78) {
      lines.push(line);
      line = '#';
    }
    line += ` ${word}`;
  }
  if (line.length > 1) lines.push(line);
  return lines.join('\n');
}


export function codexNodeLinuxLines(locale: Locale, distro: CodexDistro): string[] {
  const t = CODEX_BEGINNER[locale];
  const head = [comment(t.nodeLinux)];
  if (distro === 'debian') return [...head, 'sudo apt update && sudo apt install -y curl ca-certificates', 'curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -', 'sudo apt install -y nodejs', 'node --version && npm --version && npx --version'];
  if (distro === 'fedora') return [...head, 'sudo dnf install -y curl ca-certificates', 'curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -', 'sudo dnf install -y nodejs', 'node --version && npm --version && npx --version'];
  if (distro === 'arch') return [...head, 'sudo pacman -Syu --needed nodejs npm', 'node --version && npm --version && npx --version'];
  return [comment(t.nodeOther), 'cat /etc/os-release', 'node --version && npm --version && npx --version'];
}
export function codexLinuxWarning(locale: Locale): string { return CODEX_BEGINNER[locale].armTray; }
export function codexNodeButtonLabel(locale: Locale): string { return CODEX_BEGINNER[locale].nodeButton; }
export function codexDistroHelp(locale: Locale): string { return CODEX_BEGINNER[locale].distroHelp; }
export function codexDistroOtherLabel(locale: Locale): string { return CODEX_BEGINNER[locale].distroOther; }
export function codexFinish(locale: Locale, ctx: Ctx): { title: string; done: string; tomorrow: string; update: string; stop: string; continueTitle: string; continueBody: string } {
  const continueTitle: Record<Locale, string> = { en: 'Optional: continue to the full setup', sk: 'Voliteľné: pokračovať na celé nastavenie', es: 'Opcional: seguir con la configuración completa', de: 'Optional: mit der vollständigen Einrichtung weiter', fr: 'Optionnel : continuer vers la configuration complète', pt: 'Opcional: continuar para a configuração completa', ja: '任意：完全なセットアップへ続ける' };
  const t = CODEX_BEGINNER[locale];
  const eff = codexEffectiveSurface(ctx);
  const ownFinish: Record<Locale, {doneDesktop:string;doneTerminal:string;update:string;stopDesktop:string;stopTerminal:string}> = {
    en:{doneDesktop:'Done means: Codex inside the ChatGPT app answered a tiny test while signed in to your own account. Every day: open the ChatGPT app and choose Codex.',doneTerminal:'Done means: terminal Codex answered a tiny test while signed in to your own account. Every day: open the terminal in your project folder and run codex.',update:'Update the ChatGPT app or Codex when it offers an update, then repeat one tiny test.',stopDesktop:'Stop: close the ChatGPT app. Your sign-in stays saved.',stopTerminal:'Stop: leave terminal Codex with /quit or Ctrl+C. Your sign-in stays saved.'},
    sk:{doneDesktop:'Hotovo znamená: Codex vnútri aplikácie ChatGPT odpovedal na malý test a si prihlásený do vlastného účtu. Každý deň: otvor aplikáciu ChatGPT a vyber Codex.',doneTerminal:'Hotovo znamená: terminálový Codex odpovedal na malý test a si prihlásený do vlastného účtu. Každý deň: otvor terminál v priečinku projektu a spusti codex.',update:'Aktualizuj aplikáciu ChatGPT alebo Codex, keď ponúkne aktualizáciu, potom zopakuj jeden malý test.',stopDesktop:'Stop: zavri aplikáciu ChatGPT. Prihlásenie zostane uložené.',stopTerminal:'Stop: z terminálového Codexu odíď cez /quit alebo Ctrl+C. Prihlásenie zostane uložené.'},
    es:{doneDesktop:'Terminado significa: Codex dentro de la app ChatGPT respondió a una prueba pequeña con tu propia cuenta. Cada día: abre la app ChatGPT y elige Codex.',doneTerminal:'Terminado significa: Codex en terminal respondió a una prueba pequeña con tu propia cuenta. Cada día: abre la terminal en tu carpeta de proyecto y ejecuta codex.',update:'Actualiza la app ChatGPT o Codex cuando ofrezca una actualización, luego repite una prueba pequeña.',stopDesktop:'Parar: cierra la app ChatGPT. Tu inicio de sesión queda guardado.',stopTerminal:'Parar: sal de Codex en terminal con /quit o Ctrl+C. Tu inicio de sesión queda guardado.'},
    de:{doneDesktop:'Fertig heißt: Codex in der ChatGPT-App antwortete auf einen kleinen Test mit deinem eigenen Konto. Jeden Tag: ChatGPT-App öffnen und Codex wählen.',doneTerminal:'Fertig heißt: Codex im Terminal antwortete auf einen kleinen Test mit deinem eigenen Konto. Jeden Tag: Terminal im Projektordner öffnen und codex starten.',update:'ChatGPT-App oder Codex aktualisieren, wenn ein Update angeboten wird, dann einen kleinen Test wiederholen.',stopDesktop:'Stopp: ChatGPT-App schließen. Deine Anmeldung bleibt gespeichert.',stopTerminal:'Stopp: Codex im Terminal mit /quit oder Ctrl+C verlassen. Deine Anmeldung bleibt gespeichert.'},
    fr:{doneDesktop:'Terminé signifie : Codex dans l’app ChatGPT a répondu à un petit test avec votre propre compte. Chaque jour : ouvrez l’app ChatGPT et choisissez Codex.',doneTerminal:'Terminé signifie : Codex en terminal a répondu à un petit test avec votre propre compte. Chaque jour : ouvrez le terminal dans votre dossier de projet et lancez codex.',update:'Mettez à jour l’app ChatGPT ou Codex quand une mise à jour est proposée, puis répétez un petit test.',stopDesktop:'Arrêt : fermez l’app ChatGPT. Votre connexion reste enregistrée.',stopTerminal:'Arrêt : quittez Codex en terminal avec /quit ou Ctrl+C. Votre connexion reste enregistrée.'},
    pt:{doneDesktop:'Terminado significa: o Codex dentro da app ChatGPT respondeu a um pequeno teste com a sua própria conta. Todos os dias: abra a app ChatGPT e escolha Codex.',doneTerminal:'Terminado significa: o Codex em terminal respondeu a um pequeno teste com a sua própria conta. Todos os dias: abra o terminal na pasta do projeto e execute codex.',update:'Atualize a app ChatGPT ou o Codex quando oferecer uma atualização, depois repita um pequeno teste.',stopDesktop:'Parar: feche a app ChatGPT. O início de sessão fica guardado.',stopTerminal:'Parar: saia do Codex em terminal com /quit ou Ctrl+C. O início de sessão fica guardado.'},
    ja:{doneDesktop:'完了とは、ChatGPTアプリ内のCodexが自分のアカウントで小さいテストに応答することです。毎日ChatGPTアプリを開いてCodexを選んでください。',doneTerminal:'完了とは、ターミナルのCodexが自分のアカウントで小さいテストに応答することです。毎日プロジェクトフォルダーでターミナルを開きcodexを実行してください。',update:'更新が提示されたらChatGPTアプリまたはCodexを更新し、小さいテストを繰り返してください。',stopDesktop:'停止：ChatGPTアプリを閉じてください。サインインは保存されます。',stopTerminal:'停止：/quitまたはCtrl+CでターミナルのCodexを出てください。サインインは保存されます。'},
  };
  if (!ctx.free) { const o = ownFinish[locale]; return { title: t.finishTitleOwn, done: eff === 'desktop' ? o.doneDesktop : eff === 'both' ? o.doneDesktop + ' ' + o.doneTerminal : o.doneTerminal, tomorrow: '', update: o.update, stop: eff === 'desktop' ? o.stopDesktop : o.stopTerminal, continueTitle: continueTitle[locale], continueBody: '' }; }
  const docker = ctx.freeRoute === 'docker';
  return {
    title: t.finishTitleFree,
    done: eff === 'desktop' ? t.finishDoneDesktop : eff === 'both' ? t.finishDoneBoth : docker ? t.finishDoneTerminalDocker : t.finishDoneTerminalDesktop,
    tomorrow: '',
    update: t.finishUpdate,
    stop: eff === 'desktop' ? t.finishStopDesktop : docker ? t.finishStopTerminalDocker : t.finishStopTerminalDesktop,
    continueTitle: continueTitle[locale],
    continueBody: t.finishContinue,
  };
}

/** Step 1 body (install your AI) for the chosen Codex form. */
export function codexInstallBody(locale: Locale, ctx: Ctx): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const parts: string[] = [];
  // Terminal-only paths (incl. Linux desktop/both fallback) must not
  // claim a ChatGPT app to install: insideApp is desktop/both only.
  if (ctx.free === false) { if (ctx.os === 'linux' && ctx.surface === 'desktop') parts.push(t.installLinuxDesktop); parts.push(t.ownInstall[eff]); }
  else { if (eff !== 'terminal') parts.push(t.insideApp); if (ctx.os === 'linux' && ctx.surface === 'desktop') parts.push(t.installLinuxDesktop); parts.push(t.install[eff]); }
  if (eff !== 'terminal' && ctx.os === 'windows') parts.push(CODEX_BEGINNER[locale].installWindows);
  if (eff !== 'terminal' && ctx.os === 'macos') parts.push(CODEX_BEGINNER[locale].installMacos);
  if (ctx.os === 'linux' && eff === 'terminal' && ctx.free) parts.push(CODEX_BEGINNER[locale].nodeLinux, CODEX_BEGINNER[locale].armTray);
  if (ctx.free !== false && eff === 'both' && ctx.os !== 'windows') parts.push(t.shared);
  if (ctx.free !== false && eff === 'both' && ctx.os === 'windows') parts.push(CODEX_BEGINNER[locale].windowsBoth);
  if (ctx.free !== false && ctx.os === 'windows' && eff === 'both') parts.push(t.wslSplit);
  // Linux Both body stays purely terminal (the gate note is already
  // shown with the surface choice); Linux desktop keeps its gate.
  const gate = codexGateText(locale, ctx);
  if (gate && !(ctx.os === 'linux' && ctx.surface === 'both')) parts.push(gate);
  return parts.join(' ');
}

/**
 * Step 1 code block. Desktop-only is comment-only (no CLI install is
 * forced); terminal/both get the official installer. When the goal
 * needs the terminal, a desktop choice still installs terminal Codex.
 */
export function codexInstallCode(locale: Locale, ctx: Ctx): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const nodeLinux = ctx.os === 'linux' && ctx.free ? [...codexNodeLinuxLines(locale, ctx.distro || 'other'), 'uname -m'] : [];
  const terminalInstall = [
    ...nodeLinux,
    comment(fill(t.code.installTerminal, { where: whereFor(locale, ctx.os, 'terminal') })),
    'curl -fsSL https://chatgpt.com/codex/install.sh | sh',
    'codex --version',
  ].join('\n');
  const desktopInstall = [comment(t.code.installDesktop), ...(ctx.os === 'windows' ? [comment(CODEX_BEGINNER[locale].installWindows)] : ctx.os === 'macos' ? [comment(CODEX_BEGINNER[locale].installMacos)] : [])].join('\n');
  if (eff === 'desktop') return desktopInstall;
  if (eff === 'terminal') return terminalInstall;
  return `${desktopInstall}\n${terminalInstall}`;
}

/** Step 6 body (connect to FreeLLMAPI) for the chosen Codex form. */
export function codexConnectBody(locale: Locale, ctx: Ctx & { url: string }): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const parts = [ctx.os === 'windows' && eff === 'both' ? CODEX_BEGINNER[locale].windowsBoth : t.connect[eff]];
  if (eff === 'desktop') parts.push(CODEX_BEGINNER[locale].nodeDesktop);
  if (ctx.os === 'linux' && eff === 'terminal') parts.push(CODEX_BEGINNER[locale].nodeLinux, CODEX_BEGINNER[locale].armTray);
  parts.push(t.setupWrites, t.test[eff], t.logsProof);
  if (eff !== 'desktop') parts.push(CODEX_BEGINNER[locale].tui);
  if (eff !== 'terminal') parts.push(t.onlyCodexView, t.signInToOpen, t.reopen);
  if (ctx.free !== false && eff === 'both' && ctx.os !== 'windows') parts.push(t.shared);
  if (ctx.os === 'windows' && eff === 'both') parts.push(t.wslSplit);
  if (eff !== 'desktop') parts.push(t.launchTempBody);
  parts.push(fill(t.fallback401, { envPath: CODEX_ENV_PATH, envLine: CODEX_ENV_LINE }), t.undo, t.imageLimit);
  return parts.join(' ');
}

/**
 * Commented undo lines appended to the connect code block (see the
 * codexConnectCode note below). The primary side is where this
 * surface's setup ran: PowerShell for Windows desktop, Ubuntu
 * (WSL2) for Windows terminal/both, the terminal elsewhere.
 */
function codexConnectUndoLines(locale: Locale, ctx: Ctx, eff: CodexSurface): string[] {
  const t = CODEX_SURFACE[locale];
  const side = eff === 'desktop' ? 'desktop' : 'terminal';
  const lines = [
    comment(fill(t.code.undoLater, { where: whereFor(locale, ctx.os, side) })),
    '# npx freellmapi setup-codex --undo',
  ];
  if (ctx.os === 'windows' && eff === 'both') {
    lines.push(comment(t.code.undoWinBoth), '# npx freellmapi setup-codex --undo');
  }
  return lines;
}

/**
 * Step 6 code block (FreeLLMAPI route). Desktop-only = the one
 * labelled one-time setup command as its only active command; no
 * doctor, no terminal Codex test is forced. Terminal/both keep the dry-run,
 * setup, doctor and plain-Codex test, plus the temporary
 * launch-codex note (terminal only). On Windows + Both the same
 * setup command is shown commented for the PowerShell/app side.
 * Every surface/OS then appends the undo the connect body promises
 * ("or run the undo command below"), commented and labelled
 * only-later so the sequential renderer never offers it as a step
 * to run right after setup; Windows + Both shows it for both the
 * Ubuntu/terminal side and the PowerShell/app side, because undo
 * must run in each home folder there. Other OSes share one config,
 * so one undo line switches app and terminal back together.
 */
export function codexConnectCode(locale: Locale, ctx: Ctx & { url: string }): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const setup = `npx freellmapi setup-codex --url ${ctx.url} --api-key YOUR_UNIFIED_KEY`;
  if (eff === 'desktop') {
    return [
      comment(fill(t.code.oneTime, { where: whereFor(locale, ctx.os, 'desktop') })),
      comment(t.code.replaceKey.replace('{where}', whereFor(locale, ctx.os, 'desktop'))),
      comment(fill(t.code.nodeNeeded, { whereWindow: whereWindowFor(locale, ctx.os, 'desktop') })),
      comment(t.code.dryRunOptional),
      `# ${setup} --dry-run`,
      setup,
      comment(t.code.expectedDesktop),
      ...codexConnectUndoLines(locale, ctx, eff),
    ].join('\n');
  }
  const lines = [
    comment(fill(t.code.replaceKey, { where: whereFor(locale, ctx.os, 'terminal') })),
    `${setup} --dry-run`,
    setup,
    'npx freellmapi doctor',
  ];
  if (eff === 'both') {
    lines.push(comment(t.test.both), comment(t.reopen));
    if (ctx.os === 'windows') lines.push(comment(CODEX_BEGINNER[locale].windowsBoth), comment(t.code.winBoth), `# ${setup}`, comment(fill(t.code.nodeNeeded, { whereWindow: whereWindowFor(locale, 'windows', 'desktop') })));
  }
  lines.push(comment(fill(t.launchTemp, { url: ctx.url })), ...codexConnectUndoLines(locale, ctx, eff), comment(CODEX_BEGINNER[locale].tui), comment(t.code.testFirst), comment(t.code.expectedTerminal), 'codex');
  return lines.join('\n');
}

/** Step 9 body (sign in, own-account route) for the chosen form. */
export function codexOwnBody(locale: Locale, ctx: Ctx): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const parts = [t.own[eff]];
  if (eff !== 'desktop') parts.push(CODEX_BEGINNER[locale].tui);
  const gate = codexGateText(locale, ctx);
  if (gate) parts.push(gate);
  return parts.join(' ');
}

/** Step 9 code block (own account). Desktop-only needs no command. */
export function codexOwnCode(locale: Locale, ctx: Ctx): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const terminalLogin = [
    comment(fill(t.code.ownTerminal, { where: whereFor(locale, ctx.os, 'terminal') })),
    'codex login',
    'codex login status',
    comment(CODEX_BEGINNER[locale].tui),
    'codex',
  ].join('\n');
  if (eff === 'desktop') return comment(t.code.ownDesktop);
  if (eff === 'terminal') return terminalLogin;
  return `${comment(t.code.ownDesktop)}\n${terminalLogin}`;
}

/** Undo explanation (dashboard Agents > Codex > Undo, or command). */
export function codexUndoText(locale: Locale): string {
  return CODEX_SURFACE[locale].undo;
}

/** Undo code block; on Windows + Both it must run on both sides. */
export function codexUndoCode(locale: Locale, ctx: Ctx): string {
  const t = CODEX_SURFACE[locale];
  const eff = codexEffectiveSurface(ctx);
  const side = eff === 'desktop' ? 'desktop' : 'terminal';
  const lines = [
    comment(fill(t.code.undo, { where: whereFor(locale, ctx.os, side) })),
    'npx freellmapi setup-codex --undo',
  ];
  if (ctx.os === 'windows' && eff === 'both') {
    lines.push(comment(t.code.winBoth), '# npx freellmapi setup-codex --undo');
  }
  lines.push(comment(t.reopen));
  return lines.join('\n');
}

/** [check, fix] tuples matching the guide's per-step checkpoint. */
export function codexInstallCheck(locale: Locale, ctx: Ctx): [string, string] {
  return CODEX_SURFACE[locale].checkInstall[codexEffectiveSurface(ctx)];
}
export function codexConnectCheck(locale: Locale): [string, string] {
  return CODEX_SURFACE[locale].checkConnect;
}
export function codexOwnCheck(locale: Locale, ctx?: Ctx): [string, string] {
  return ctx && codexEffectiveSurface(ctx) === 'desktop' ? CODEX_SURFACE[locale].checkOwnDesktop : CODEX_SURFACE[locale].checkOwn;
}
