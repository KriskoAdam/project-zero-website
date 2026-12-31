import type { Locale } from '@/lib/content';

/**
 * Claude has two separate forms (checked against the guide's existing
 * SURFACE notes, 2026-12-31): the Claude Desktop app you click in, and
 * Claude Code in a terminal. Unlike OpenCode their settings are NOT shared:
 * - Claude Desktop ignores `npx freellmapi setup-claude` and the terminal
 *   Claude Code settings. FreeLLMAPI reaches the app only through its own
 *   Developer > Configure Third-Party Inference form (Gateway, Static API
 *   key), after signing out of any Anthropic account.
 * - `setup-claude` (and `doctor`) connect/check terminal Claude Code only.
 * - Desktop-only must therefore never force a Claude Code install,
 *   setup-claude or doctor. Both = Gateway in the app AND setup-claude in
 *   the terminal, done and tested separately.
 * - In Gateway mode Anthropic cloud sessions and Remote Control are off,
 *   model names are labels routed to free models (not real Claude), and a
 *   missing form or a rejected model name means the terminal route is the
 *   fallback. Returning to a normal account is Anthropic sign-in in the app.
 *
 * Wiring: insert the strings returned by the helpers below AFTER the guide
 * localizes its English code blocks (they are already localized, like
 * OCFORM). The main text tells the user to copy a value; the exact base URL
 * appears only as the value of the copy field / the {url} line inside the
 * connect block, never as something to type or edit. It has no /v1 ending.
 */
export type ClaudeSurface = 'desktop' | 'terminal' | 'both';
export const CLAUDE_SURFACES: ClaudeSurface[] = ['desktop', 'terminal', 'both'];
export type ClaudeOs = 'windows' | 'macos' | 'linux';

export const CLAUDE_DOWNLOAD = { page: 'https://claude.com/download' };

export type ClaudeCopyField = { id: 'baseUrl' | 'apiKey'; label: string; value: string; hint: string };

export type ClaudeText = {
  q: string; help: string;
  labels: Record<ClaudeSurface, string>; descs: Record<ClaudeSurface, string>;
  separate: string; desktopOnly: string; terminalGate: string;
  body: Record<ClaudeSurface, string>;
  installDesktop: Record<ClaudeOs, string>; installDesktopOwn: Record<ClaudeOs, string>;
  installBothNote: string;
  connectDesktop: string; connectBothNote: string; connectTerminalNote: string;
  testDesktop: string; limits: string; modelLabels: string; returnToAnthropic: string;
  checkDesktop: string; fixDesktop: string;
  checkInstallDesktop: string; fixInstallDesktop: string; checkInstallDesktopOwn: string; fixInstallDesktopOwn: string; ownBodyDesktop: string;
  checkTerminal: string; fixTerminal: string;
  checkBoth: string; fixBoth: string;
  ownDesktop: string; ownTerminalNote: string; ownBothNote: string;
  checkOwnDesktop: string; fixOwnDesktop: string;
  checkOwnTerminal: string; fixOwnTerminal: string;
  checkOwnBoth: string; fixOwnBoth: string;
  copyFields: { baseUrl: string; baseUrlHint: string; apiKey: string; apiKeyHint: string };
};

export const CLAUDE_SURFACE: Record<Locale, ClaudeText> = {
  en: {
    q: 'How do you want to use Claude?',
    help: 'Claude exists twice: the Claude Desktop app you click in, and Claude Code in a terminal you type in. Both can use FreeLLMAPI, but unlike OpenCode they do not share settings — each one is connected separately. Pick one, or both.',
    labels: { desktop: 'Claude Desktop app', terminal: 'Claude Code in Terminal', both: 'Both: Desktop + Terminal' },
    descs: { desktop: 'Normal program with a window and mouse. Chat and Code inside the app. No terminal install.', terminal: 'Type commands in a terminal window.', both: 'Install both and connect each one separately — two settings, not one.' },
    separate: 'Two separate settings: Claude Desktop ignores setup-claude and the terminal Claude Code settings. The Gateway form inside the app connects only the app; setup-claude connects only the terminal. Doing one never does the other.',
    desktopOnly: 'Desktop only means desktop only: do not install Claude Code, do not run setup-claude and do not run doctor for this choice. Those belong only to Terminal and Both.',
    terminalGate: 'Stop — this goal needs a terminal. Full Project Zero and RedteamAgents run in a terminal, and Claude Desktop alone cannot run them. Choose Terminal or Both above to continue with this goal. Desktop only is fine for everyday use of the app, just not for this goal.',
    body: {
      desktop: 'Install the Claude Desktop app like a normal program with the steps below and open it once. In the connect step you connect FreeLLMAPI by clicking inside the app itself. You do not install Claude Code in a terminal for this choice.',
      terminal: 'Install Claude Code in the terminal with the commands below. In the connect step, setup-claude connects it to FreeLLMAPI and doctor checks it. This does not connect the Claude Desktop app.',
      both: 'Install the Claude Desktop app by clicking, and Claude Code with the terminal commands below. Then connect FreeLLMAPI twice, separately: the Gateway form inside the app, and setup-claude in the terminal. Test both sides when you are done.',
    },
    installDesktop: {
      windows: '# 1) Download Claude for Windows from claude.com/download, run the installer and open Claude once.\n# 2) If it asks you to sign in, do not sign in for the FreeLLMAPI route. If you are already signed in, sign out before the connect step.\n# 3) Desktop only: no terminal commands and no Claude Code install.',
      macos: '# 1) Download Claude for Mac from claude.com/download and open the downloaded file. In the window that opens, drag Claude into the Applications folder. Then open Claude once from Applications or Launchpad — not from the downloaded file.\n# 2) If it asks you to sign in, do not sign in for the FreeLLMAPI route. If you are already signed in, sign out before the connect step.\n# 3) Desktop only: no terminal commands and no Claude Code install.',
      linux: '# 1) Claude Desktop on Linux is beta for Ubuntu/Debian only: download that build from claude.com/download, install it and open Claude once.\n# 2) Other Linux systems have no desktop route here — choose Terminal above instead.\n# 3) If it asks you to sign in, do not sign in for the FreeLLMAPI route. If you are already signed in, sign out before the connect step.',
    },
    installDesktopOwn: {
      windows: '# 1) Download Claude for Windows from claude.com/download, run the installer and open Claude once.\n# 2) If it asks you to sign in, sign in with your Anthropic account in the sign-in step.\n# 3) Desktop only: no terminal commands and no Claude Code install.',
      macos: '# 1) Download Claude for Mac from claude.com/download and open the downloaded file. In the window that opens, drag Claude into the Applications folder. Then open Claude once from Applications or Launchpad — not from the downloaded file.\n# 2) If it asks you to sign in, sign in with your Anthropic account in the sign-in step.\n# 3) Desktop only: no terminal commands and no Claude Code install.',
      linux: '# 1) Claude Desktop on Linux is beta for Ubuntu/Debian only: download that build from claude.com/download, install it and open Claude once.\n# 2) Other Linux systems have no desktop route here — choose Terminal above instead.\n# 3) If it asks you to sign in, sign in with your Anthropic account in the sign-in step.',
    },
    installBothNote: '# Desktop part done. The terminal part is separate: the commands below install Claude Code only for the terminal. They do not connect the desktop app.',
    connectDesktop: '# Connect Claude Desktop by clicking. Keep the FreeLLMAPI app running first.\n# 1) Open Claude. If you are signed in to an Anthropic / Claude account, sign out first and do not sign in again for this route. A signed-in account can make the app ignore the gateway.\n# 2) Open Help > Troubleshooting > Enable Developer Mode. The app restarts.\n# 3) Open Developer > Configure Third-Party Inference.\n# 4) Choose Gateway. If the form asks how the API key is given, choose Static API key.\n# 5) Base URL: copy the value from the copy field in this step and paste it exactly as it is. Easier, if you see it: FreeLLMAPI tray / menu-bar icon > Copy Claude URL, then paste. The pasted value must not end in /v1 — do not add anything to it.\n# 6) API key: paste your unified freellmapi-... key from FreeLLMAPI Dashboard > Keys. Not a provider key. Never share this key.\n# 7) Click Test connection. If it fails, do not guess new values: check FreeLLMAPI is running, you are signed out, and both values were pasted exactly, then test again.\n# 8) Click Save & Restart and wait until Claude opens again.\n# 9) Send a tiny test message in Chat, then a tiny test in Code. After each one, FreeLLMAPI Dashboard > Logs must show a new request.',
    connectBothNote: '# Desktop Gateway part done above. Now the separate terminal setting: the command below (setup-claude) connects only Claude Code in the terminal. It does not change the desktop app. Run doctor and a tiny terminal test too.',
    connectTerminalNote: '# Terminal only: setup-claude and doctor below connect and check Claude Code in the terminal only. They do not connect the Claude Desktop app.',
    testDesktop: 'Send a tiny test message in Chat, then a tiny test in Code. After each one, FreeLLMAPI Dashboard > Logs must show a new request with the real provider and model. An answer with no new Logs entry is not proof that FreeLLMAPI was used. Tomorrow: start the FreeLLMAPI app first, then Claude.',
    limits: 'Honest limits: in Gateway mode, Anthropic cloud sessions and Remote Control are off. If after Enable Developer Mode and the restart there is no Developer > Configure Third-Party Inference form, or the app rejects the model name even after you recheck the copied values and Test connection, this desktop version cannot use FreeLLMAPI here. Do not keep guessing settings — switch to Terminal or Both above and use the Claude Code terminal route.',
    modelLabels: 'Model names such as Opus or Sonnet in this mode are only labels. They are not real Claude models: FreeLLMAPI sends the request to a free provider and model, and Logs shows which one really answered.',
    returnToAnthropic: 'To go back to a normal Claude account in the desktop app, use the app Anthropic sign-in option and sign in with your Anthropic account. That is account mode again, not FreeLLMAPI Gateway mode. The terminal Claude Code setting is separate and does not change when the desktop app signs in.',
    checkDesktop: 'Claude opened again after Save & Restart, a tiny Chat test answers, a tiny Code test answers, and FreeLLMAPI Logs shows the new requests.',
    fixDesktop: 'Check in this order: FreeLLMAPI app running, signed out of the Anthropic account in Claude, Base URL and unified key pasted exactly from the copy values (Base URL with no /v1 at the end), then Test connection again. Still no form, or the model name is rejected? Use the Terminal or Both fallback above — desktop only has no setup-claude or doctor fix.',
    checkTerminal: 'claude --version prints a version, a tiny test in terminal Claude Code answers, and FreeLLMAPI Logs shows the request.',
    fixTerminal: 'Open a new terminal if claude is not found. Make sure FreeLLMAPI is running, the unified freellmapi-... key was used, and the address in the command was copied exactly with no /v1 at the end, then run the setup and doctor commands again as shown.',
    checkBoth: 'Both sides pass separately: desktop Chat and Code tests answer with new FreeLLMAPI Logs entries, and a tiny terminal Claude Code test answers with a Logs entry too. One side passing does not prove the other side.',
    fixBoth: 'Fix only the side that fails: the Gateway form and sign-out for the desktop app, setup-claude and doctor for the terminal. Redoing one side never fixes the other, because the settings are separate.',
    ownDesktop: '# Claude Desktop with your own account: open the app and sign in with your Anthropic account.\n# Send a tiny test in Chat and in Code. The model names are your account\'s real models.',
    ownTerminalNote: '# Signing in to the desktop app does not sign in the terminal. Run claude in the terminal and sign in there separately.',
    ownBothNote: '# Sign in separately in the desktop app and in the terminal. The two sign-ins and settings are separate.',
    checkOwnDesktop: 'You are signed in inside the Claude Desktop app and a tiny Chat and Code test answer with your account model.',
    fixOwnDesktop: 'Sign out and sign in again with your Anthropic account inside the app, and check your plan or usage limit.',
    checkOwnTerminal: 'claude --version prints a version and a tiny test in terminal Claude Code answers with your account model.',
    fixOwnTerminal: 'Open a new terminal if claude is not found, run claude and sign in with your Anthropic account, then test again.',
    checkOwnBoth: 'The desktop app and the terminal are each signed in, and a tiny test answers in both.',
    fixOwnBoth: 'Fix the side that fails: sign in again in the app, or run claude and sign in again in the terminal. The sign-ins are separate.',
    checkInstallDesktop: 'Claude Desktop app opens on this computer. For the FreeLLMAPI route you are signed out, or never signed in. No terminal Claude Code was needed.',
    fixInstallDesktop: 'Wrong download for your system? Download again from claude.com/download and install that file. Linux other than Ubuntu/Debian has no desktop route here: choose Terminal above. Still signed in? Sign out before the connect step.',
    checkInstallDesktopOwn: 'Claude Desktop app opens on this computer and you can sign in with your Anthropic account in the next step.',
    fixInstallDesktopOwn: 'Wrong download for your system? Download again from claude.com/download and install that file. Linux other than Ubuntu/Debian has no desktop route here: choose Terminal above.',
    ownBodyDesktop: 'Install the Claude Desktop app like a normal program with the button below and open it once. In the next step you sign in with your Anthropic account inside the app.',
    copyFields: { baseUrl: 'Claude base URL — copy this value', baseUrlHint: 'Paste it into the Gateway Base URL field exactly as it is. It must not end in /v1. Or use Copy Claude URL on the FreeLLMAPI tray / menu-bar icon if you see it.', apiKey: 'Unified FreeLLMAPI key', apiKeyHint: 'Replace this with your real unified freellmapi-... key from FreeLLMAPI Dashboard > Keys, and choose Static API key in the form. Never share it.' },
  },
  sk: {
    q: 'Ako chceš používať Claude?',
    help: 'Claude existuje dvakrát: desktop aplikácia Claude, v ktorej klikaš, a Claude Code v termináli, do ktorého píšeš. Obe vedia používať FreeLLMAPI, ale na rozdiel od OpenCode nezdieľajú nastavenia — každá sa pripája samostatne. Vyber si jednu, alebo obe.',
    labels: { desktop: 'Claude Desktop aplikácia', terminal: 'Claude Code v termináli', both: 'Oboje: Desktop + terminál' },
    descs: { desktop: 'Normálny program s oknom a myšou. Chat aj Code vnútri aplikácie. Bez inštalácie v termináli.', terminal: 'Píšeš príkazy v okne terminálu.', both: 'Nainštaluj obe a každú pripoj samostatne — dve nastavenia, nie jedno.' },
    separate: 'Dve samostatné nastavenia: Claude Desktop ignoruje setup-claude aj nastavenia terminálového Claude Code. Formulár Gateway vnútri aplikácie pripojí len aplikáciu; setup-claude pripojí len terminál. Jedno nikdy neurobí druhé.',
    desktopOnly: 'Len desktop znamená naozaj len desktop: pri tejto voľbe neinštaluj Claude Code, nespúšťaj setup-claude a nespúšťaj doctor. Tie patria len k terminálu a k voľbe Oboje.',
    terminalGate: 'Stop — tento cieľ potrebuje terminál. Celý Project Zero aj RedteamAgents bežia v termináli a samotný Claude Desktop ich spustiť nevie. Na pokračovanie v tomto cieli vyber hore Terminál alebo Oboje. Len desktop je v poriadku na bežné používanie aplikácie, len nie na tento cieľ.',
    body: {
      desktop: 'Nainštaluj Claude Desktop aplikáciu ako normálny program krokmi nižšie a raz ju otvor. V kroku pripojenia pripojíš FreeLLMAPI klikaním priamo v aplikácii. Pri tejto voľbe neinštaluješ Claude Code v termináli.',
      terminal: 'Nainštaluj Claude Code v termináli príkazmi nižšie. V kroku pripojenia ho setup-claude pripojí k FreeLLMAPI a doctor ho skontroluje. Claude Desktop aplikáciu to nepripojí.',
      both: 'Nainštaluj Claude Desktop aplikáciu klikaním a Claude Code terminálovými príkazmi nižšie. Potom pripoj FreeLLMAPI dvakrát, samostatne: formulár Gateway v aplikácii a setup-claude v termináli. Na konci otestuj obe strany.',
    },
    installDesktop: {
      windows: '# 1) Stiahni Claude pre Windows z claude.com/download, spusti inštalátor a raz otvor Claude.\n# 2) Ak pýta prihlásenie, pre FreeLLMAPI cestu sa neprihlasuj. Ak už prihlásený si, pred krokom pripojenia sa odhlás.\n# 3) Len desktop: žiadne terminálové príkazy a žiadna inštalácia Claude Code.',
      macos: '# 1) Stiahni Claude pre Mac z claude.com/download a otvor stiahnutý súbor. V okne, ktoré sa otvorí, pretiahni Claude do priečinka Applications (Aplikácie). Potom raz otvor Claude z Applications alebo z Launchpadu — nie zo stiahnutého súboru.\n# 2) Ak pýta prihlásenie, pre FreeLLMAPI cestu sa neprihlasuj. Ak už prihlásený si, pred krokom pripojenia sa odhlás.\n# 3) Len desktop: žiadne terminálové príkazy a žiadna inštalácia Claude Code.',
      linux: '# 1) Claude Desktop na Linuxe je beta len pre Ubuntu/Debian: stiahni tú verziu z claude.com/download, nainštaluj ju a raz otvor Claude.\n# 2) Iné Linux systémy tu desktop cestu nemajú — vyber hore Terminál.\n# 3) Ak pýta prihlásenie, pre FreeLLMAPI cestu sa neprihlasuj. Ak už prihlásený si, pred krokom pripojenia sa odhlás.',
    },
    installDesktopOwn: {
      windows: '# 1) Stiahni Claude pre Windows z claude.com/download, spusti inštalátor a raz otvor Claude.\n# 2) Ak pýta prihlásenie, v kroku prihlásenia sa prihlás svojím Anthropic účtom.\n# 3) Len desktop: žiadne terminálové príkazy a žiadna inštalácia Claude Code.',
      macos: '# 1) Stiahni Claude pre Mac z claude.com/download a otvor stiahnutý súbor. V okne, ktoré sa otvorí, pretiahni Claude do priečinka Applications (Aplikácie). Potom raz otvor Claude z Applications alebo z Launchpadu — nie zo stiahnutého súboru.\n# 2) Ak pýta prihlásenie, v kroku prihlásenia sa prihlás svojím Anthropic účtom.\n# 3) Len desktop: žiadne terminálové príkazy a žiadna inštalácia Claude Code.',
      linux: '# 1) Claude Desktop na Linuxe je beta len pre Ubuntu/Debian: stiahni tú verziu z claude.com/download, nainštaluj ju a raz otvor Claude.\n# 2) Iné Linux systémy tu desktop cestu nemajú — vyber hore Terminál.\n# 3) Ak pýta prihlásenie, v kroku prihlásenia sa prihlás svojím Anthropic účtom.',
    },
    installBothNote: '# Desktop časť hotová. Terminálová časť je samostatná: príkazy nižšie nainštalujú Claude Code len pre terminál. Desktop aplikáciu nepripoja.',
    connectDesktop: '# Pripoj Claude Desktop klikaním. Najprv nechaj bežať aplikáciu FreeLLMAPI.\n# 1) Otvor Claude. Ak si prihlásený do Anthropic / Claude účtu, najprv sa odhlás a pre túto cestu sa znova neprihlasuj. Prihlásený účet môže spôsobiť, že aplikácia gateway ignoruje.\n# 2) Otvor Help > Troubleshooting > Enable Developer Mode. Aplikácia sa reštartuje.\n# 3) Otvor Developer > Configure Third-Party Inference.\n# 4) Vyber Gateway. Ak sa formulár pýta, ako sa API kľúč odovzdáva, vyber Static API key.\n# 5) Base URL: skopíruj hodnotu z kopírovacieho poľa v tomto kroku a vlož ju presne tak, ako je. Jednoduchšie, ak to vidíš: ikona FreeLLMAPI pri hodinách / v menu bare > Copy Claude URL a potom vlož. Vložená hodnota nesmie končiť na /v1 — nič k nej nepridávaj.\n# 6) API key: vlož svoj jednotný freellmapi-... kľúč z FreeLLMAPI Dashboard > Keys. Nie kľúč poskytovateľa. Tento kľúč nikdy nezdieľaj.\n# 7) Klikni na Test connection. Ak zlyhá, nehádaj nové hodnoty: skontroluj, že FreeLLMAPI beží, že si odhlásený a že obe hodnoty boli vložené presne, a otestuj znova.\n# 8) Klikni na Save & Restart a počkaj, kým sa Claude znova otvorí.\n# 9) Pošli malú testovaciu správu v Chat a potom malý test v Code. Po každom musí FreeLLMAPI Dashboard > Logs ukázať novú požiadavku.',
    connectBothNote: '# Desktop Gateway časť hotová vyššie. Teraz samostatné terminálové nastavenie: príkaz nižšie (setup-claude) pripojí len Claude Code v termináli. Desktop aplikáciu nezmení. Spusti aj doctor a malý terminálový test.',
    connectTerminalNote: '# Len terminál: setup-claude a doctor nižšie pripoja a skontrolujú len Claude Code v termináli. Claude Desktop aplikáciu nepripoja.',
    testDesktop: 'Pošli malú testovaciu správu v Chat a potom malý test v Code. Po každom musí FreeLLMAPI Dashboard > Logs ukázať novú požiadavku so skutočným poskytovateľom a modelom. Odpoveď bez nového záznamu v Logs nie je dôkaz, že sa použilo FreeLLMAPI. Zajtra: najprv spusti aplikáciu FreeLLMAPI, potom Claude.',
    limits: 'Úprimné limity: v režime Gateway sú Anthropic cloud relácie a Remote Control vypnuté. Ak po Enable Developer Mode a reštarte nie je formulár Developer > Configure Third-Party Inference, alebo aplikácia odmietne názov modelu aj po opätovnej kontrole skopírovaných hodnôt a Test connection, táto desktop verzia tu FreeLLMAPI použiť nevie. Nehádaj ďalšie nastavenia — prepni hore na Terminál alebo Oboje a použi terminálovú cestu Claude Code.',
    modelLabels: 'Názvy modelov ako Opus alebo Sonnet sú v tomto režime len štítky. Nie sú to skutočné Claude modely: FreeLLMAPI pošle požiadavku bezplatnému poskytovateľovi a modelu a Logs ukáže, kto naozaj odpovedal.',
    returnToAnthropic: 'Naspäť na normálny Claude účet v desktop aplikácii sa vrátiš tak, že použiješ možnosť prihlásenia cez Anthropic v aplikácii a prihlásiš sa svojím Anthropic účtom. To je znova režim účtu, nie režim FreeLLMAPI Gateway. Nastavenie terminálového Claude Code je samostatné a prihlásením desktop aplikácie sa nezmení.',
    checkDesktop: 'Claude sa po Save & Restart znova otvoril, malý test v Chat odpovedá, malý test v Code odpovedá a FreeLLMAPI Logs ukazuje nové požiadavky.',
    fixDesktop: 'Skontroluj v tomto poradí: aplikácia FreeLLMAPI beží, v Claude si odhlásený z Anthropic účtu, Base URL a jednotný kľúč vložené presne z kopírovacích hodnôt (Base URL bez /v1 na konci), potom znova Test connection. Stále žiadny formulár, alebo je názov modelu odmietnutý? Použi zálohu Terminál alebo Oboje vyššie — len desktop nemá opravu cez setup-claude ani doctor.',
    checkTerminal: 'claude --version vypíše verziu, malý test v terminálovom Claude Code odpovedá a FreeLLMAPI Logs ukazuje požiadavku.',
    fixTerminal: 'Ak sa claude nenájde, otvor nový terminál. Skontroluj, že FreeLLMAPI beží, že bol použitý jednotný freellmapi-... kľúč a že adresa v príkaze bola skopírovaná presne bez /v1 na konci, a nastavovacie aj doctor príkazy spusti znova tak, ako sú ukázané.',
    checkBoth: 'Obe strany prejdú samostatne: testy v desktop Chat aj Code odpovedajú s novými záznamami vo FreeLLMAPI Logs a malý test v terminálovom Claude Code odpovedá tiež so záznamom v Logs. Jedna strana, ktorá prejde, nedokazuje druhú.',
    fixBoth: 'Oprav len stranu, ktorá zlyháva: formulár Gateway a odhlásenie pre desktop aplikáciu, setup-claude a doctor pre terminál. Opakovanie jednej strany nikdy neopraví druhú, lebo nastavenia sú samostatné.',
    ownDesktop: '# Claude Desktop s vlastným účtom: otvor aplikáciu a prihlás sa svojím Anthropic účtom.\n# Pošli malý test v Chat aj v Code. Názvy modelov sú skutočné modely tvojho účtu.',
    ownTerminalNote: '# Prihlásenie do desktop aplikácie neprihlási terminál. Spusti v termináli claude a prihlás sa tam samostatne.',
    ownBothNote: '# Prihlás sa samostatne v desktop aplikácii aj v termináli. Obe prihlásenia aj nastavenia sú samostatné.',
    checkOwnDesktop: 'V Claude Desktop aplikácii si prihlásený a malý test v Chat aj Code odpovedá modelom tvojho účtu.',
    fixOwnDesktop: 'Odhlás sa a znova sa prihlás svojím Anthropic účtom vnútri aplikácie a skontroluj svoj plán alebo limit používania.',
    checkOwnTerminal: 'claude --version vypíše verziu a malý test v terminálovom Claude Code odpovedá modelom tvojho účtu.',
    fixOwnTerminal: 'Ak sa claude nenájde, otvor nový terminál, spusti claude, prihlás sa svojím Anthropic účtom a otestuj znova.',
    checkOwnBoth: 'Desktop aplikácia aj terminál sú každý prihlásené a malý test odpovedá v oboch.',
    fixOwnBoth: 'Oprav stranu, ktorá zlyháva: znova sa prihlás v aplikácii, alebo spusti claude a znova sa prihlás v termináli. Prihlásenia sú samostatné.',
    checkInstallDesktop: 'Claude Desktop aplikácia sa na tomto počítači otvorí. Pre FreeLLMAPI cestu si odhlásený, alebo si sa nikdy neprihlásil. Terminálový Claude Code nebol potrebný.',
    fixInstallDesktop: 'Zlé stiahnutie pre tvoj systém? Stiahni znova z claude.com/download a nainštaluj ten súbor. Linux iný než Ubuntu/Debian tu desktop cestu nemá: vyber hore Terminál. Stále prihlásený? Pred krokom pripojenia sa odhlás.',
    checkInstallDesktopOwn: 'Claude Desktop aplikácia sa na tomto počítači otvorí a v ďalšom kroku sa môžeš prihlásiť svojím Anthropic účtom.',
    fixInstallDesktopOwn: 'Zlé stiahnutie pre tvoj systém? Stiahni znova z claude.com/download a nainštaluj ten súbor. Linux iný než Ubuntu/Debian tu desktop cestu nemá: vyber hore Terminál.',
    ownBodyDesktop: 'Nainštaluj Claude Desktop aplikáciu ako normálny program tlačidlom nižšie a raz ju otvor. V ďalšom kroku sa vnútri aplikácie prihlásiš svojím Anthropic účtom.',
    copyFields: { baseUrl: 'Claude base URL — skopíruj túto hodnotu', baseUrlHint: 'Vlož ju do poľa Gateway Base URL presne tak, ako je. Nesmie končiť na /v1. Alebo použi Copy Claude URL na ikone FreeLLMAPI pri hodinách / v menu bare, ak to vidíš.', apiKey: 'Jednotný FreeLLMAPI kľúč', apiKeyHint: 'Nahraď toto skutočným jednotným freellmapi-... kľúčom z FreeLLMAPI Dashboard > Keys a vo formulári vyber Static API key. Nikdy ho nezdieľaj.' },
  },
  es: {
    q: '¿Cómo quieres usar Claude?',
    help: 'Claude existe dos veces: la app de escritorio Claude, donde haces clic, y Claude Code en un terminal, donde escribes. Ambas pueden usar FreeLLMAPI, pero a diferencia de OpenCode no comparten ajustes: cada una se conecta por separado. Elige una, o ambas.',
    labels: { desktop: 'App Claude Desktop', terminal: 'Claude Code en terminal', both: 'Ambas: Desktop + terminal' },
    descs: { desktop: 'Programa normal con ventana y ratón. Chat y Code dentro de la app. Sin instalación en terminal.', terminal: 'Escribes comandos en una ventana de terminal.', both: 'Instala ambas y conecta cada una por separado: dos ajustes, no uno.' },
    separate: 'Dos ajustes separados: Claude Desktop ignora setup-claude y los ajustes de Claude Code de terminal. El formulario Gateway dentro de la app conecta solo la app; setup-claude conecta solo el terminal. Hacer uno nunca hace el otro.',
    desktopOnly: 'Solo escritorio significa solo escritorio: con esta elección no instales Claude Code, no ejecutes setup-claude y no ejecutes doctor. Eso pertenece solo a Terminal y a Ambas.',
    terminalGate: 'Alto: este objetivo necesita un terminal. Todo Project Zero y RedteamAgents funcionan en un terminal, y Claude Desktop solo no puede ejecutarlos. Elige Terminal o Ambas arriba para seguir con este objetivo. Solo escritorio está bien para usar la app cada día, pero no para este objetivo.',
    body: {
      desktop: 'Instala la app Claude Desktop como un programa normal con los pasos de abajo y ábrela una vez. En el paso de conexión conectarás FreeLLMAPI haciendo clic dentro de la propia app. Con esta elección no instalas Claude Code en un terminal.',
      terminal: 'Instala Claude Code en el terminal con los comandos de abajo. En el paso de conexión, setup-claude lo conecta a FreeLLMAPI y doctor lo comprueba. Esto no conecta la app Claude Desktop.',
      both: 'Instala la app Claude Desktop haciendo clic y Claude Code con los comandos de terminal de abajo. Luego conecta FreeLLMAPI dos veces, por separado: el formulario Gateway dentro de la app y setup-claude en el terminal. Al final prueba ambos lados.',
    },
    installDesktop: {
      windows: '# 1) Descarga Claude para Windows de claude.com/download, ejecuta el instalador y abre Claude una vez.\n# 2) Si pide iniciar sesión, no inicies sesión para la ruta FreeLLMAPI. Si ya tienes sesión iniciada, ciérrala antes del paso de conexión.\n# 3) Solo escritorio: sin comandos de terminal y sin instalar Claude Code.',
      macos: '# 1) Descarga Claude para Mac de claude.com/download y abre el archivo descargado. En la ventana que se abre, arrastra Claude a la carpeta Applications (Aplicaciones). Luego abre Claude una vez desde Applications o Launchpad, no desde el archivo descargado.\n# 2) Si pide iniciar sesión, no inicies sesión para la ruta FreeLLMAPI. Si ya tienes sesión iniciada, ciérrala antes del paso de conexión.\n# 3) Solo escritorio: sin comandos de terminal y sin instalar Claude Code.',
      linux: '# 1) Claude Desktop en Linux es beta solo para Ubuntu/Debian: descarga esa versión de claude.com/download, instálala y abre Claude una vez.\n# 2) Otros sistemas Linux no tienen ruta de escritorio aquí: elige Terminal arriba.\n# 3) Si pide iniciar sesión, no inicies sesión para la ruta FreeLLMAPI. Si ya tienes sesión iniciada, ciérrala antes del paso de conexión.',
    },
    installDesktopOwn: {
      windows: '# 1) Descarga Claude para Windows de claude.com/download, ejecuta el instalador y abre Claude una vez.\n# 2) Si pide iniciar sesión, inicia sesión con tu cuenta Anthropic en el paso de inicio de sesión.\n# 3) Solo escritorio: sin comandos de terminal y sin instalar Claude Code.',
      macos: '# 1) Descarga Claude para Mac de claude.com/download y abre el archivo descargado. En la ventana que se abre, arrastra Claude a la carpeta Applications (Aplicaciones). Luego abre Claude una vez desde Applications o Launchpad, no desde el archivo descargado.\n# 2) Si pide iniciar sesión, inicia sesión con tu cuenta Anthropic en el paso de inicio de sesión.\n# 3) Solo escritorio: sin comandos de terminal y sin instalar Claude Code.',
      linux: '# 1) Claude Desktop en Linux es beta solo para Ubuntu/Debian: descarga esa versión de claude.com/download, instálala y abre Claude una vez.\n# 2) Otros sistemas Linux no tienen ruta de escritorio aquí: elige Terminal arriba.\n# 3) Si pide iniciar sesión, inicia sesión con tu cuenta Anthropic en el paso de inicio de sesión.',
    },
    installBothNote: '# Parte de escritorio hecha. La parte de terminal es separada: los comandos de abajo instalan Claude Code solo para el terminal. No conectan la app de escritorio.',
    connectDesktop: '# Conecta Claude Desktop haciendo clic. Deja primero la app FreeLLMAPI funcionando.\n# 1) Abre Claude. Si tienes sesión iniciada en una cuenta Anthropic / Claude, cierra sesión primero y no vuelvas a iniciar sesión para esta ruta. Una cuenta con sesión iniciada puede hacer que la app ignore el gateway.\n# 2) Abre Help > Troubleshooting > Enable Developer Mode. La app se reinicia.\n# 3) Abre Developer > Configure Third-Party Inference.\n# 4) Elige Gateway. Si el formulario pregunta cómo se entrega la clave API, elige Static API key.\n# 5) Base URL: copia el valor del campo para copiar de este paso y pégalo exactamente como está. Más fácil, si lo ves: icono de FreeLLMAPI junto al reloj / en la barra de menú > Copy Claude URL, y luego pega. El valor pegado no debe terminar en /v1: no le añadas nada.\n# 6) API key: pega tu clave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys. No una clave de proveedor. Nunca compartas esta clave.\n# 7) Haz clic en Test connection. Si falla, no inventes valores nuevos: comprueba que FreeLLMAPI está funcionando, que cerraste sesión y que ambos valores se pegaron exactamente, y prueba otra vez.\n# 8) Haz clic en Save & Restart y espera a que Claude se abra de nuevo.\n# 9) Envía un mensaje de prueba pequeño en Chat y luego una prueba pequeña en Code. Después de cada una, FreeLLMAPI Dashboard > Logs debe mostrar una solicitud nueva.',
    connectBothNote: '# Parte Gateway de escritorio hecha arriba. Ahora el ajuste de terminal separado: el comando de abajo (setup-claude) conecta solo Claude Code en el terminal. No cambia la app de escritorio. Ejecuta también doctor y una prueba pequeña en el terminal.',
    connectTerminalNote: '# Solo terminal: setup-claude y doctor de abajo conectan y comprueban solo Claude Code en el terminal. No conectan la app Claude Desktop.',
    testDesktop: 'Envía un mensaje de prueba pequeño en Chat y luego una prueba pequeña en Code. Después de cada una, FreeLLMAPI Dashboard > Logs debe mostrar una solicitud nueva con el proveedor y el modelo reales. Una respuesta sin una entrada nueva en Logs no prueba que se usó FreeLLMAPI. Mañana: inicia primero la app FreeLLMAPI y luego Claude.',
    limits: 'Límites honestos: en modo Gateway, las sesiones cloud de Anthropic y Remote Control están apagadas. Si después de Enable Developer Mode y el reinicio no hay formulario Developer > Configure Third-Party Inference, o la app rechaza el nombre del modelo incluso después de revisar los valores copiados y Test connection, esta versión de escritorio no puede usar FreeLLMAPI aquí. No sigas inventando ajustes: cambia arriba a Terminal o Ambas y usa la ruta de terminal de Claude Code.',
    modelLabels: 'Nombres de modelo como Opus o Sonnet en este modo son solo etiquetas. No son modelos Claude reales: FreeLLMAPI envía la solicitud a un proveedor y modelo gratuitos, y Logs muestra quién respondió de verdad.',
    returnToAnthropic: 'Para volver a una cuenta Claude normal en la app de escritorio, usa la opción de inicio de sesión de Anthropic de la app e inicia sesión con tu cuenta Anthropic. Eso es otra vez el modo de cuenta, no el modo Gateway de FreeLLMAPI. El ajuste de Claude Code de terminal es separado y no cambia cuando la app de escritorio inicia sesión.',
    checkDesktop: 'Claude se abrió de nuevo tras Save & Restart, una prueba pequeña en Chat responde, una prueba pequeña en Code responde y FreeLLMAPI Logs muestra las solicitudes nuevas.',
    fixDesktop: 'Comprueba en este orden: app FreeLLMAPI funcionando, sesión de la cuenta Anthropic cerrada en Claude, Base URL y clave unificada pegadas exactamente desde los valores para copiar (Base URL sin /v1 al final) y luego Test connection otra vez. ¿Sigue sin formulario o se rechaza el nombre del modelo? Usa el respaldo Terminal o Ambas de arriba: solo escritorio no tiene arreglo con setup-claude ni doctor.',
    checkTerminal: 'claude --version muestra una versión, una prueba pequeña en Claude Code de terminal responde y FreeLLMAPI Logs muestra la solicitud.',
    fixTerminal: 'Abre un terminal nuevo si no se encuentra claude. Comprueba que FreeLLMAPI está funcionando, que se usó la clave unificada freellmapi-... y que la dirección del comando se copió exactamente sin /v1 al final, y ejecuta otra vez los comandos de configuración y doctor como se muestran.',
    checkBoth: 'Ambos lados pasan por separado: las pruebas de Chat y Code de escritorio responden con entradas nuevas en FreeLLMAPI Logs, y una prueba pequeña en Claude Code de terminal responde también con entrada en Logs. Que un lado pase no prueba el otro.',
    fixBoth: 'Arregla solo el lado que falla: el formulario Gateway y el cierre de sesión para la app de escritorio, setup-claude y doctor para el terminal. Repetir un lado nunca arregla el otro, porque los ajustes son separados.',
    ownDesktop: '# Claude Desktop con tu cuenta: abre la app e inicia sesión con tu cuenta Anthropic.\n# Envía una prueba pequeña en Chat y en Code. Los nombres de modelo son los modelos reales de tu cuenta.',
    ownTerminalNote: '# Iniciar sesión en la app de escritorio no inicia sesión en el terminal. Ejecuta claude en el terminal e inicia sesión allí por separado.',
    ownBothNote: '# Inicia sesión por separado en la app de escritorio y en el terminal. Los dos inicios de sesión y ajustes son separados.',
    checkOwnDesktop: 'Tienes sesión iniciada dentro de la app Claude Desktop y una prueba pequeña en Chat y Code responde con el modelo de tu cuenta.',
    fixOwnDesktop: 'Cierra sesión e inicia sesión otra vez con tu cuenta Anthropic dentro de la app, y revisa tu plan o límite de uso.',
    checkOwnTerminal: 'claude --version muestra una versión y una prueba pequeña en Claude Code de terminal responde con el modelo de tu cuenta.',
    fixOwnTerminal: 'Abre un terminal nuevo si no se encuentra claude, ejecuta claude, inicia sesión con tu cuenta Anthropic y prueba otra vez.',
    checkOwnBoth: 'La app de escritorio y el terminal tienen sesión iniciada cada uno, y una prueba pequeña responde en ambos.',
    fixOwnBoth: 'Arregla el lado que falla: inicia sesión otra vez en la app, o ejecuta claude e inicia sesión otra vez en el terminal. Los inicios de sesión son separados.',
    checkInstallDesktop: 'La app Claude Desktop se abre en esta computadora. Para la ruta FreeLLMAPI tienes la sesión cerrada, o nunca iniciaste sesión. No hizo falta Claude Code de terminal.',
    fixInstallDesktop: '¿Descarga equivocada para tu sistema? Descarga otra vez de claude.com/download e instala ese archivo. Linux distinto de Ubuntu/Debian no tiene ruta de escritorio aquí: elige Terminal arriba. ¿Sigues con sesión iniciada? Ciérrala antes del paso de conexión.',
    checkInstallDesktopOwn: 'La app Claude Desktop se abre en esta computadora y en el paso siguiente puedes iniciar sesión con tu cuenta Anthropic.',
    fixInstallDesktopOwn: '¿Descarga equivocada para tu sistema? Descarga otra vez de claude.com/download e instala ese archivo. Linux distinto de Ubuntu/Debian no tiene ruta de escritorio aquí: elige Terminal arriba.',
    ownBodyDesktop: 'Instala la app Claude Desktop como un programa normal con el botón siguiente y ábrela una vez. En el paso siguiente iniciarás sesión con tu cuenta Anthropic dentro de la app.',
    copyFields: { baseUrl: 'Base URL de Claude: copia este valor', baseUrlHint: 'Pégalo en el campo Gateway Base URL exactamente como está. No debe terminar en /v1. O usa Copy Claude URL en el icono de FreeLLMAPI junto al reloj / en la barra de menú si lo ves.', apiKey: 'Clave unificada de FreeLLMAPI', apiKeyHint: 'Reemplaza esto por tu clave unificada freellmapi-... real de FreeLLMAPI Dashboard > Keys y elige Static API key en el formulario. Nunca la compartas.' },
  },
  de: {
    q: 'Wie willst du Claude nutzen?',
    help: 'Claude gibt es zweimal: die Claude-Desktop-App zum Klicken und Claude Code in einem Terminal zum Tippen. Beide können FreeLLMAPI nutzen, aber anders als OpenCode teilen sie keine Einstellungen — jede wird getrennt verbunden. Wähle eine oder beide.',
    labels: { desktop: 'Claude Desktop-App', terminal: 'Claude Code im Terminal', both: 'Beides: Desktop + Terminal' },
    descs: { desktop: 'Normales Programm mit Fenster und Maus. Chat und Code in der App. Keine Terminal-Installation.', terminal: 'Befehle in ein Terminalfenster tippen.', both: 'Beide installieren und jede getrennt verbinden — zwei Einstellungen, nicht eine.' },
    separate: 'Zwei getrennte Einstellungen: Claude Desktop ignoriert setup-claude und die Einstellungen von Claude Code im Terminal. Das Gateway-Formular in der App verbindet nur die App; setup-claude verbindet nur das Terminal. Das eine macht nie das andere.',
    desktopOnly: 'Nur Desktop heißt wirklich nur Desktop: Bei dieser Wahl Claude Code nicht installieren, setup-claude nicht ausführen und doctor nicht ausführen. Die gehören nur zu Terminal und Beides.',
    terminalGate: 'Stopp — dieses Ziel braucht ein Terminal. Das ganze Project Zero und RedteamAgents laufen in einem Terminal, und Claude Desktop allein kann sie nicht ausführen. Wähle oben Terminal oder Beides, um mit diesem Ziel weiterzumachen. Nur Desktop ist für die tägliche App-Nutzung in Ordnung, nur nicht für dieses Ziel.',
    body: {
      desktop: 'Installiere die Claude-Desktop-App wie ein normales Programm mit den Schritten unten und öffne sie einmal. Im Verbindungsschritt verbindest du FreeLLMAPI per Klicken in der App selbst. Bei dieser Wahl installierst du kein Claude Code in einem Terminal.',
      terminal: 'Installiere Claude Code mit den Befehlen unten im Terminal. Im Verbindungsschritt verbindet setup-claude es mit FreeLLMAPI und doctor prüft es. Die Claude-Desktop-App wird dadurch nicht verbunden.',
      both: 'Installiere die Claude-Desktop-App per Klicken und Claude Code mit den Terminal-Befehlen unten. Verbinde FreeLLMAPI dann zweimal getrennt: das Gateway-Formular in der App und setup-claude im Terminal. Teste am Ende beide Seiten.',
    },
    installDesktop: {
      windows: '# 1) Lade Claude für Windows von claude.com/download, führe den Installer aus und öffne Claude einmal.\n# 2) Fragt es nach Anmeldung, melde dich für den FreeLLMAPI-Weg nicht an. Bist du schon angemeldet, melde dich vor dem Verbindungsschritt ab.\n# 3) Nur Desktop: keine Terminal-Befehle und keine Claude-Code-Installation.',
      macos: '# 1) Lade Claude für Mac von claude.com/download und öffne die heruntergeladene Datei. Ziehe Claude in dem Fenster, das sich öffnet, in den Ordner Applications (Programme). Öffne Claude dann einmal aus Applications oder Launchpad — nicht aus der heruntergeladenen Datei.\n# 2) Fragt es nach Anmeldung, melde dich für den FreeLLMAPI-Weg nicht an. Bist du schon angemeldet, melde dich vor dem Verbindungsschritt ab.\n# 3) Nur Desktop: keine Terminal-Befehle und keine Claude-Code-Installation.',
      linux: '# 1) Claude Desktop unter Linux ist Beta nur für Ubuntu/Debian: Lade diese Version von claude.com/download, installiere sie und öffne Claude einmal.\n# 2) Andere Linux-Systeme haben hier keinen Desktop-Weg — wähle oben Terminal.\n# 3) Fragt es nach Anmeldung, melde dich für den FreeLLMAPI-Weg nicht an. Bist du schon angemeldet, melde dich vor dem Verbindungsschritt ab.',
    },
    installDesktopOwn: {
      windows: '# 1) Lade Claude für Windows von claude.com/download, führe den Installer aus und öffne Claude einmal.\n# 2) Fragt es nach Anmeldung, melde dich im Anmeldeschritt mit deinem Anthropic-Konto an.\n# 3) Nur Desktop: keine Terminal-Befehle und keine Claude-Code-Installation.',
      macos: '# 1) Lade Claude für Mac von claude.com/download und öffne die heruntergeladene Datei. Ziehe Claude in dem Fenster, das sich öffnet, in den Ordner Applications (Programme). Öffne Claude dann einmal aus Applications oder Launchpad — nicht aus der heruntergeladenen Datei.\n# 2) Fragt es nach Anmeldung, melde dich im Anmeldeschritt mit deinem Anthropic-Konto an.\n# 3) Nur Desktop: keine Terminal-Befehle und keine Claude-Code-Installation.',
      linux: '# 1) Claude Desktop unter Linux ist Beta nur für Ubuntu/Debian: Lade diese Version von claude.com/download, installiere sie und öffne Claude einmal.\n# 2) Andere Linux-Systeme haben hier keinen Desktop-Weg — wähle oben Terminal.\n# 3) Fragt es nach Anmeldung, melde dich im Anmeldeschritt mit deinem Anthropic-Konto an.',
    },
    installBothNote: '# Desktop-Teil fertig. Der Terminal-Teil ist getrennt: Die Befehle unten installieren Claude Code nur für das Terminal. Sie verbinden die Desktop-App nicht.',
    connectDesktop: '# Verbinde Claude Desktop per Klicken. Lasse zuerst die FreeLLMAPI-App laufen.\n# 1) Öffne Claude. Bist du in einem Anthropic-/Claude-Konto angemeldet, melde dich zuerst ab und melde dich für diesen Weg nicht wieder an. Ein angemeldetes Konto kann dazu führen, dass die App das Gateway ignoriert.\n# 2) Öffne Help > Troubleshooting > Enable Developer Mode. Die App startet neu.\n# 3) Öffne Developer > Configure Third-Party Inference.\n# 4) Wähle Gateway. Fragt das Formular, wie der API-Schlüssel übergeben wird, wähle Static API key.\n# 5) Base URL: Kopiere den Wert aus dem Kopierfeld in diesem Schritt und füge ihn genau so ein. Einfacher, wenn du es siehst: FreeLLMAPI-Symbol bei der Uhr / in der Menüleiste > Copy Claude URL, dann einfügen. Der eingefügte Wert darf nicht auf /v1 enden — füge nichts hinzu.\n# 6) API key: Füge deinen einheitlichen freellmapi-...-Schlüssel aus FreeLLMAPI Dashboard > Keys ein. Kein Anbieterschlüssel. Teile diesen Schlüssel nie.\n# 7) Klicke auf Test connection. Schlägt es fehl, rate keine neuen Werte: Prüfe, ob FreeLLMAPI läuft, du abgemeldet bist und beide Werte genau eingefügt wurden, dann teste erneut.\n# 8) Klicke auf Save & Restart und warte, bis Claude wieder aufgeht.\n# 9) Sende eine kleine Testnachricht in Chat und dann einen kleinen Test in Code. Nach jedem muss FreeLLMAPI Dashboard > Logs eine neue Anfrage zeigen.',
    connectBothNote: '# Desktop-Gateway-Teil oben fertig. Jetzt die getrennte Terminal-Einstellung: Der Befehl unten (setup-claude) verbindet nur Claude Code im Terminal. Er ändert die Desktop-App nicht. Führe auch doctor und einen kleinen Terminal-Test aus.',
    connectTerminalNote: '# Nur Terminal: setup-claude und doctor unten verbinden und prüfen nur Claude Code im Terminal. Sie verbinden die Claude-Desktop-App nicht.',
    testDesktop: 'Sende eine kleine Testnachricht in Chat und dann einen kleinen Test in Code. Nach jedem muss FreeLLMAPI Dashboard > Logs eine neue Anfrage mit dem echten Anbieter und Modell zeigen. Eine Antwort ohne neuen Logs-Eintrag ist kein Beweis, dass FreeLLMAPI genutzt wurde. Morgen: zuerst die FreeLLMAPI-App starten, dann Claude.',
    limits: 'Ehrliche Grenzen: Im Gateway-Modus sind Anthropic-Cloud-Sitzungen und Remote Control aus. Gibt es nach Enable Developer Mode und Neustart kein Formular Developer > Configure Third-Party Inference, oder lehnt die App den Modellnamen auch nach erneuter Prüfung der kopierten Werte und Test connection ab, kann diese Desktop-Version FreeLLMAPI hier nicht nutzen. Rate keine weiteren Einstellungen — wechsle oben zu Terminal oder Beides und nutze den Terminal-Weg von Claude Code.',
    modelLabels: 'Modellnamen wie Opus oder Sonnet sind in diesem Modus nur Etiketten. Es sind keine echten Claude-Modelle: FreeLLMAPI sendet die Anfrage an einen kostenlosen Anbieter und ein kostenloses Modell, und Logs zeigt, wer wirklich geantwortet hat.',
    returnToAnthropic: 'Zurück zu einem normalen Claude-Konto in der Desktop-App geht es über die Anthropic-Anmeldeoption der App: Melde dich mit deinem Anthropic-Konto an. Das ist wieder der Konto-Modus, nicht der FreeLLMAPI-Gateway-Modus. Die Einstellung von Claude Code im Terminal ist getrennt und ändert sich nicht, wenn sich die Desktop-App anmeldet.',
    checkDesktop: 'Claude ist nach Save & Restart wieder aufgegangen, ein kleiner Chat-Test antwortet, ein kleiner Code-Test antwortet und FreeLLMAPI Logs zeigt die neuen Anfragen.',
    fixDesktop: 'Prüfe in dieser Reihenfolge: FreeLLMAPI-App läuft, in Claude vom Anthropic-Konto abgemeldet, Base URL und einheitlicher Schlüssel genau aus den Kopierwerten eingefügt (Base URL ohne /v1 am Ende), dann erneut Test connection. Immer noch kein Formular, oder der Modellname wird abgelehnt? Nutze oben den Ersatz Terminal oder Beides — Nur Desktop hat keine Reparatur über setup-claude oder doctor.',
    checkTerminal: 'claude --version zeigt eine Version, ein kleiner Test in Claude Code im Terminal antwortet und FreeLLMAPI Logs zeigt die Anfrage.',
    fixTerminal: 'Öffne ein neues Terminal, wenn claude nicht gefunden wird. Prüfe, ob FreeLLMAPI läuft, der einheitliche freellmapi-...-Schlüssel genutzt wurde und die Adresse im Befehl genau ohne /v1 am Ende kopiert wurde, dann führe die Setup- und doctor-Befehle erneut wie gezeigt aus.',
    checkBoth: 'Beide Seiten bestehen getrennt: Desktop-Chat- und Code-Tests antworten mit neuen FreeLLMAPI-Logs-Einträgen, und ein kleiner Test in Claude Code im Terminal antwortet ebenfalls mit Logs-Eintrag. Eine bestandene Seite beweist die andere nicht.',
    fixBoth: 'Repariere nur die Seite, die fehlschlägt: Gateway-Formular und Abmeldung für die Desktop-App, setup-claude und doctor für das Terminal. Eine Seite zu wiederholen repariert nie die andere, weil die Einstellungen getrennt sind.',
    ownDesktop: '# Claude Desktop mit eigenem Konto: Öffne die App und melde dich mit deinem Anthropic-Konto an.\n# Sende einen kleinen Test in Chat und in Code. Die Modellnamen sind die echten Modelle deines Kontos.',
    ownTerminalNote: '# Anmeldung in der Desktop-App meldet das Terminal nicht an. Führe im Terminal claude aus und melde dich dort getrennt an.',
    ownBothNote: '# Melde dich getrennt in der Desktop-App und im Terminal an. Die beiden Anmeldungen und Einstellungen sind getrennt.',
    checkOwnDesktop: 'Du bist in der Claude-Desktop-App angemeldet und ein kleiner Chat- und Code-Test antwortet mit dem Modell deines Kontos.',
    fixOwnDesktop: 'Melde dich in der App ab und mit deinem Anthropic-Konto wieder an und prüfe deinen Plan oder dein Nutzungslimit.',
    checkOwnTerminal: 'claude --version zeigt eine Version und ein kleiner Test in Claude Code im Terminal antwortet mit dem Modell deines Kontos.',
    fixOwnTerminal: 'Öffne ein neues Terminal, wenn claude nicht gefunden wird, führe claude aus, melde dich mit deinem Anthropic-Konto an und teste erneut.',
    checkOwnBoth: 'Desktop-App und Terminal sind jeweils angemeldet und ein kleiner Test antwortet in beiden.',
    fixOwnBoth: 'Repariere die Seite, die fehlschlägt: erneut in der App anmelden oder claude ausführen und im Terminal erneut anmelden. Die Anmeldungen sind getrennt.',
    checkInstallDesktop: 'Die Claude-Desktop-App geht auf diesem Computer auf. Für den FreeLLMAPI-Weg bist du abgemeldet oder warst nie angemeldet. Kein Claude Code im Terminal war nötig.',
    fixInstallDesktop: 'Falscher Download für dein System? Lade erneut von claude.com/download und installiere diese Datei. Linux außer Ubuntu/Debian hat hier keinen Desktop-Weg: Wähle oben Terminal. Immer noch angemeldet? Melde dich vor dem Verbindungsschritt ab.',
    checkInstallDesktopOwn: 'Die Claude-Desktop-App geht auf diesem Computer auf und du kannst dich im nächsten Schritt mit deinem Anthropic-Konto anmelden.',
    fixInstallDesktopOwn: 'Falscher Download für dein System? Lade erneut von claude.com/download und installiere diese Datei. Linux außer Ubuntu/Debian hat hier keinen Desktop-Weg: Wähle oben Terminal.',
    ownBodyDesktop: 'Installiere die Claude-Desktop-App wie ein normales Programm mit der Schaltfläche unten und öffne sie einmal. Im nächsten Schritt meldest du dich in der App mit deinem Anthropic-Konto an.',
    copyFields: { baseUrl: 'Claude Base URL — diesen Wert kopieren', baseUrlHint: 'Füge ihn genau so in das Feld Gateway Base URL ein. Er darf nicht auf /v1 enden. Oder nutze Copy Claude URL am FreeLLMAPI-Symbol bei der Uhr / in der Menüleiste, wenn du es siehst.', apiKey: 'Einheitlicher FreeLLMAPI-Schlüssel', apiKeyHint: 'Ersetze dies durch deinen echten einheitlichen freellmapi-...-Schlüssel aus FreeLLMAPI Dashboard > Keys und wähle im Formular Static API key. Teile ihn nie.' },
  },
  fr: {
    q: 'Comment voulez-vous utiliser Claude ?',
    help: 'Claude existe en deux formes : l’application bureau Claude, où l’on clique, et Claude Code dans un terminal, où l’on tape. Les deux peuvent utiliser FreeLLMAPI, mais contrairement à OpenCode elles ne partagent pas leurs réglages — chacune se connecte séparément. Choisissez-en une, ou les deux.',
    labels: { desktop: 'Application Claude Desktop', terminal: 'Claude Code dans le terminal', both: 'Les deux : Desktop + terminal' },
    descs: { desktop: 'Programme normal avec fenêtre et souris. Chat et Code dans l’application. Aucune installation en terminal.', terminal: 'Taper des commandes dans un terminal.', both: 'Installer les deux et connecter chacune séparément — deux réglages, pas un.' },
    separate: 'Deux réglages séparés : Claude Desktop ignore setup-claude et les réglages de Claude Code en terminal. Le formulaire Gateway dans l’application ne connecte que l’application ; setup-claude ne connecte que le terminal. Faire l’un ne fait jamais l’autre.',
    desktopOnly: 'Bureau seulement veut dire bureau seulement : avec ce choix, n’installez pas Claude Code, n’exécutez pas setup-claude et n’exécutez pas doctor. Ils appartiennent seulement à l’option « Terminal » et à l’option « Les deux ».',
    terminalGate: 'Stop — cet objectif a besoin d’un terminal. Tout Project Zero et RedteamAgents tournent dans un terminal, et Claude Desktop seul ne peut pas les lancer. Choisissez « Terminal » ou « Les deux » ci-dessus pour continuer avec cet objectif. Bureau seulement convient à l’usage quotidien de l’application, mais pas à cet objectif.',
    body: {
      desktop: 'Installez l’application Claude Desktop comme un programme normal avec les étapes ci-dessous et ouvrez-la une fois. À l’étape de connexion, vous connecterez FreeLLMAPI en cliquant dans l’application elle-même. Avec ce choix, vous n’installez pas Claude Code dans un terminal.',
      terminal: 'Installez Claude Code dans le terminal avec les commandes ci-dessous. À l’étape de connexion, setup-claude le relie à FreeLLMAPI et doctor le vérifie. Cela ne connecte pas l’application Claude Desktop.',
      both: 'Installez l’application Claude Desktop en cliquant et Claude Code avec les commandes terminal ci-dessous. Connectez ensuite FreeLLMAPI deux fois, séparément : le formulaire Gateway dans l’application et setup-claude dans le terminal. À la fin, testez les deux côtés.',
    },
    installDesktop: {
      windows: '# 1) Téléchargez Claude pour Windows depuis claude.com/download, exécutez l’installateur et ouvrez Claude une fois.\n# 2) S’il demande une connexion, ne vous connectez pas pour la voie FreeLLMAPI. Si vous êtes déjà connecté, déconnectez-vous avant l’étape de connexion.\n# 3) Bureau seulement : aucune commande terminal et aucune installation de Claude Code.',
      macos: '# 1) Téléchargez Claude pour Mac depuis claude.com/download et ouvrez le fichier téléchargé. Dans la fenêtre qui s’ouvre, faites glisser Claude dans le dossier Applications. Ouvrez ensuite Claude une fois depuis Applications ou Launchpad — pas depuis le fichier téléchargé.\n# 2) S’il demande une connexion, ne vous connectez pas pour la voie FreeLLMAPI. Si vous êtes déjà connecté, déconnectez-vous avant l’étape de connexion.\n# 3) Bureau seulement : aucune commande terminal et aucune installation de Claude Code.',
      linux: '# 1) Claude Desktop sous Linux est en bêta pour Ubuntu/Debian seulement : téléchargez cette version depuis claude.com/download, installez-la et ouvrez Claude une fois.\n# 2) Les autres systèmes Linux n’ont pas de voie bureau ici — choisissez Terminal ci-dessus.\n# 3) S’il demande une connexion, ne vous connectez pas pour la voie FreeLLMAPI. Si vous êtes déjà connecté, déconnectez-vous avant l’étape de connexion.',
    },
    installDesktopOwn: {
      windows: '# 1) Téléchargez Claude pour Windows depuis claude.com/download, exécutez l’installateur et ouvrez Claude une fois.\n# 2) S’il demande une connexion, connectez-vous avec votre compte Anthropic à l’étape de connexion.\n# 3) Bureau seulement : aucune commande terminal et aucune installation de Claude Code.',
      macos: '# 1) Téléchargez Claude pour Mac depuis claude.com/download et ouvrez le fichier téléchargé. Dans la fenêtre qui s’ouvre, faites glisser Claude dans le dossier Applications. Ouvrez ensuite Claude une fois depuis Applications ou Launchpad — pas depuis le fichier téléchargé.\n# 2) S’il demande une connexion, connectez-vous avec votre compte Anthropic à l’étape de connexion.\n# 3) Bureau seulement : aucune commande terminal et aucune installation de Claude Code.',
      linux: '# 1) Claude Desktop sous Linux est en bêta pour Ubuntu/Debian seulement : téléchargez cette version depuis claude.com/download, installez-la et ouvrez Claude une fois.\n# 2) Les autres systèmes Linux n’ont pas de voie bureau ici — choisissez Terminal ci-dessus.\n# 3) S’il demande une connexion, connectez-vous avec votre compte Anthropic à l’étape de connexion.',
    },
    installBothNote: '# Partie bureau terminée. La partie terminal est séparée : les commandes ci-dessous installent Claude Code seulement pour le terminal. Elles ne connectent pas l’application bureau.',
    connectDesktop: '# Connectez Claude Desktop en cliquant. Laissez d’abord l’application FreeLLMAPI tourner.\n# 1) Ouvrez Claude. Si vous êtes connecté à un compte Anthropic / Claude, déconnectez-vous d’abord et ne vous reconnectez pas pour cette voie. Un compte connecté peut faire ignorer la gateway par l’application.\n# 2) Ouvrez Help > Troubleshooting > Enable Developer Mode. L’application redémarre.\n# 3) Ouvrez Developer > Configure Third-Party Inference.\n# 4) Choisissez Gateway. Si le formulaire demande comment la clé API est donnée, choisissez Static API key.\n# 5) Base URL : copiez la valeur du champ à copier de cette étape et collez-la exactement telle quelle. Plus simple, si vous le voyez : icône FreeLLMAPI près de l’horloge / dans la barre de menus > Copy Claude URL, puis collez. La valeur collée ne doit pas se terminer par /v1 — n’y ajoutez rien.\n# 6) API key : collez votre clé unifiée freellmapi-... de FreeLLMAPI Dashboard > Keys. Pas une clé de fournisseur. Ne partagez jamais cette clé.\n# 7) Cliquez Test connection. Si cela échoue, n’inventez pas de nouvelles valeurs : vérifiez que FreeLLMAPI tourne, que vous êtes déconnecté et que les deux valeurs ont été collées exactement, puis testez à nouveau.\n# 8) Cliquez Save & Restart et attendez que Claude se rouvre.\n# 9) Envoyez un petit message de test dans Chat, puis un petit test dans Code. Après chacun, FreeLLMAPI Dashboard > Logs doit montrer une nouvelle requête.',
    connectBothNote: '# Partie Gateway bureau terminée ci-dessus. Maintenant le réglage terminal séparé : la commande ci-dessous (setup-claude) ne connecte que Claude Code dans le terminal. Elle ne change pas l’application bureau. Exécutez aussi doctor et un petit test en terminal.',
    connectTerminalNote: '# Terminal seulement : setup-claude et doctor ci-dessous ne connectent et ne vérifient que Claude Code dans le terminal. Ils ne connectent pas l’application Claude Desktop.',
    testDesktop: 'Envoyez un petit message de test dans Chat, puis un petit test dans Code. Après chacun, FreeLLMAPI Dashboard > Logs doit montrer une nouvelle requête avec le fournisseur et le modèle réels. Une réponse sans nouvelle entrée dans Logs ne prouve pas que FreeLLMAPI a été utilisé. Demain : démarrez d’abord l’application FreeLLMAPI, puis Claude.',
    limits: 'Limites honnêtes : en mode Gateway, les sessions cloud Anthropic et Remote Control sont désactivés. Si après Enable Developer Mode et le redémarrage il n’y a pas de formulaire Developer > Configure Third-Party Inference, ou si l’application rejette le nom de modèle même après revérification des valeurs copiées et de Test connection, cette version bureau ne peut pas utiliser FreeLLMAPI ici. N’inventez pas d’autres réglages — passez à l’option « Terminal » ou à l’option « Les deux » ci-dessus et utilisez la voie terminal de Claude Code.',
    modelLabels: 'Les noms de modèles comme Opus ou Sonnet dans ce mode ne sont que des étiquettes. Ce ne sont pas de vrais modèles Claude : FreeLLMAPI envoie la requête à un fournisseur et un modèle gratuits, et Logs montre qui a vraiment répondu.',
    returnToAnthropic: 'Pour revenir à un compte Claude normal dans l’application bureau, utilisez l’option de connexion Anthropic de l’application et connectez-vous avec votre compte Anthropic. C’est à nouveau le mode compte, pas le mode Gateway de FreeLLMAPI. Le réglage de Claude Code en terminal est séparé et ne change pas quand l’application bureau se connecte.',
    checkDesktop: 'Claude s’est rouvert après Save & Restart, un petit test Chat répond, un petit test Code répond et FreeLLMAPI Logs montre les nouvelles requêtes.',
    fixDesktop: 'Vérifiez dans cet ordre : application FreeLLMAPI en marche, déconnecté du compte Anthropic dans Claude, Base URL et clé unifiée collées exactement depuis les valeurs à copier (Base URL sans /v1 à la fin), puis Test connection à nouveau. Toujours pas de formulaire, ou nom de modèle rejeté ? Utilisez le secours « Terminal » ou « Les deux » ci-dessus — bureau seulement n’a pas de réparation par setup-claude ni doctor.',
    checkTerminal: 'claude --version affiche une version, un petit test dans Claude Code en terminal répond et FreeLLMAPI Logs montre la requête.',
    fixTerminal: 'Ouvrez un nouveau terminal si claude est introuvable. Vérifiez que FreeLLMAPI tourne, que la clé unifiée freellmapi-... a été utilisée et que l’adresse de la commande a été copiée exactement sans /v1 à la fin, puis réexécutez les commandes de configuration et doctor comme montrées.',
    checkBoth: 'Les deux côtés passent séparément : les tests Chat et Code bureau répondent avec de nouvelles entrées FreeLLMAPI Logs, et un petit test dans Claude Code en terminal répond aussi avec une entrée Logs. Un côté qui passe ne prouve pas l’autre.',
    fixBoth: 'Réparez seulement le côté qui échoue : le formulaire Gateway et la déconnexion pour l’application bureau, setup-claude et doctor pour le terminal. Refaire un côté ne répare jamais l’autre, car les réglages sont séparés.',
    ownDesktop: '# Claude Desktop avec votre compte : ouvrez l’application et connectez-vous avec votre compte Anthropic.\n# Envoyez un petit test dans Chat et dans Code. Les noms de modèles sont les vrais modèles de votre compte.',
    ownTerminalNote: '# Se connecter à l’application bureau ne connecte pas le terminal. Exécutez claude dans le terminal et connectez-vous là séparément.',
    ownBothNote: '# Connectez-vous séparément dans l’application bureau et dans le terminal. Les deux connexions et réglages sont séparés.',
    checkOwnDesktop: 'Vous êtes connecté dans l’application Claude Desktop et un petit test Chat et Code répond avec le modèle de votre compte.',
    fixOwnDesktop: 'Déconnectez-vous et reconnectez-vous avec votre compte Anthropic dans l’application, et vérifiez votre offre ou limite d’usage.',
    checkOwnTerminal: 'claude --version affiche une version et un petit test dans Claude Code en terminal répond avec le modèle de votre compte.',
    fixOwnTerminal: 'Ouvrez un nouveau terminal si claude est introuvable, exécutez claude, connectez-vous avec votre compte Anthropic, puis testez à nouveau.',
    checkOwnBoth: 'L’application bureau et le terminal sont chacun connectés, et un petit test répond dans les deux.',
    fixOwnBoth: 'Réparez le côté qui échoue : reconnectez-vous dans l’application, ou exécutez claude et reconnectez-vous dans le terminal. Les connexions sont séparées.',
    checkInstallDesktop: 'L’application Claude Desktop s’ouvre sur cet ordinateur. Pour la voie FreeLLMAPI, vous êtes déconnecté, ou jamais connecté. Aucun Claude Code en terminal n’a été nécessaire.',
    fixInstallDesktop: 'Mauvais téléchargement pour votre système ? Retéléchargez depuis claude.com/download et installez ce fichier. Linux autre qu’Ubuntu/Debian n’a pas de voie bureau ici : choisissez Terminal ci-dessus. Toujours connecté ? Déconnectez-vous avant l’étape de connexion.',
    checkInstallDesktopOwn: 'L’application Claude Desktop s’ouvre sur cet ordinateur et vous pourrez vous connecter avec votre compte Anthropic à l’étape suivante.',
    fixInstallDesktopOwn: 'Mauvais téléchargement pour votre système ? Retéléchargez depuis claude.com/download et installez ce fichier. Linux autre qu’Ubuntu/Debian n’a pas de voie bureau ici : choisissez Terminal ci-dessus.',
    ownBodyDesktop: 'Installez l’application Claude Desktop comme un programme normal avec le bouton ci-dessous et ouvrez-la une fois. À l’étape suivante, vous vous connecterez avec votre compte Anthropic dans l’application.',
    copyFields: { baseUrl: 'Base URL Claude — copiez cette valeur', baseUrlHint: 'Collez-la dans le champ Gateway Base URL exactement telle quelle. Elle ne doit pas se terminer par /v1. Ou utilisez Copy Claude URL sur l’icône FreeLLMAPI près de l’horloge / dans la barre de menus si vous le voyez.', apiKey: 'Clé unifiée FreeLLMAPI', apiKeyHint: 'Remplacez ceci par votre vraie clé unifiée freellmapi-... de FreeLLMAPI Dashboard > Keys et choisissez Static API key dans le formulaire. Ne la partagez jamais.' },
  },
  pt: {
    q: 'Como quer usar o Claude?',
    help: 'O Claude existe duas vezes: a aplicação desktop Claude, onde clica, e o Claude Code num terminal, onde escreve. Ambas podem usar o FreeLLMAPI, mas ao contrário do OpenCode não partilham definições — cada uma liga-se separadamente. Escolha uma, ou ambas.',
    labels: { desktop: 'Aplicação Claude Desktop', terminal: 'Claude Code no terminal', both: 'Ambas: Desktop + terminal' },
    descs: { desktop: 'Programa normal com janela e rato. Chat e Code dentro da aplicação. Sem instalação no terminal.', terminal: 'Escrever comandos numa janela de terminal.', both: 'Instale ambas e ligue cada uma separadamente — duas definições, não uma.' },
    separate: 'Duas definições separadas: o Claude Desktop ignora o setup-claude e as definições do Claude Code de terminal. O formulário Gateway dentro da aplicação liga só a aplicação; o setup-claude liga só o terminal. Fazer um nunca faz o outro.',
    desktopOnly: 'Só desktop significa só desktop: com esta escolha não instale o Claude Code, não execute setup-claude e não execute doctor. Isso pertence só a Terminal e a Ambas.',
    terminalGate: 'Pare — este objetivo precisa de um terminal. Todo o Project Zero e o RedteamAgents correm num terminal, e o Claude Desktop sozinho não os consegue executar. Escolha Terminal ou Ambas acima para continuar com este objetivo. Só desktop serve para usar a aplicação no dia a dia, mas não para este objetivo.',
    body: {
      desktop: 'Instale a aplicação Claude Desktop como um programa normal com os passos abaixo e abra-a uma vez. No passo de ligação ligará o FreeLLMAPI a clicar dentro da própria aplicação. Com esta escolha não instala o Claude Code num terminal.',
      terminal: 'Instale o Claude Code no terminal com os comandos abaixo. No passo de ligação, o setup-claude liga-o ao FreeLLMAPI e o doctor verifica-o. Isto não liga a aplicação Claude Desktop.',
      both: 'Instale a aplicação Claude Desktop a clicar e o Claude Code com os comandos de terminal abaixo. Depois ligue o FreeLLMAPI duas vezes, separadamente: o formulário Gateway dentro da aplicação e o setup-claude no terminal. No fim teste ambos os lados.',
    },
    installDesktop: {
      windows: '# 1) Transfira o Claude para Windows de claude.com/download, execute o instalador e abra o Claude uma vez.\n# 2) Se pedir início de sessão, não inicie sessão para a via FreeLLMAPI. Se já tiver sessão iniciada, termine-a antes do passo de ligação.\n# 3) Só desktop: sem comandos de terminal e sem instalar o Claude Code.',
      macos: '# 1) Transfira o Claude para Mac de claude.com/download e abra o ficheiro transferido. Na janela que se abrir, arraste o Claude para a pasta Applications (Aplicações). Depois abra o Claude uma vez a partir de Applications ou do Launchpad — não a partir do ficheiro transferido.\n# 2) Se pedir início de sessão, não inicie sessão para a via FreeLLMAPI. Se já tiver sessão iniciada, termine-a antes do passo de ligação.\n# 3) Só desktop: sem comandos de terminal e sem instalar o Claude Code.',
      linux: '# 1) O Claude Desktop no Linux é beta só para Ubuntu/Debian: transfira essa versão de claude.com/download, instale-a e abra o Claude uma vez.\n# 2) Outros sistemas Linux não têm via desktop aqui — escolha Terminal acima.\n# 3) Se pedir início de sessão, não inicie sessão para a via FreeLLMAPI. Se já tiver sessão iniciada, termine-a antes do passo de ligação.',
    },
    installDesktopOwn: {
      windows: '# 1) Transfira o Claude para Windows de claude.com/download, execute o instalador e abra o Claude uma vez.\n# 2) Se pedir início de sessão, inicie sessão com a sua conta Anthropic no passo de início de sessão.\n# 3) Só desktop: sem comandos de terminal e sem instalar o Claude Code.',
      macos: '# 1) Transfira o Claude para Mac de claude.com/download e abra o ficheiro transferido. Na janela que se abrir, arraste o Claude para a pasta Applications (Aplicações). Depois abra o Claude uma vez a partir de Applications ou do Launchpad — não a partir do ficheiro transferido.\n# 2) Se pedir início de sessão, inicie sessão com a sua conta Anthropic no passo de início de sessão.\n# 3) Só desktop: sem comandos de terminal e sem instalar o Claude Code.',
      linux: '# 1) O Claude Desktop no Linux é beta só para Ubuntu/Debian: transfira essa versão de claude.com/download, instale-a e abra o Claude uma vez.\n# 2) Outros sistemas Linux não têm via desktop aqui — escolha Terminal acima.\n# 3) Se pedir início de sessão, inicie sessão com a sua conta Anthropic no passo de início de sessão.',
    },
    installBothNote: '# Parte desktop feita. A parte de terminal é separada: os comandos abaixo instalam o Claude Code só para o terminal. Não ligam a aplicação desktop.',
    connectDesktop: '# Ligue o Claude Desktop a clicar. Deixe primeiro a aplicação FreeLLMAPI a funcionar.\n# 1) Abra o Claude. Se tiver sessão iniciada numa conta Anthropic / Claude, termine sessão primeiro e não volte a iniciar sessão para esta via. Uma conta com sessão iniciada pode fazer a aplicação ignorar o gateway.\n# 2) Abra Help > Troubleshooting > Enable Developer Mode. A aplicação reinicia.\n# 3) Abra Developer > Configure Third-Party Inference.\n# 4) Escolha Gateway. Se o formulário perguntar como a chave API é entregue, escolha Static API key.\n# 5) Base URL: copie o valor do campo para copiar deste passo e cole-o exatamente como está. Mais fácil, se o vir: ícone do FreeLLMAPI junto ao relógio / na barra de menus > Copy Claude URL, depois cole. O valor colado não deve terminar em /v1 — não lhe acrescente nada.\n# 6) API key: cole a sua chave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys. Não uma chave de fornecedor. Nunca partilhe esta chave.\n# 7) Clique em Test connection. Se falhar, não invente valores novos: confirme que o FreeLLMAPI está a funcionar, que terminou sessão e que ambos os valores foram colados exatamente, e teste outra vez.\n# 8) Clique em Save & Restart e espere que o Claude abra outra vez.\n# 9) Envie uma mensagem de teste pequena no Chat e depois um teste pequeno no Code. Depois de cada um, FreeLLMAPI Dashboard > Logs deve mostrar um pedido novo.',
    connectBothNote: '# Parte Gateway desktop feita acima. Agora a definição de terminal separada: o comando abaixo (setup-claude) liga só o Claude Code no terminal. Não muda a aplicação desktop. Execute também doctor e um teste pequeno no terminal.',
    connectTerminalNote: '# Só terminal: setup-claude e doctor abaixo ligam e verificam só o Claude Code no terminal. Não ligam a aplicação Claude Desktop.',
    testDesktop: 'Envie uma mensagem de teste pequena no Chat e depois um teste pequeno no Code. Depois de cada um, FreeLLMAPI Dashboard > Logs deve mostrar um pedido novo com o fornecedor e o modelo reais. Uma resposta sem entrada nova em Logs não prova que o FreeLLMAPI foi usado. Amanhã: inicie primeiro a aplicação FreeLLMAPI, depois o Claude.',
    limits: 'Limites honestos: em modo Gateway, as sessões cloud da Anthropic e o Remote Control estão desligados. Se depois de Enable Developer Mode e do reinício não houver formulário Developer > Configure Third-Party Inference, ou a aplicação rejeitar o nome do modelo mesmo depois de rever os valores copiados e Test connection, esta versão desktop não consegue usar o FreeLLMAPI aqui. Não continue a inventar definições — mude acima para Terminal ou Ambas e use a via de terminal do Claude Code.',
    modelLabels: 'Nomes de modelo como Opus ou Sonnet neste modo são só etiquetas. Não são modelos Claude reais: o FreeLLMAPI envia o pedido a um fornecedor e modelo gratuitos, e Logs mostra quem respondeu mesmo.',
    returnToAnthropic: 'Para voltar a uma conta Claude normal na aplicação desktop, use a opção de início de sessão Anthropic da aplicação e inicie sessão com a sua conta Anthropic. Isso é outra vez o modo de conta, não o modo Gateway do FreeLLMAPI. A definição do Claude Code de terminal é separada e não muda quando a aplicação desktop inicia sessão.',
    checkDesktop: 'O Claude abriu outra vez após Save & Restart, um teste pequeno no Chat responde, um teste pequeno no Code responde e FreeLLMAPI Logs mostra os pedidos novos.',
    fixDesktop: 'Confirme nesta ordem: aplicação FreeLLMAPI a funcionar, sessão da conta Anthropic terminada no Claude, Base URL e chave unificada coladas exatamente a partir dos valores para copiar (Base URL sem /v1 no fim) e depois Test connection outra vez. Continua sem formulário, ou o nome do modelo é rejeitado? Use a reserva Terminal ou Ambas acima — só desktop não tem reparação com setup-claude nem doctor.',
    checkTerminal: 'claude --version mostra uma versão, um teste pequeno no Claude Code de terminal responde e FreeLLMAPI Logs mostra o pedido.',
    fixTerminal: 'Abra um terminal novo se claude não for encontrado. Confirme que o FreeLLMAPI está a funcionar, que foi usada a chave unificada freellmapi-... e que o endereço do comando foi copiado exatamente sem /v1 no fim, e execute outra vez os comandos de configuração e doctor como mostrados.',
    checkBoth: 'Ambos os lados passam separadamente: os testes Chat e Code desktop respondem com entradas novas em FreeLLMAPI Logs, e um teste pequeno no Claude Code de terminal responde também com entrada em Logs. Um lado passar não prova o outro.',
    fixBoth: 'Repare só o lado que falha: o formulário Gateway e o fim de sessão para a aplicação desktop, setup-claude e doctor para o terminal. Repetir um lado nunca repara o outro, porque as definições são separadas.',
    ownDesktop: '# Claude Desktop com a sua conta: abra a aplicação e inicie sessão com a sua conta Anthropic.\n# Envie um teste pequeno no Chat e no Code. Os nomes de modelo são os modelos reais da sua conta.',
    ownTerminalNote: '# Iniciar sessão na aplicação desktop não inicia sessão no terminal. Execute claude no terminal e inicie sessão lá separadamente.',
    ownBothNote: '# Inicie sessão separadamente na aplicação desktop e no terminal. Os dois inícios de sessão e definições são separados.',
    checkOwnDesktop: 'Tem sessão iniciada dentro da aplicação Claude Desktop e um teste pequeno no Chat e no Code responde com o modelo da sua conta.',
    fixOwnDesktop: 'Termine sessão e inicie sessão outra vez com a sua conta Anthropic dentro da aplicação e confirme o plano ou limite de utilização.',
    checkOwnTerminal: 'claude --version mostra uma versão e um teste pequeno no Claude Code de terminal responde com o modelo da sua conta.',
    fixOwnTerminal: 'Abra um terminal novo se claude não for encontrado, execute claude, inicie sessão com a sua conta Anthropic e teste outra vez.',
    checkOwnBoth: 'A aplicação desktop e o terminal têm sessão iniciada cada um, e um teste pequeno responde em ambos.',
    fixOwnBoth: 'Repare o lado que falha: inicie sessão outra vez na aplicação, ou execute claude e inicie sessão outra vez no terminal. Os inícios de sessão são separados.',
    checkInstallDesktop: 'A aplicação Claude Desktop abre neste computador. Para a via FreeLLMAPI tem a sessão terminada, ou nunca iniciou sessão. Não foi preciso Claude Code de terminal.',
    fixInstallDesktop: 'Transferência errada para o seu sistema? Transfira outra vez de claude.com/download e instale esse ficheiro. Linux diferente de Ubuntu/Debian não tem via desktop aqui: escolha Terminal acima. Ainda com sessão iniciada? Termine-a antes do passo de ligação.',
    checkInstallDesktopOwn: 'A aplicação Claude Desktop abre neste computador e no passo seguinte pode iniciar sessão com a sua conta Anthropic.',
    fixInstallDesktopOwn: 'Transferência errada para o seu sistema? Transfira outra vez de claude.com/download e instale esse ficheiro. Linux diferente de Ubuntu/Debian não tem via desktop aqui: escolha Terminal acima.',
    ownBodyDesktop: 'Instale a aplicação Claude Desktop como um programa normal com o botão abaixo e abra-a uma vez. No passo seguinte iniciará sessão com a sua conta Anthropic dentro da aplicação.',
    copyFields: { baseUrl: 'Base URL do Claude — copie este valor', baseUrlHint: 'Cole-o no campo Gateway Base URL exatamente como está. Não deve terminar em /v1. Ou use Copy Claude URL no ícone do FreeLLMAPI junto ao relógio / na barra de menus, se o vir.', apiKey: 'Chave unificada do FreeLLMAPI', apiKeyHint: 'Substitua isto pela sua chave unificada freellmapi-... real de FreeLLMAPI Dashboard > Keys e escolha Static API key no formulário. Nunca a partilhe.' },
  },
  ja: {
    q: 'Claude をどう使いたいですか？',
    help: 'Claude には2つの形があります。クリックして使う Claude デスクトップアプリと、入力して使うターミナルの Claude Code です。どちらも FreeLLMAPI を使えますが、OpenCode と違い設定は共有されません。それぞれ別々に接続します。1つ、または両方を選んでください。',
    labels: { desktop: 'Claude デスクトップアプリ', terminal: 'ターミナルの Claude Code', both: '両方：Desktop + ターミナル' },
    descs: { desktop: 'ウィンドウとマウスの普通のプログラム。アプリ内の Chat と Code。ターミナルへのインストールなし。', terminal: 'ターミナルウィンドウにコマンドを入力。', both: '両方インストールし、それぞれ別々に接続 — 設定は1つではなく2つ。' },
    separate: '設定は2つに分かれています：Claude Desktop は setup-claude とターミナルの Claude Code 設定を無視します。アプリ内の Gateway フォームはアプリだけを接続し、setup-claude はターミナルだけを接続します。一方をやっても、もう一方は決して完了しません。',
    desktopOnly: 'デスクトップのみは本当にデスクトップのみです。この選択では Claude Code をインストールせず、setup-claude も doctor も実行しないでください。それらはターミナルと「両方」専用です。',
    terminalGate: '止まってください — この目標にはターミナルが必要です。Project Zero 全体と RedteamAgents はターミナルで動き、Claude Desktop だけでは実行できません。この目標を続けるには、上でターミナルか両方を選んでください。デスクトップのみは日常のアプリ使用には問題ありませんが、この目標には使えません。',
    body: {
      desktop: '下の手順で Claude デスクトップアプリを普通のプログラムとしてインストールし、一度開いてください。接続ステップでは、アプリ自体の中でクリックして FreeLLMAPI を接続します。この選択ではターミナルに Claude Code をインストールしません。',
      terminal: '下のコマンドでターミナルに Claude Code をインストールしてください。接続ステップでは setup-claude が FreeLLMAPI に接続し、doctor が確認します。これで Claude デスクトップアプリは接続されません。',
      both: 'クリックで Claude デスクトップアプリを、下のターミナルコマンドで Claude Code をインストールしてください。その後 FreeLLMAPI を2回、別々に接続します：アプリ内の Gateway フォームと、ターミナルの setup-claude です。最後に両側をテストしてください。',
    },
    installDesktop: {
      windows: '# 1) claude.com/download から Windows 用 Claude をダウンロードし、インストーラーを実行して Claude を一度開く。\n# 2) サインインを求められたら、FreeLLMAPI の経路ではサインインしない。すでにサインインしている場合は、接続ステップの前にサインアウトする。\n# 3) デスクトップのみ：ターミナルコマンドも Claude Code のインストールもなし。',
      macos: '# 1) claude.com/download から Mac 用 Claude をダウンロードして、ダウンロードしたファイルを開く。開いたウィンドウで Claude を Applications（アプリケーション）フォルダーにドラッグする。その後、ダウンロードしたファイルからではなく、Applications または Launchpad から Claude を一度開く。\n# 2) サインインを求められたら、FreeLLMAPI の経路ではサインインしない。すでにサインインしている場合は、接続ステップの前にサインアウトする。\n# 3) デスクトップのみ：ターミナルコマンドも Claude Code のインストールもなし。',
      linux: '# 1) Linux の Claude Desktop は Ubuntu/Debian のみのベータです。claude.com/download からその版をダウンロードしてインストールし、Claude を一度開く。\n# 2) 他の Linux システムにはここにデスクトップ経路がありません — 上でターミナルを選んでください。\n# 3) サインインを求められたら、FreeLLMAPI の経路ではサインインしない。すでにサインインしている場合は、接続ステップの前にサインアウトする。',
    },
    installDesktopOwn: {
      windows: '# 1) claude.com/download から Windows 用 Claude をダウンロードし、インストーラーを実行して Claude を一度開く。\n# 2) サインインを求められたら、サインインステップで Anthropic アカウントでサインインする。\n# 3) デスクトップのみ：ターミナルコマンドも Claude Code のインストールもなし。',
      macos: '# 1) claude.com/download から Mac 用 Claude をダウンロードして、ダウンロードしたファイルを開く。開いたウィンドウで Claude を Applications（アプリケーション）フォルダーにドラッグする。その後、ダウンロードしたファイルからではなく、Applications または Launchpad から Claude を一度開く。\n# 2) サインインを求められたら、サインインステップで Anthropic アカウントでサインインする。\n# 3) デスクトップのみ：ターミナルコマンドも Claude Code のインストールもなし。',
      linux: '# 1) Linux の Claude Desktop は Ubuntu/Debian のみのベータです。claude.com/download からその版をダウンロードしてインストールし、Claude を一度開く。\n# 2) 他の Linux システムにはここにデスクトップ経路がありません — 上でターミナルを選んでください。\n# 3) サインインを求められたら、サインインステップで Anthropic アカウントでサインインする。',
    },
    installBothNote: '# デスクトップ部分は完了。ターミナル部分は別です：下のコマンドはターミナル専用に Claude Code をインストールします。デスクトップアプリは接続されません。',
    connectDesktop: '# クリックで Claude Desktop を接続します。まず FreeLLMAPI アプリを動かしたままにしてください。\n# 1) Claude を開く。Anthropic / Claude アカウントにサインインしている場合は、まずサインアウトし、この経路では再びサインインしない。サインインしたアカウントがあると、アプリがゲートウェイを無視することがあります。\n# 2) Help > Troubleshooting > Enable Developer Mode を開く。アプリが再起動します。\n# 3) Developer > Configure Third-Party Inference を開く。\n# 4) Gateway を選ぶ。フォームが API キーの渡し方を聞いたら Static API key を選ぶ。\n# 5) Base URL：このステップのコピー欄の値をコピーし、そのまま正確に貼り付ける。見える場合はもっと簡単です：時計近く／メニューバーの FreeLLMAPI アイコン > Copy Claude URL、その後貼り付け。貼り付けた値は /v1 で終わってはいけません — 何も追加しないでください。\n# 6) API key：FreeLLMAPI Dashboard > Keys の統一 freellmapi-... キーを貼り付ける。プロバイダーのキーではありません。このキーは決して共有しないでください。\n# 7) Test connection をクリック。失敗したら新しい値を推測しないでください：FreeLLMAPI が動いていること、サインアウトしていること、両方の値が正確に貼り付けられたことを確認し、もう一度テストします。\n# 8) Save & Restart をクリックし、Claude が再び開くまで待つ。\n# 9) Chat に小さなテストメッセージを送り、次に Code で小さなテストをする。毎回、FreeLLMAPI Dashboard > Logs に新しいリクエストが表示されなければなりません。',
    connectBothNote: '# 上でデスクトップ Gateway 部分は完了。次は別のターミナル設定です：下のコマンド（setup-claude）はターミナルの Claude Code だけを接続します。デスクトップアプリは変わりません。doctor と小さなターミナルテストも実行してください。',
    connectTerminalNote: '# ターミナルのみ：下の setup-claude と doctor はターミナルの Claude Code だけを接続・確認します。Claude デスクトップアプリは接続されません。',
    testDesktop: 'Chat に小さなテストメッセージを送り、次に Code で小さなテストをしてください。毎回、FreeLLMAPI Dashboard > Logs に実際のプロバイダーとモデル付きの新しいリクエストが表示されなければなりません。新しい Logs 項目のない回答は、FreeLLMAPI が使われた証拠にはなりません。明日はまず FreeLLMAPI アプリ、次に Claude を起動してください。',
    limits: '正直な制限：Gateway モードでは Anthropic クラウドセッションと Remote Control はオフです。Enable Developer Mode と再起動の後に Developer > Configure Third-Party Inference フォームがない場合、またはコピーした値と Test connection を再確認してもアプリがモデル名を拒否する場合は、このデスクトップ版はここで FreeLLMAPI を使えません。設定を推測し続けず、上でターミナルか両方に切り替えて Claude Code のターミナル経路を使ってください。',
    modelLabels: 'このモードで Opus や Sonnet といったモデル名は単なるラベルです。実際の Claude モデルではありません：FreeLLMAPI は無料のプロバイダーとモデルにリクエストを送り、Logs に実際に答えたものが表示されます。',
    returnToAnthropic: 'デスクトップアプリで通常の Claude アカウントに戻るには、アプリの Anthropic サインイン選択肢を使い、Anthropic アカウントでサインインしてください。それは再びアカウントモードであり、FreeLLMAPI Gateway モードではありません。ターミナルの Claude Code 設定は別で、デスクトップアプリがサインインしても変わりません。',
    checkDesktop: 'Save & Restart の後に Claude が再び開き、小さな Chat テストが答え、小さな Code テストが答え、FreeLLMAPI Logs に新しいリクエストが表示されます。',
    fixDesktop: 'この順序で確認してください：FreeLLMAPI アプリが動いている、Claude で Anthropic アカウントからサインアウトしている、Base URL と統一キーがコピー値から正確に貼り付けられている（Base URL の末尾に /v1 なし）、その後もう一度 Test connection。それでもフォームがない、またはモデル名が拒否されますか？上のターミナルか両方の代替を使ってください — デスクトップのみには setup-claude や doctor による修復はありません。',
    checkTerminal: 'claude --version がバージョンを表示し、ターミナルの Claude Code の小さなテストが答え、FreeLLMAPI Logs にリクエストが表示されます。',
    fixTerminal: 'claude が見つからない場合は新しいターミナルを開いてください。FreeLLMAPI が動いていること、統一 freellmapi-... キーが使われたこと、コマンドのアドレスが末尾に /v1 なしで正確にコピーされたことを確認し、表示どおりセットアップと doctor コマンドをもう一度実行してください。',
    checkBoth: '両側が別々に合格します：デスクトップの Chat と Code テストが新しい FreeLLMAPI Logs 項目付きで答え、ターミナルの Claude Code の小さなテストも Logs 項目付きで答えます。一方が合格しても、もう一方の証明にはなりません。',
    fixBoth: '失敗している側だけを直してください：デスクトップアプリは Gateway フォームとサインアウト、ターミナルは setup-claude と doctor。設定が分かれているため、一方をやり直してももう一方は決して直りません。',
    ownDesktop: '# 自分のアカウントで Claude Desktop：アプリを開き、Anthropic アカウントでサインインする。\n# Chat と Code で小さなテストを送ってください。モデル名はアカウントの実際のモデルです。',
    ownTerminalNote: '# デスクトップアプリへのサインインではターミナルはサインインされません。ターミナルで claude を実行し、そこで別々にサインインしてください。',
    ownBothNote: '# デスクトップアプリとターミナルで別々にサインインしてください。2つのサインインと設定は分かれています。',
    checkOwnDesktop: 'Claude デスクトップアプリ内でサインインしており、小さな Chat と Code テストがアカウントのモデルで答えます。',
    fixOwnDesktop: 'アプリ内でサインアウトし、Anthropic アカウントでもう一度サインインして、プランや使用上限を確認してください。自分のアカウントには',
    checkOwnTerminal: 'claude --version がバージョンを表示し、ターミナルの Claude Code の小さなテストがアカウントのモデルで答えます。',
    fixOwnTerminal: 'claude が見つからない場合は新しいターミナルを開き、claude を実行し、Anthropic アカウントでサインインして、もう一度テストしてください。',
    checkOwnBoth: 'デスクトップアプリとターミナルがそれぞれサインインしており、小さなテストが両方で答えます。',
    fixOwnBoth: '失敗している側を直してください：アプリでもう一度サインインするか、claude を実行してターミナルでもう一度サインインします。サインインは分かれています。',
    checkInstallDesktop: 'Claude デスクトップアプリがこのコンピューターで開きます。FreeLLMAPI 経路ではサインアウトしているか、一度もサインインしていません。ターミナルの Claude Code は不要でした。',
    fixInstallDesktop: 'システムに合わないダウンロードですか？claude.com/download から再ダウンロードしてそのファイルをインストールしてください。Ubuntu/Debian 以外の Linux にはここにデスクトップ経路がありません：上でターミナルを選んでください。まだサインインしていますか？接続ステップの前にサインアウトしてください。',
    checkInstallDesktopOwn: 'Claude デスクトップアプリがこのコンピューターで開き、次のステップで Anthropic アカウントにサインインできます。',
    fixInstallDesktopOwn: 'システムに合わないダウンロードですか？claude.com/download から再ダウンロードしてそのファイルをインストールしてください。Ubuntu/Debian 以外の Linux にはここにデスクトップ経路がありません：上でターミナルを選んでください。',
    ownBodyDesktop: '下のボタンで Claude デスクトップアプリを通常のプログラムとしてインストールし、一度開いてください。次のステップでアプリ内から Anthropic アカウントにサインインします。',
    copyFields: { baseUrl: 'Claude base URL — この値をコピー', baseUrlHint: 'Gateway Base URL 欄にそのまま正確に貼り付けてください。/v1 で終わってはいけません。または、見える場合は時計近く／メニューバーの FreeLLMAPI アイコンの Copy Claude URL を使ってください。', apiKey: '統一 FreeLLMAPI キー', apiKeyHint: 'これを FreeLLMAPI Dashboard > Keys の実際の統一 freellmapi-... キーに置き換え、フォームで Static API key を選んでください。決して共有しないでください。' },
  },
};


/** Beginner location/model-choice notes appended to the desktop connect
 *  block: where sign-out and the Help menu actually are, and which model
 *  label to pick after Save & Restart before the Chat/Code tests. */
const CLAUDE_DESKTOP_NOTES: Record<Locale, { signOut: string; help: string; model: string }> = {
  en: { signOut: 'Where sign-out is: click your name or profile picture inside Claude, then choose Sign out. If you see a sign-in screen instead of your name, you are already signed out — do not sign in for this route.', help: 'Where the Help menu is: on Mac it is in the menu bar at the very top of the screen while Claude is the active app; on Windows/Linux it is in the menu at the top of the Claude window. Help > Troubleshooting > Enable Developer Mode is inside that Help menu.', model: 'After Save & Restart, before testing: open a new Chat, click the model name near the message box and pick a Sonnet or Haiku label (Haiku is usually the fastest free route). Do the same in Code. These names are labels routed to free models, not real Claude — Logs shows what really answered. If no model can be picked, recheck Test connection above.' },
  sk: { signOut: 'Kde je odhlásenie: klikni v Claude na svoje meno alebo profilový obrázok a vyber Sign out (Odhlásiť sa). Ak namiesto mena vidíš prihlasovaciu obrazovku, už si odhlásený — pre túto cestu sa neprihlasuj.', help: 'Kde je menu Help: na Macu je v lište menu úplne hore na obrazovke, keď je Claude aktívna aplikácia; na Windowse/Linuxe je v menu hore v okne Claude. Help > Troubleshooting > Enable Developer Mode je vnútri tohto menu Help.', model: 'Po Save & Restart, pred testovaním: otvor nový Chat, klikni na názov modelu pri políčku správy a vyber štítok Sonnet alebo Haiku (Haiku býva najrýchlejšia bezplatná cesta). To isté urob v Code. Tieto názvy sú štítky smerované na bezplatné modely, nie skutočný Claude — Logs ukáže, čo naozaj odpovedalo. Ak sa model vybrať nedá, znova skontroluj Test connection vyššie.' },
  es: { signOut: 'Dónde está cerrar sesión: haz clic en tu nombre o foto de perfil dentro de Claude y elige Sign out (Cerrar sesión). Si en lugar de tu nombre ves una pantalla de inicio de sesión, ya cerraste sesión: no inicies sesión para esta ruta.', help: 'Dónde está el menú Help: en Mac está en la barra de menú en lo más alto de la pantalla mientras Claude es la app activa; en Windows/Linux está en el menú en la parte superior de la ventana de Claude. Help > Troubleshooting > Enable Developer Mode está dentro de ese menú Help.', model: 'Después de Save & Restart, antes de probar: abre un Chat nuevo, haz clic en el nombre del modelo junto al cuadro de mensaje y elige una etiqueta Sonnet o Haiku (Haiku suele ser la ruta gratuita más rápida). Haz lo mismo en Code. Esos nombres son etiquetas dirigidas a modelos gratuitos, no Claude real: Logs muestra qué respondió de verdad. Si no se puede elegir modelo, revisa otra vez Test connection arriba.' },
  de: { signOut: 'Wo Abmelden ist: Klicke in Claude auf deinen Namen oder dein Profilbild und wähle Sign out (Abmelden). Siehst du statt deines Namens einen Anmeldebildschirm, bist du schon abgemeldet — melde dich für diesen Weg nicht an.', help: 'Wo das Help-Menü ist: Auf dem Mac ist es in der Menüleiste ganz oben auf dem Bildschirm, solange Claude die aktive App ist; unter Windows/Linux ist es im Menü oben im Claude-Fenster. Help > Troubleshooting > Enable Developer Mode ist in diesem Help-Menü.', model: 'Nach Save & Restart, vor dem Testen: Öffne einen neuen Chat, klicke auf den Modellnamen beim Nachrichtenfeld und wähle ein Sonnet- oder Haiku-Etikett (Haiku ist meist der schnellste kostenlose Weg). Mache dasselbe in Code. Diese Namen sind Etiketten zu kostenlosen Modellen, kein echtes Claude — Logs zeigt, was wirklich geantwortet hat. Lässt sich kein Modell wählen, prüfe oben Test connection erneut.' },
  fr: { signOut: 'Où se trouve la déconnexion : cliquez sur votre nom ou votre photo de profil dans Claude, puis choisissez Sign out (Se déconnecter). Si vous voyez un écran de connexion au lieu de votre nom, vous êtes déjà déconnecté — ne vous connectez pas pour cette voie.', help: 'Où se trouve le menu Help : sur Mac, il est dans la barre de menus tout en haut de l’écran quand Claude est l’application active ; sous Windows/Linux, il est dans le menu en haut de la fenêtre Claude. Help > Troubleshooting > Enable Developer Mode se trouve dans ce menu Help.', model: 'Après Save & Restart, avant de tester : ouvrez un nouveau Chat, cliquez sur le nom du modèle près du champ de message et choisissez une étiquette Sonnet ou Haiku (Haiku est en général la voie gratuite la plus rapide). Faites de même dans Code. Ces noms sont des étiquettes dirigées vers des modèles gratuits, pas le vrai Claude — Logs montre ce qui a vraiment répondu. Si aucun modèle ne peut être choisi, revérifiez Test connection ci-dessus.' },
  pt: { signOut: 'Onde está sair da conta: clique no seu nome ou foto de perfil dentro do Claude e escolha Sign out (Terminar sessão). Se em vez do nome vir um ecrã de início de sessão, já terminou a sessão — não inicie sessão para esta via.', help: 'Onde está o menu Help: no Mac está na barra de menus bem no topo do ecrã enquanto o Claude é a app ativa; no Windows/Linux está no menu no topo da janela do Claude. Help > Troubleshooting > Enable Developer Mode fica dentro desse menu Help.', model: 'Depois de Save & Restart, antes de testar: abra um Chat novo, clique no nome do modelo junto à caixa de mensagem e escolha um rótulo Sonnet ou Haiku (Haiku costuma ser a via gratuita mais rápida). Faça o mesmo no Code. Esses nomes são rótulos dirigidos a modelos gratuitos, não Claude real — Logs mostra o que respondeu de verdade. Se não der para escolher modelo, volte a verificar Test connection acima.' },
  ja: { signOut: 'サインアウトの場所：Claude 内で自分の名前またはプロフィール写真をクリックし、Sign out（サインアウト）を選びます。名前の代わりにサインイン画面が見える場合はすでにサインアウト済みです — この経路ではサインインしないでください。', help: 'Help メニューの場所：Mac では Claude がアクティブなアプリの間、画面最上部のメニューバーにあります。Windows/Linux では Claude ウィンドウ上部のメニューにあります。Help > Troubleshooting > Enable Developer Mode はその Help メニューの中にあります。', model: 'Save & Restart の後、テスト前に：新しい Chat を開き、メッセージ欄近くのモデル名をクリックして Sonnet または Haiku のラベルを選びます（Haiku が通常いちばん速い無料経路です）。Code でも同じことをします。これらの名前は無料モデルへ向けられるラベルで、本物の Claude ではありません — Logs に実際に答えたものが表示されます。モデルを選べない場合は、上の Test connection を再確認してください。' },
};

/** Exact download variant per OS/chip/distro, appended to install steps. */
const CLAUDE_VARIANT: Record<Locale, { win: string; winArm: string; macArm: string; macIntel: string; linuxDeb: string }> = {
  en: { win: 'Exact variant: on the download page choose Claude for Windows (64-bit / x64) for a normal Intel/AMD PC.', winArm: 'Exact variant: only if your PC is Windows on ARM (Snapdragon), choose the ARM64 Windows build instead of x64.', macArm: 'Exact variant: your Mac is Apple Silicon, so choose the Apple Silicon (arm64) Mac download, not Intel.', macIntel: 'Exact variant: your Mac is Intel, so choose the Intel (x64) Mac download, not Apple Silicon.', linuxDeb: 'Exact variant: download the Ubuntu/Debian .deb build only; install that .deb file (double-click it, or your software centre). Fedora/Arch have no Claude Desktop build here.' },
  sk: { win: 'Presný variant: na stránke sťahovania vyber Claude pre Windows (64-bit / x64) pre bežné Intel/AMD PC.', winArm: 'Presný variant: len ak je tvoje PC Windows on ARM (Snapdragon), vyber ARM64 Windows verziu namiesto x64.', macArm: 'Presný variant: tvoj Mac je Apple Silicon, takže vyber Mac sťahovanie Apple Silicon (arm64), nie Intel.', macIntel: 'Presný variant: tvoj Mac je Intel, takže vyber Mac sťahovanie Intel (x64), nie Apple Silicon.', linuxDeb: 'Presný variant: stiahni len Ubuntu/Debian .deb verziu; nainštaluj ten .deb súbor (dvojklik, alebo centrum softvéru). Fedora/Arch tu Claude Desktop verziu nemajú.' },
  es: { win: 'Variante exacta: en la página de descarga elige Claude para Windows (64 bits / x64) para un PC Intel/AMD normal.', winArm: 'Variante exacta: solo si tu PC es Windows on ARM (Snapdragon), elige la versión Windows ARM64 en lugar de x64.', macArm: 'Variante exacta: tu Mac es Apple Silicon, así que elige la descarga Mac Apple Silicon (arm64), no Intel.', macIntel: 'Variante exacta: tu Mac es Intel, así que elige la descarga Mac Intel (x64), no Apple Silicon.', linuxDeb: 'Variante exacta: descarga solo la versión .deb de Ubuntu/Debian; instala ese archivo .deb (doble clic o tu centro de software). Fedora/Arch no tienen versión Claude Desktop aquí.' },
  de: { win: 'Genau diese Variante: Wähle auf der Download-Seite Claude für Windows (64-Bit / x64) für einen normalen Intel-/AMD-PC.', winArm: 'Genau diese Variante: Nur wenn dein PC Windows on ARM (Snapdragon) ist, wähle die ARM64-Windows-Version statt x64.', macArm: 'Genau diese Variante: Dein Mac ist Apple Silicon, also wähle den Mac-Download Apple Silicon (arm64), nicht Intel.', macIntel: 'Genau diese Variante: Dein Mac ist Intel, also wähle den Mac-Download Intel (x64), nicht Apple Silicon.', linuxDeb: 'Genau diese Variante: Lade nur die Ubuntu-/Debian-.deb-Version; installiere diese .deb-Datei (Doppelklick oder Software-Center). Fedora/Arch haben hier keine Claude-Desktop-Version.' },
  fr: { win: 'Variante exacte : sur la page de téléchargement, choisissez Claude pour Windows (64 bits / x64) pour un PC Intel/AMD normal.', winArm: 'Variante exacte : seulement si votre PC est Windows on ARM (Snapdragon), choisissez la version Windows ARM64 au lieu de x64.', macArm: 'Variante exacte : votre Mac est Apple Silicon, choisissez donc le téléchargement Mac Apple Silicon (arm64), pas Intel.', macIntel: 'Variante exacte : votre Mac est Intel, choisissez donc le téléchargement Mac Intel (x64), pas Apple Silicon.', linuxDeb: 'Variante exacte : téléchargez uniquement la version .deb Ubuntu/Debian ; installez ce fichier .deb (double-clic ou centre de logiciels). Fedora/Arch n’ont pas de version Claude Desktop ici.' },
  pt: { win: 'Variante exata: na página de transferência escolha Claude para Windows (64 bits / x64) para um PC Intel/AMD normal.', winArm: 'Variante exata: só se o seu PC for Windows on ARM (Snapdragon), escolha a versão Windows ARM64 em vez de x64.', macArm: 'Variante exata: o seu Mac é Apple Silicon, por isso escolha a transferência Mac Apple Silicon (arm64), não Intel.', macIntel: 'Variante exata: o seu Mac é Intel, por isso escolha a transferência Mac Intel (x64), não Apple Silicon.', linuxDeb: 'Variante exata: baixe apenas a versão .deb Ubuntu/Debian; instale esse ficheiro .deb (duplo clique ou centro de software). Fedora/Arch não têm versão Claude Desktop aqui.' },
  ja: { win: '正確なバリアント：ダウンロードページで、通常の Intel/AMD PC 用に Windows 版 Claude（64 ビット / x64）を選びます。', winArm: '正確なバリアント：PC が Windows on ARM（Snapdragon）の場合のみ、x64 ではなく ARM64 Windows 版を選びます。', macArm: '正確なバリアント：あなたの Mac は Apple Silicon なので、Intel ではなく Apple Silicon（arm64）Mac 版を選びます。', macIntel: '正確なバリアント：あなたの Mac は Intel なので、Apple Silicon ではなく Intel（x64）Mac 版を選びます。', linuxDeb: '正確なバリアント：Ubuntu/Debian .deb 版だけをダウンロードし、その .deb ファイルをインストールします（ダブルクリックまたはソフトウェアセンター）。Fedora/Arch にはここに Claude Desktop 版がありません。' },
};

/** API-key copy row: nothing to copy there, the user pastes their own key. */
const CLAUDE_APIKEY_HINT: Record<Locale, string> = {
  en: 'Nothing to copy here — this row is only a reminder. In the Gateway form choose Static API key, then paste your own unified freellmapi-... key from FreeLLMAPI Dashboard > Keys into the API key field. Not a provider key, and never share it.',
  sk: 'Tu sa nič nekopíruje — tento riadok je len pripomienka. Vo formulári Gateway vyber Static API key a potom do poľa API key vlož svoj vlastný jednotný freellmapi-... kľúč z FreeLLMAPI Dashboard > Keys. Nie kľúč poskytovateľa a nikdy ho nezdieľaj.',
  es: 'Aquí no se copia nada: esta fila es solo un recordatorio. En el formulario Gateway elige Static API key y luego pega tu propia clave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys en el campo API key. No una clave de proveedor, y nunca la compartas.',
  de: 'Hier wird nichts kopiert — diese Zeile ist nur eine Erinnerung. Wähle im Gateway-Formular Static API key und füge dann deinen eigenen einheitlichen freellmapi-...-Schlüssel aus FreeLLMAPI Dashboard > Keys in das Feld API key ein. Kein Anbieterschlüssel, und teile ihn nie.',
  fr: 'Rien à copier ici — cette ligne est seulement un rappel. Dans le formulaire Gateway, choisissez Static API key, puis collez votre propre clé unifiée freellmapi-... depuis FreeLLMAPI Dashboard > Keys dans le champ API key. Pas une clé de fournisseur, et ne la partagez jamais.',
  pt: 'Aqui não se copia nada — esta linha é só um lembrete. No formulário Gateway escolha Static API key e depois cole a sua própria chave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys no campo API key. Não uma chave de fornecedor, e nunca a partilhe.',
  ja: 'ここでコピーするものはありません — この行はリマインダーだけです。Gateway フォームで Static API key を選び、API key 欄に FreeLLMAPI Dashboard > Keys の自分の統一 freellmapi-... キーを貼り付けます。プロバイダーキーではなく、決して共有しないでください。',
};

export type ClaudeFinish = { title: string; done: string; tomorrow: string; update: string; stop: string; continueTitle: string; continueBody: string };

/** Claude-specific finish card for the only-AI goal (not OpenCode wording). */
export function claudeFinish(locale: Locale, surface: ClaudeSurface, free: boolean): ClaudeFinish {
  const F: Record<Locale, { title: string; done: string; update: string; stop: string; cont: string }> = {
    en: free
      ? { title: 'Finished: Claude + FreeLLMAPI', done: surface === 'terminal' ? 'You are done when terminal Claude Code answers a tiny test and FreeLLMAPI Logs shows the request. Every day: start the FreeLLMAPI app first, then Claude Code.' : surface === 'both' ? 'You are done when Claude Desktop Chat and Code tests and a terminal Claude Code test all answer, each with a new FreeLLMAPI Logs entry. The two settings are separate. Every day: start the FreeLLMAPI app first, then Claude.' : 'You are done when Claude Desktop Chat and Code tests answer and FreeLLMAPI Logs shows both requests. Every day: start the FreeLLMAPI app first, then Claude Desktop, and stay signed out of the Anthropic account for Gateway mode.', update: 'Update: update Claude and the FreeLLMAPI app when they offer it, then send one tiny Chat and Code test again and check Logs.', stop: 'Stop / close: close Claude, then quit FreeLLMAPI from its tray or menu-bar icon. Your Gateway values and keys stay saved for next time.', cont: 'Want the full Project Zero workflow later? It needs terminal Claude Code as well — continue from here and the guide adds the terminal part.' }
      : { title: 'Finished: Claude with your own account', done: 'You are done when Claude answers a tiny test while signed in to your Anthropic account. Every day: open Claude and work; your sign-in stays saved.', update: 'Update: update Claude when it offers an update, then send one tiny test again.', stop: 'Stop / close: close Claude. Nothing else keeps running for this path.', cont: 'Want the full Project Zero workflow later? Continue from here with the same Anthropic sign-in; the guide adds the terminal part it needs.' },
    sk: free
      ? { title: 'Hotovo: Claude + FreeLLMAPI', done: surface === 'terminal' ? 'Hotovo je, keď terminálový Claude Code odpovie na malý test a FreeLLMAPI Logs ukáže požiadavku. Každý deň: najprv spusti aplikáciu FreeLLMAPI, potom Claude Code.' : surface === 'both' ? 'Hotovo je, keď testy v Claude Desktop Chat aj Code a test v terminálovom Claude Code všetky odpovedajú, každý s novým záznamom vo FreeLLMAPI Logs. Obe nastavenia sú samostatné. Každý deň: najprv spusti aplikáciu FreeLLMAPI, potom Claude.' : 'Hotovo je, keď testy v Claude Desktop Chat aj Code odpovedajú a FreeLLMAPI Logs ukáže obe požiadavky. Každý deň: najprv spusti aplikáciu FreeLLMAPI, potom Claude Desktop a pre režim Gateway zostaň odhlásený z Anthropic účtu.', update: 'Aktualizácia: aktualizuj Claude aj aplikáciu FreeLLMAPI, keď to ponúknu, potom znova pošli malý test v Chat aj Code a skontroluj Logs.', stop: 'Stop / zatvorenie: zavri Claude a potom ukonči FreeLLMAPI cez ikonu pri hodinách alebo v menu bare. Hodnoty Gateway aj kľúče zostanú uložené na nabudúce.', cont: 'Chceš neskôr celý Project Zero workflow? Potrebuje aj terminálový Claude Code — pokračuj odtiaľto a návod pridá terminálovú časť.' }
      : { title: 'Hotovo: Claude s tvojím vlastným účtom', done: 'Hotovo je, keď Claude odpovie na malý test a si prihlásený do svojho Anthropic účtu. Každý deň: otvor Claude a pracuj; prihlásenie zostane uložené.', update: 'Aktualizácia: aktualizuj Claude, keď ponúkne aktualizáciu, potom znova pošli jeden malý test.', stop: 'Stop / zatvorenie: zavri Claude. Na tejto ceste nič iné ďalej nebeží.', cont: 'Chceš neskôr celý Project Zero workflow? Pokračuj odtiaľto s tým istým Anthropic prihlásením; návod pridá terminálovú časť, ktorú potrebuje.' },
    es: free
      ? { title: 'Terminado: Claude + FreeLLMAPI', done: surface === 'terminal' ? 'Terminas cuando Claude Code de terminal responde una prueba pequeña y FreeLLMAPI Logs muestra la solicitud. Cada día: inicia primero la app FreeLLMAPI y luego Claude Code.' : surface === 'both' ? 'Terminas cuando las pruebas de Chat y Code de Claude Desktop y una prueba de Claude Code de terminal responden todas, cada una con una entrada nueva en FreeLLMAPI Logs. Los dos ajustes son separados. Cada día: inicia primero la app FreeLLMAPI y luego Claude.' : 'Terminas cuando las pruebas de Chat y Code de Claude Desktop responden y FreeLLMAPI Logs muestra ambas solicitudes. Cada día: inicia primero la app FreeLLMAPI, luego Claude Desktop, y mantén la sesión Anthropic cerrada para el modo Gateway.', update: 'Actualización: actualiza Claude y la app FreeLLMAPI cuando lo ofrezcan, luego envía otra vez una prueba pequeña en Chat y Code y revisa Logs.', stop: 'Parar / cerrar: cierra Claude y luego sal de FreeLLMAPI desde su icono junto al reloj o en la barra de menú. Tus valores Gateway y claves quedan guardados.', cont: '¿Quieres luego todo el flujo Project Zero? También necesita Claude Code de terminal: continúa desde aquí y la guía añade la parte de terminal.' }
      : { title: 'Terminado: Claude con tu cuenta', done: 'Terminas cuando Claude responde una prueba pequeña con tu cuenta Anthropic iniciada. Cada día: abre Claude y trabaja; tu sesión queda guardada.', update: 'Actualización: actualiza Claude cuando ofrezca una actualización y luego envía otra vez una prueba pequeña.', stop: 'Parar / cerrar: cierra Claude. Nada más sigue funcionando en esta ruta.', cont: '¿Quieres luego todo el flujo Project Zero? Continúa desde aquí con el mismo inicio Anthropic; la guía añade la parte de terminal que necesita.' },
    de: free
      ? { title: 'Fertig: Claude + FreeLLMAPI', done: surface === 'terminal' ? 'Fertig bist du, wenn Claude Code im Terminal einen kleinen Test beantwortet und FreeLLMAPI Logs die Anfrage zeigt. Jeden Tag: zuerst die FreeLLMAPI-App starten, dann Claude Code.' : surface === 'both' ? 'Fertig bist du, wenn Chat- und Code-Tests in Claude Desktop und ein Test in Claude Code im Terminal alle antworten, jeder mit neuem FreeLLMAPI-Logs-Eintrag. Die beiden Einstellungen sind getrennt. Jeden Tag: zuerst die FreeLLMAPI-App starten, dann Claude.' : 'Fertig bist du, wenn Chat- und Code-Tests in Claude Desktop antworten und FreeLLMAPI Logs beide Anfragen zeigt. Jeden Tag: zuerst die FreeLLMAPI-App starten, dann Claude Desktop, und für den Gateway-Modus vom Anthropic-Konto abgemeldet bleiben.', update: 'Update: Aktualisiere Claude und die FreeLLMAPI-App, wenn sie es anbieten, sende dann erneut einen kleinen Chat- und Code-Test und prüfe Logs.', stop: 'Stopp / Schließen: Schließe Claude und beende dann FreeLLMAPI über sein Symbol bei der Uhr oder in der Menüleiste. Gateway-Werte und Schlüssel bleiben gespeichert.', cont: 'Willst du später den ganzen Project-Zero-Ablauf? Er braucht auch Claude Code im Terminal — mache hier weiter und die Anleitung ergänzt den Terminal-Teil.' }
      : { title: 'Fertig: Claude mit eigenem Konto', done: 'Fertig bist du, wenn Claude einen kleinen Test beantwortet, während du in deinem Anthropic-Konto angemeldet bist. Jeden Tag: Claude öffnen und arbeiten; die Anmeldung bleibt gespeichert.', update: 'Update: Aktualisiere Claude, wenn es ein Update anbietet, und sende dann erneut einen kleinen Test.', stop: 'Stopp / Schließen: Schließe Claude. Auf diesem Weg läuft nichts anderes weiter.', cont: 'Willst du später den ganzen Project-Zero-Ablauf? Mache hier mit derselben Anthropic-Anmeldung weiter; die Anleitung ergänzt den nötigen Terminal-Teil.' },
    fr: free
      ? { title: 'Terminé : Claude + FreeLLMAPI', done: surface === 'terminal' ? 'Vous avez terminé quand Claude Code dans le terminal répond à un petit test et que FreeLLMAPI Logs montre la demande. Chaque jour : démarrez d’abord l’application FreeLLMAPI, puis Claude Code.' : surface === 'both' ? 'Vous avez terminé quand les tests Chat et Code de Claude Desktop et un test Claude Code dans le terminal répondent tous, chacun avec une nouvelle entrée FreeLLMAPI Logs. Les deux réglages sont séparés. Chaque jour : démarrez d’abord l’application FreeLLMAPI, puis Claude.' : 'Vous avez terminé quand les tests Chat et Code de Claude Desktop répondent et que FreeLLMAPI Logs montre les deux demandes. Chaque jour : démarrez d’abord l’application FreeLLMAPI, puis Claude Desktop, et restez déconnecté du compte Anthropic pour le mode Gateway.', update: 'Mise à jour : mettez à jour Claude et l’application FreeLLMAPI quand elles le proposent, puis renvoyez un petit test Chat et Code et vérifiez Logs.', stop: 'Arrêt / fermeture : fermez Claude, puis quittez FreeLLMAPI depuis son icône près de l’horloge ou dans la barre de menus. Vos valeurs Gateway et clés restent enregistrées.', cont: 'Vous voulez plus tard tout le flux Project Zero ? Il lui faut aussi Claude Code dans le terminal — continuez d’ici et le guide ajoutera la partie terminal.' }
      : { title: 'Terminé : Claude avec votre compte', done: 'Vous avez terminé quand Claude répond à un petit test en étant connecté à votre compte Anthropic. Chaque jour : ouvrez Claude et travaillez ; votre connexion reste enregistrée.', update: 'Mise à jour : mettez à jour Claude quand il propose une mise à jour, puis renvoyez un petit test.', stop: 'Arrêt / fermeture : fermez Claude. Rien d’autre ne continue sur cette voie.', cont: 'Vous voulez plus tard tout le flux Project Zero ? Continuez d’ici avec la même connexion Anthropic ; le guide ajoutera la partie terminal nécessaire.' },
    pt: free
      ? { title: 'Terminado: Claude + FreeLLMAPI', done: surface === 'terminal' ? 'Termina quando o Claude Code no terminal responde a um teste pequeno e FreeLLMAPI Logs mostra o pedido. Todos os dias: inicie primeiro a app FreeLLMAPI e depois o Claude Code.' : surface === 'both' ? 'Termina quando os testes Chat e Code do Claude Desktop e um teste do Claude Code no terminal respondem todos, cada um com uma entrada nova em FreeLLMAPI Logs. Os dois ajustes são separados. Todos os dias: inicie primeiro a app FreeLLMAPI e depois o Claude.' : 'Termina quando os testes Chat e Code do Claude Desktop respondem e FreeLLMAPI Logs mostra os dois pedidos. Todos os dias: inicie primeiro a app FreeLLMAPI, depois o Claude Desktop, e mantenha a sessão Anthropic terminada para o modo Gateway.', update: 'Atualização: atualize o Claude e a app FreeLLMAPI quando o oferecerem, depois envie outra vez um teste pequeno em Chat e Code e verifique Logs.', stop: 'Parar / fechar: feche o Claude e depois saia do FreeLLMAPI pelo ícone junto ao relógio ou na barra de menus. Os valores Gateway e as chaves ficam guardados.', cont: 'Quer depois todo o fluxo Project Zero? Também precisa do Claude Code no terminal — continue daqui e o guia acrescenta a parte do terminal.' }
      : { title: 'Terminado: Claude com a sua conta', done: 'Termina quando o Claude responde a um teste pequeno com a sua conta Anthropic iniciada. Todos os dias: abra o Claude e trabalhe; a sessão fica guardada.', update: 'Atualização: atualize o Claude quando oferecer uma atualização e depois envie outra vez um teste pequeno.', stop: 'Parar / fechar: feche o Claude. Nada mais continua nesta via.', cont: 'Quer depois todo o fluxo Project Zero? Continue daqui com o mesmo início Anthropic; o guia acrescenta a parte do terminal necessária.' },
    ja: free
      ? { title: '完了：Claude + FreeLLMAPI', done: surface === 'terminal' ? 'ターミナルの Claude Code が小さなテストに答え、FreeLLMAPI Logs にリクエストが表示されれば完了です。毎日：まず FreeLLMAPI アプリを起動し、次に Claude Code を起動します。' : surface === 'both' ? 'Claude Desktop の Chat と Code のテストと、ターミナルの Claude Code のテストがすべて答え、それぞれ新しい FreeLLMAPI Logs 項目があれば完了です。2つの設定は分かれています。毎日：まず FreeLLMAPI アプリを起動し、次に Claude を起動します。' : 'Claude Desktop の Chat と Code のテストが答え、FreeLLMAPI Logs に両方のリクエストが表示されれば完了です。毎日：まず FreeLLMAPI アプリを起動し、次に Claude Desktop を起動し、Gateway モードでは Anthropic アカウントからサインアウトしたままにします。', update: '更新：Claude と FreeLLMAPI アプリが更新を提示したら更新し、小さな Chat と Code のテストをもう一度送って Logs を確認します。', stop: '停止／閉じる：Claude を閉じ、時計近く／メニューバーのアイコンから FreeLLMAPI を終了します。Gateway の値とキーは次回用に保存されます。', cont: '後で Project Zero 全体の流れも欲しいですか？ターミナルの Claude Code も必要です — ここから続けるとガイドがターミナル部分を追加します。' }
      : { title: '完了：自分のアカウントの Claude', done: 'Anthropic アカウントにサインインした状態で Claude が小さなテストに答えれば完了です。毎日：Claude を開いて作業します。サインインは保存されます。', update: '更新：Claude が更新を提示したら更新し、小さなテストをもう一度送ります。', stop: '停止／閉じる：Claude を閉じます。この経路では他に何も動き続けません。', cont: '後で Project Zero 全体の流れも欲しいですか？同じ Anthropic サインインでここから続けます。ガイドが必要なターミナル部分を追加します。' },
  };
  const contTitle: Record<Locale, string> = { en: 'Optional: continue to the full setup', sk: 'Voliteľné: pokračovať na celé nastavenie', es: 'Opcional: seguir con la configuración completa', de: 'Optional: mit der vollständigen Einrichtung weiter', fr: 'Optionnel : continuer vers la configuration complète', pt: 'Opcional: continuar para a configuração completa', ja: '任意：完全なセットアップへ続ける' };
  const f = F[locale];
  return { title: f.title, done: f.done, tomorrow: '', update: f.update, stop: f.stop, continueTitle: contTitle[locale], continueBody: f.cont };
}

/** Exact value for the Gateway Base URL copy field: never ends in /v1. */
export function claudeBaseUrl(freeUrl: string): string {
  return freeUrl.trim().replace(/\/+$/, '').replace(/\/v1$/i, '');
}

/** Copy rows for the connect step. Main text says "copy this value"; the
 *  exact URL lives only here (and in the {url} line of connectDesktop). */
export function claudeCopyFields(locale: Locale, freeUrl: string): ClaudeCopyField[] {
  const t = CLAUDE_SURFACE[locale].copyFields;
  return [
    { id: 'baseUrl', label: t.baseUrl, value: claudeBaseUrl(freeUrl), hint: t.baseUrlHint },
    { id: 'apiKey', label: t.apiKey, value: 'YOUR_UNIFIED_KEY', hint: CLAUDE_APIKEY_HINT[locale] },
  ];
}

/** Install-step code block. Desktop-only deliberately ignores any terminal
 *  install code passed in, so Claude Code is never forced on that choice.
 *  For terminal/both the integrator passes its existing terminal install
 *  block (already localized) as terminalInstallCode. free=false is the
 *  own-account route: the desktop/both notes say to sign in with the
 *  Anthropic account in the sign-in step, with no FreeLLMAPI, Gateway or
 *  sign-out instruction; free=true (default) is unchanged. */
export function claudeInstallCode(locale: Locale, surface: ClaudeSurface, os: ClaudeOs, terminalInstallCode = '', free = true, chip: 'arm64' | 'x64' = 'arm64'): string {
  const t = CLAUDE_SURFACE[locale];
  const v = CLAUDE_VARIANT[locale];
  const variant = os === 'windows' ? '# ' + v.win + '\n# ' + v.winArm : os === 'macos' ? '# ' + (chip === 'arm64' ? v.macArm : v.macIntel) : '# ' + v.linuxDeb;
  const installDesktop = variant + '\n' + (free ? t.installDesktop[os] : t.installDesktopOwn[os]);
  if (surface === 'desktop') return installDesktop;
  if (surface === 'terminal') return terminalInstallCode;
  return [installDesktop, t.installBothNote, terminalInstallCode].filter(Boolean).join('\n');
}

/** Connect-step code block for the FreeLLMAPI route. Desktop-only returns
 *  only the in-app Gateway steps (no setup-claude, no doctor), with the
 *  model-label, limits and return-to-account notes appended as comments so
 *  they cannot be lost in wiring. Both appends the integrator's existing
 *  terminal connect block (setup-claude + doctor, already localized) after
 *  the separate-setting note. Terminal returns that block with its note. */
export function claudeConnectCode(locale: Locale, surface: ClaudeSurface, freeUrl: string, terminalConnectCode = ''): string {
  const t = CLAUDE_SURFACE[locale];
  const n = CLAUDE_DESKTOP_NOTES[locale];
  const desktop = [
    t.connectDesktop,
    '# ' + n.signOut,
    '# ' + n.help,
    '# ' + n.model,
    '# ' + t.modelLabels,
    '# ' + t.limits,
    '# ' + t.returnToAnthropic,
  ].join('\n');
  if (surface === 'desktop') return desktop;
  if (surface === 'terminal') return [t.connectTerminalNote, terminalConnectCode].filter(Boolean).join('\n');
  return [desktop, t.connectBothNote, terminalConnectCode].filter(Boolean).join('\n');
}

/** Own-account (Anthropic sign-in) code block. Desktop-only ignores any
 *  terminal sign-in code; both keeps the two sign-ins visibly separate. */
export function claudeOwnCode(locale: Locale, surface: ClaudeSurface, terminalSignInCode = ''): string {
  const t = CLAUDE_SURFACE[locale];
  if (surface === 'desktop') return t.ownDesktop;
  if (surface === 'terminal') return [t.ownTerminalNote, terminalSignInCode].filter(Boolean).join('\n');
  return [t.ownDesktop, t.ownBothNote, terminalSignInCode].filter(Boolean).join('\n');
}

/** [check, fix] pair for the install/connect step, per surface and route. */
export function claudeCheck(locale: Locale, surface: ClaudeSurface, free = true): [string, string] {
  const t = CLAUDE_SURFACE[locale];
  if (!free) {
    if (surface === 'desktop') return [t.checkOwnDesktop, t.fixOwnDesktop];
    if (surface === 'terminal') return [t.checkOwnTerminal, t.fixOwnTerminal];
    return [t.checkOwnBoth, t.fixOwnBoth];
  }
  if (surface === 'desktop') return [t.checkDesktop, t.fixDesktop];
  if (surface === 'terminal') return [t.checkTerminal, t.fixTerminal];
  return [t.checkBoth, t.fixBoth];
}

/** Full / RedteamAgents goals run in a terminal: desktop-only cannot serve
 *  them. Returns the localized gate text to show (and block on), else null. */
export function claudeTerminalGate(locale: Locale, goal: string, surface: ClaudeSurface): string | null {
  return (goal === 'full' || goal === 'redteam') && surface === 'desktop'
    ? CLAUDE_SURFACE[locale].terminalGate
    : null;
}

export function claudeNeedsTerminal(goal: string, surface: ClaudeSurface): boolean {
  return (goal === 'full' || goal === 'redteam') && surface === 'desktop';
}

export type ClaudeDistro = 'debian' | 'fedora' | 'arch';

/** Claude Desktop on Linux is beta for Debian/Ubuntu only. On any other
 *  Linux distro a desktop/both choice therefore falls back to terminal
 *  Claude Code; Debian Linux, Windows and macOS keep the chosen surface. */
export function claudeEffectiveSurface(surface: ClaudeSurface, os: ClaudeOs, distro: ClaudeDistro): ClaudeSurface {
  return os === 'linux' && distro !== 'debian' && surface !== 'terminal' ? 'terminal' : surface;
}

const CLAUDE_LINUX_GATE: Record<Locale, string> = {
  en: 'Claude Desktop on Linux is beta for Debian/Ubuntu only, so it is not available on this Linux. Use Claude Code in the terminal here instead — the steps below follow the terminal route.',
  sk: 'Claude Desktop na Linuxe je beta len pre Debian/Ubuntu, takže na tomto Linuxe nie je dostupný. Použi tu namiesto toho Claude Code v termináli — kroky nižšie idú terminálovou cestou.',
  es: 'Claude Desktop en Linux es beta solo para Debian/Ubuntu, así que no está disponible en este Linux. Usa aquí Claude Code en el terminal en su lugar: los pasos de abajo siguen la ruta de terminal.',
  de: 'Claude Desktop unter Linux ist Beta nur für Debian/Ubuntu und auf diesem Linux daher nicht verfügbar. Nutze hier stattdessen Claude Code im Terminal — die Schritte unten folgen dem Terminal-Weg.',
  fr: 'Claude Desktop sous Linux est en bêta uniquement pour Debian/Ubuntu, il n’est donc pas disponible sur ce Linux. Utilisez ici Claude Code dans le terminal à la place — les étapes ci-dessous suivent la voie terminal.',
  pt: 'O Claude Desktop no Linux está em beta apenas para Debian/Ubuntu, por isso não está disponível neste Linux. Use aqui o Claude Code no terminal em vez disso — os passos abaixo seguem a via do terminal.',
  ja: 'Linux 版 Claude Desktop は Debian/Ubuntu のみベータのため、この Linux では使えません。ここでは代わりにターミナルの Claude Code を使ってください — 下の手順はターミナルの経路です。',
};

/** Localized gate text when the Linux distro forces the terminal fallback
 *  (desktop/both on non-Debian Linux), else null. */
export function claudeGateText(locale: Locale, surface: ClaudeSurface, os: ClaudeOs, distro: ClaudeDistro): string | null {
  return claudeEffectiveSurface(surface, os, distro) !== surface ? CLAUDE_LINUX_GATE[locale] : null;
}
