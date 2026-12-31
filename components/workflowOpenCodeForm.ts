import type { Locale } from '@/lib/content';

/**
 * OpenCode has two forms (Adam, 2026-12-31): a Desktop app you click in,
 * and a Terminal program you type in. The guide must explain both, with a
 * selector, and how each is set up with the FreeLLMAPI Desktop app.
 *
 * Verified 2026-12-31 (opencode.ai/desktop, opencode.ai/docs/providers,
 * freellmapi.co/free-llm-api-for-opencode):
 * - Desktop downloads: Windows .exe (x64/ARM64), macOS .dmg (Apple Silicon/
 *   Intel), Linux .deb/.rpm/.AppImage (x64/ARM64). macOS 13+, Windows 10 1803+.
 * - Config is SHARED on one machine/user: both forms read the global
 *   ~/.config/opencode/opencode.json (Windows:
 *   %USERPROFILE%\.config\opencode\opencode.json); the key lives in
 *   ~/.local/share/opencode/auth.json. `npx freellmapi setup-opencode`
 *   writes that shared config (V1 format, still supported) and sets
 *   freellmapi/auto, so one setup serves Desktop and Terminal. Restart the
 *   Desktop app after running it. A project opencode.json overrides global.
 * - Separate: Desktop window/app settings are its own; and a Terminal
 *   OpenCode inside WSL Ubuntu has a different home folder than the Windows
 *   Desktop app, so their configs are NOT shared across that boundary.
 * - Desktop manual alternative: Settings > Providers > Show more providers >
 *   Custom OpenAI-compatible provider (id freellmapi, base URL .../v1,
 *   unified key, model auto).
 */
export type OCForm = 'desktop' | 'terminal' | 'both';
export const OC_FORMS: OCForm[] = ['desktop', 'terminal', 'both'];

export const OC_DOWNLOAD = {
  windows: 'https://opencode.ai/update/api/latest/desktop/opencode/opencode-desktop-win-x64.exe',
  macArm: 'https://opencode.ai/update/api/latest/desktop/opencode/opencode-desktop-mac-arm64.dmg',
  macX64: 'https://opencode.ai/update/api/latest/desktop/opencode/opencode-desktop-mac-x64.dmg',
  linuxDeb: 'https://opencode.ai/update/api/latest/desktop/opencode/opencode-desktop-linux-amd64.deb',
  linuxRpm: 'https://opencode.ai/update/api/latest/desktop/opencode/opencode-desktop-linux-x86_64.rpm',
  linuxAppImage: 'https://opencode.ai/update/api/latest/desktop/opencode/opencode-desktop-linux-x86_64.AppImage',
  page: 'https://opencode.ai/desktop',
};

type OCText = {
  q: string; help: string;
  labels: Record<OCForm, string>; descs: Record<OCForm, string>;
  download: string; shared: string; wsl: string;
  body: Record<OCForm, string>;
  install: Record<'windows' | 'macos' | 'linux', string>;
  check: string; fix: string;
  connectDesktop: string; connectBoth: string; signInDesktop: string;
};

export const OCFORM: Record<Locale, OCText> = {
  en: {
    q: 'How do you want to use OpenCode?',
    help: 'OpenCode exists twice: as a Desktop app you click in, and as a Terminal program you type in. Both work with FreeLLMAPI. The Desktop app is the easiest for everyday clicking; the Terminal form is for typing commands.',
    labels: { desktop: 'OpenCode Desktop app', terminal: 'OpenCode in Terminal', both: 'Both: Desktop + Terminal' },
    descs: { desktop: 'Normal program with windows and buttons. Easiest to start.', terminal: 'Type commands in a terminal window.', both: 'Install both. One setup below serves both — nothing twice.' },
    download: 'Download OpenCode Desktop for my computer',
    shared: 'One setup for both: Desktop and Terminal on the same computer and same user account read the same settings file (~/.config/opencode/opencode.json; on Windows %USERPROFILE%\\.config\\opencode\\opencode.json) and the same saved key. So you connect FreeLLMAPI once, then pick the model freellmapi/auto in whichever form you open. If the Desktop app was already open during setup, close and reopen it. Only the app window settings are separate. A project folder with its own opencode.json can override the shared settings for that project.',
    wsl: 'Windows warning: OpenCode in Terminal inside Ubuntu (WSL) has its own home folder, separate from the Windows Desktop app — their settings are not shared. Run the connect command in the same place where that OpenCode runs: Ubuntu for RedteamAgents work, PowerShell/Windows for the Desktop app. PowerShell is the Windows side, for the quick Desktop setup. Ubuntu (WSL) is a separate Linux home, for full/RedteamAgents terminal work. Do not mix commands between them.',
    body: {
      desktop: 'Install the OpenCode Desktop app like a normal program with the button below, then open it once so it creates its settings. You do not type install commands. In the connect step you will add FreeLLMAPI by clicking in the app (Settings > Providers), or with one ready command — both write the same shared settings.',
      terminal: 'Install OpenCode in the terminal with the commands below. In the connect step one ready command connects it to FreeLLMAPI.',
      both: 'Install the Desktop app with the button below and the Terminal form with the commands below. Then connect FreeLLMAPI only once in the connect step: both forms read the same settings file, so both will show the model freellmapi/auto. Close and reopen the Desktop app after connecting.',
    },
    install: {
      windows: '# 1) Click the download button above (opencode-desktop-win-x64.exe; only Snapdragon/ARM laptops take the ARM64 file from opencode.ai/desktop).\n# 2) Run the downloaded .exe and follow the installer.\n# 3) Open OpenCode from the Start menu once. Windows 10 or newer is needed.',
      macos: '# 1) Click the download button above — it is already the file for your chip.\n# 2) Open the .dmg and drag OpenCode into Applications. macOS 13 or newer is needed.\n# 3) Open OpenCode from Launchpad once. If macOS blocks it, right-click the app > Open (only for this official download).',
      linux: '# 1) Click the download button above — it is already the package for your Linux (x64; ARM computers take the arm64/aarch64 file from opencode.ai/desktop).\n# 2) Ubuntu/Debian: double-click the .deb, or run the install command below in your Downloads folder. Fedora: same with the .rpm. Arch: make the AppImage runnable and start it.\n# 3) Open OpenCode from your app menu once.',
    },
    check: 'The OpenCode Desktop app opens to its start screen.',
    fix: 'Wrong file for your chip/system? Download again with the button above — it follows your answers. App opens but shows no freellmapi/auto later? Make sure the FreeLLMAPI app is running, then open Settings > Providers and check the freellmapi entry is there; if it is missing, redo the connect click path (Settings > Providers > Show more providers > Custom OpenAI-compatible provider). Then close OpenCode Desktop fully, reopen it and pick freellmapi/auto again.',
    connectDesktop: '# Connect inside the OpenCode Desktop app by clicking (FreeLLMAPI app must be running):\n# 1) In OpenCode Desktop open Settings > Providers, then Show more providers.\n# 2) Choose Custom OpenAI-compatible provider and fill in exactly:\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    (copy it exactly, including /v1)\n#    API key: your unified freellmapi-... key from FreeLLMAPI Dashboard > Keys\n#    Model: auto\n# 3) Click Submit.\n# 4) Close OpenCode Desktop fully and open it again.\n# 5) Pick the model freellmapi/auto in the model picker and send a tiny test message.\n# Proof: FreeLLMAPI Dashboard > Logs shows your request. Tomorrow: open the FreeLLMAPI app first and leave it running, then open OpenCode Desktop.\n# Alternative instead of steps 1-3: run the one ready command below in a terminal — it writes the same shared settings; then close and reopen OpenCode Desktop, pick freellmapi/auto and send the tiny test.',
    connectBoth: '# This command set up only the side where you ran it. On Windows with the terminal inside Ubuntu (WSL), those WSL settings do NOT reach the Windows Desktop app: set up the Desktop side separately in PowerShell (next block) or by clicking Settings > Providers inside the app. Then close and reopen Desktop, pick freellmapi/auto there and send a tiny test in both forms. Check FreeLLMAPI Dashboard > Logs. Tomorrow: open the FreeLLMAPI app first, then OpenCode.',
    signInDesktop: '# OpenCode Desktop with your own account: open Settings > Providers, choose your provider and sign in / paste your own key there, then pick its model in the model picker and send a tiny test message. Terminal form instead: run opencode, type /connect, then /models.',
  },
  sk: {
    q: 'Ako chceš používať OpenCode?',
    help: 'OpenCode existuje dvakrát: ako Desktop aplikácia, v ktorej klikaš, a ako program v termináli, do ktorého píšeš. Obe fungujú s FreeLLMAPI. Desktop aplikácia je najľahšia na bežné klikanie; terminálová forma je na písanie príkazov.',
    labels: { desktop: 'OpenCode Desktop aplikácia', terminal: 'OpenCode v termináli', both: 'Oboje: Desktop + terminál' },
    descs: { desktop: 'Normálny program s oknami a tlačidlami. Najľahší štart.', terminal: 'Píšeš príkazy v okne terminálu.', both: 'Nainštaluj obe. Jedno nastavenie nižšie platí pre obe — nič dvakrát.' },
    download: 'Stiahnuť OpenCode Desktop pre môj počítač',
    shared: 'Jedno nastavenie pre obe: Desktop aj terminál na tom istom počítači a v tom istom používateľskom účte čítajú ten istý súbor nastavení (~/.config/opencode/opencode.json; na Windowse %USERPROFILE%\\.config\\opencode\\opencode.json) aj ten istý uložený kľúč. FreeLLMAPI teda pripojíš raz a potom si v ktorejkoľvek forme vyberieš model freellmapi/auto. Ak bola Desktop aplikácia počas nastavenia otvorená, zavri ju a otvor znova. Samostatné sú len nastavenia okna aplikácie. Priečinok projektu s vlastným opencode.json môže zdieľané nastavenia pre ten projekt prepísať.',
    wsl: 'Varovanie pre Windows: OpenCode v termináli vnútri Ubuntu (WSL) má vlastný domovský priečinok, oddelený od Windows Desktop aplikácie — ich nastavenia sa nezdieľajú. Pripojovací príkaz spusti na tom istom mieste, kde beží daný OpenCode: Ubuntu pre prácu s RedteamAgents, PowerShell/Windows pre Desktop aplikáciu. PowerShell je windowsová strana, na rýchle Desktop nastavenie. Ubuntu (WSL) je samostatný linuxový domov, na terminálovú prácu celého workflow a RedteamAgents. Príkazy medzi nimi nemiešaj.',
    body: {
      desktop: 'Nainštaluj OpenCode Desktop aplikáciu ako normálny program tlačidlom nižšie a raz ju otvor, aby si vytvorila nastavenia. Žiadne inštalačné príkazy nepíšeš. V kroku pripojenia pridáš FreeLLMAPI klikaním v aplikácii (Settings > Providers), alebo jedným pripraveným príkazom — obe zapíšu tie isté zdieľané nastavenia.',
      terminal: 'Nainštaluj OpenCode v termináli príkazmi nižšie. V kroku pripojenia ho jeden pripravený príkaz pripojí k FreeLLMAPI.',
      both: 'Nainštaluj Desktop aplikáciu tlačidlom nižšie a terminálovú formu príkazmi nižšie. Potom v kroku pripojenia pripoj FreeLLMAPI len raz: obe formy čítajú ten istý súbor nastavení, takže obe ukážu model freellmapi/auto. Po pripojení Desktop aplikáciu zavri a otvor znova.',
    },
    install: {
      windows: '# 1) Klikni na tlačidlo sťahovania vyššie (opencode-desktop-win-x64.exe; len Snapdragon/ARM notebooky berú ARM64 súbor z opencode.ai/desktop).\n# 2) Spusti stiahnutý .exe a prejdi inštalátorom.\n# 3) Raz otvor OpenCode z ponuky Štart. Treba Windows 10 alebo novší.',
      macos: '# 1) Klikni na tlačidlo sťahovania vyššie — je to už súbor pre tvoj čip.\n# 2) Otvor .dmg a presuň OpenCode do Applications. Treba macOS 13 alebo novší.\n# 3) Raz otvor OpenCode z Launchpadu. Ak ho macOS zablokuje, klikni pravým tlačidlom na aplikáciu > Open (len pre toto oficiálne stiahnutie).',
      linux: '# 1) Klikni na tlačidlo sťahovania vyššie — je to už balík pre tvoj Linux (x64; ARM počítače berú arm64/aarch64 súbor z opencode.ai/desktop).\n# 2) Ubuntu/Debian: dvakrát klikni na .deb, alebo spusti inštalačný príkaz nižšie v priečinku Downloads. Fedora: rovnako s .rpm. Arch: AppImage urob spustiteľným a spusti ho.\n# 3) Raz otvor OpenCode z menu aplikácií.',
    },
    check: 'OpenCode Desktop aplikácia sa otvorí na úvodnú obrazovku.',
    fix: 'Zlý súbor pre čip/systém? Stiahni znova tlačidlom vyššie — riadi sa tvojimi odpoveďami. Aplikácia sa otvorí, ale neskôr neukazuje freellmapi/auto? Uisti sa, že aplikácia FreeLLMAPI beží, potom otvor Settings > Providers a skontroluj, že tam je položka freellmapi; ak chýba, zopakuj klikaciu cestu pripojenia (Settings > Providers > Show more providers > Custom OpenAI-compatible provider). Potom OpenCode Desktop úplne zavri, otvor znova a znova vyber freellmapi/auto.',
    connectDesktop: '# Pripoj klikaním vnútri OpenCode Desktop aplikácie (aplikácia FreeLLMAPI musí bežať):\n# 1) V OpenCode Desktop otvor Settings > Providers, potom Show more providers.\n# 2) Vyber Custom OpenAI-compatible provider a vyplň presne:\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    (skopíruj presne, vrátane /v1)\n#    API key: tvoj jednotný freellmapi-... kľúč z FreeLLMAPI Dashboard > Keys\n#    Model: auto\n# 3) Klikni na Submit.\n# 4) OpenCode Desktop úplne zavri a otvor znova.\n# 5) Vo výbere modelu vyber freellmapi/auto a pošli malú testovaciu správu.\n# Dôkaz: FreeLLMAPI Dashboard > Logs ukazuje tvoju požiadavku. Zajtra: najprv otvor aplikáciu FreeLLMAPI a nechaj ju bežať, potom otvor OpenCode Desktop.\n# Alternatíva namiesto krokov 1-3: spusti jeden pripravený príkaz nižšie v termináli — zapíše tie isté zdieľané nastavenia; potom OpenCode Desktop zavri a otvor znova, vyber freellmapi/auto a pošli malý test.',
    connectBoth: '# Tento príkaz nastavil len tú stranu, kde si ho spustil. Na Windowse s terminálom vnútri Ubuntu (WSL) sa tieto WSL nastavenia do Windows Desktop aplikácie nedostanú: Desktop stranu nastav samostatne v PowerShelli (ďalší blok) alebo klikaním cez Settings > Providers v aplikácii. Potom Desktop zavri a otvor znova, vyber tam freellmapi/auto a malý test pošli v oboch formách. Skontroluj FreeLLMAPI Dashboard > Logs. Zajtra: najprv otvor aplikáciu FreeLLMAPI, potom OpenCode.',
    signInDesktop: '# OpenCode Desktop s vlastným účtom: otvor Settings > Providers, vyber svojho poskytovateľa a prihlás sa / vlož tam vlastný kľúč, potom vo výbere modelu vyber jeho model a pošli malú testovaciu správu. Terminálová forma namiesto toho: spusti opencode, napíš /connect, potom /models.',
  },
  es: {
    q: '¿Cómo quieres usar OpenCode?',
    help: 'OpenCode existe dos veces: como app de escritorio donde haces clic, y como programa de terminal donde escribes. Ambas funcionan con FreeLLMAPI. La app de escritorio es la más fácil para el uso diario con clics; la forma de terminal es para escribir comandos.',
    labels: { desktop: 'App OpenCode Desktop', terminal: 'OpenCode en terminal', both: 'Ambas: Desktop + terminal' },
    descs: { desktop: 'Programa normal con ventanas y botones. El inicio más fácil.', terminal: 'Escribes comandos en una ventana de terminal.', both: 'Instala ambas. Una sola configuración abajo sirve para las dos, nada dos veces.' },
    download: 'Descargar OpenCode Desktop para mi computadora',
    shared: 'Una configuración para ambas: Desktop y terminal en la misma computadora y la misma cuenta de usuario leen el mismo archivo de ajustes (~/.config/opencode/opencode.json; en Windows %USERPROFILE%\\.config\\opencode\\opencode.json) y la misma clave guardada. Conectas FreeLLMAPI una vez y luego eliges el modelo freellmapi/auto en la forma que abras. Si la app Desktop estaba abierta durante la configuración, ciérrala y ábrela de nuevo. Solo los ajustes de la ventana de la app son separados. Una carpeta de proyecto con su propio opencode.json puede reemplazar los ajustes compartidos para ese proyecto.',
    wsl: 'Aviso de Windows: OpenCode en terminal dentro de Ubuntu (WSL) tiene su propia carpeta personal, separada de la app Desktop de Windows; sus ajustes no se comparten. Ejecuta el comando de conexión en el mismo lugar donde corre ese OpenCode: Ubuntu para trabajar con RedteamAgents, PowerShell/Windows para la app Desktop. PowerShell es el lado de Windows, para la configuración rápida de Desktop. Ubuntu (WSL) es un hogar Linux separado, para el trabajo de terminal completo/RedteamAgents. No mezcles comandos entre ambos.',
    body: {
      desktop: 'Instala la app OpenCode Desktop como un programa normal con el botón de abajo y ábrela una vez para que cree sus ajustes. No escribes comandos de instalación. En el paso de conexión añadirás FreeLLMAPI haciendo clic en la app (Settings > Providers), o con un comando listo; ambos escriben los mismos ajustes compartidos.',
      terminal: 'Instala OpenCode en el terminal con los comandos de abajo. En el paso de conexión, un comando listo lo conecta a FreeLLMAPI.',
      both: 'Instala la app Desktop con el botón de abajo y la forma de terminal con los comandos de abajo. Luego conecta FreeLLMAPI solo una vez en el paso de conexión: ambas formas leen el mismo archivo de ajustes, así que ambas mostrarán el modelo freellmapi/auto. Cierra y reabre la app Desktop después de conectar.',
    },
    install: {
      windows: '# 1) Haz clic en el botón de descarga de arriba (opencode-desktop-win-x64.exe; solo portátiles Snapdragon/ARM toman el archivo ARM64 de opencode.ai/desktop).\n# 2) Ejecuta el .exe descargado y sigue el instalador.\n# 3) Abre OpenCode una vez desde Inicio. Se necesita Windows 10 o más nuevo.',
      macos: '# 1) Haz clic en el botón de descarga de arriba: ya es el archivo para tu chip.\n# 2) Abre el .dmg y arrastra OpenCode a Aplicaciones. Se necesita macOS 13 o más nuevo.\n# 3) Abre OpenCode una vez desde Launchpad. Si macOS lo bloquea, clic derecho en la app > Open (solo para esta descarga oficial).',
      linux: '# 1) Haz clic en el botón de descarga de arriba: ya es el paquete para tu Linux (x64; computadoras ARM toman el archivo arm64/aarch64 de opencode.ai/desktop).\n# 2) Ubuntu/Debian: doble clic en el .deb, o ejecuta el comando de instalación de abajo en tu carpeta Descargas. Fedora: igual con el .rpm. Arch: haz ejecutable el AppImage e inícialo.\n# 3) Abre OpenCode una vez desde el menú de aplicaciones.',
    },
    check: 'La app OpenCode Desktop se abre en su pantalla inicial.',
    fix: '¿Archivo equivocado para tu chip/sistema? Descarga otra vez con el botón de arriba: sigue tus respuestas. ¿La app se abre pero luego no muestra freellmapi/auto? Asegúrate de que la aplicación FreeLLMAPI está funcionando, luego abre Settings > Providers y comprueba que está la entrada freellmapi; si falta, repite la ruta de clics de conexión (Settings > Providers > Show more providers > Custom OpenAI-compatible provider). Luego cierra OpenCode Desktop por completo, reábrelo y elige freellmapi/auto otra vez.',
    connectDesktop: '# Conecta haciendo clic dentro de la app OpenCode Desktop (la app FreeLLMAPI debe estar funcionando):\n# 1) En OpenCode Desktop abre Settings > Providers, luego Show more providers.\n# 2) Elige Custom OpenAI-compatible provider y rellena exactamente:\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    (cópiala exactamente, incluido /v1)\n#    API key: tu clave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys\n#    Model: auto\n# 3) Haz clic en Submit.\n# 4) Cierra OpenCode Desktop por completo y ábrelo de nuevo.\n# 5) Elige el modelo freellmapi/auto en el selector y envía un mensaje de prueba pequeño.\n# Prueba: FreeLLMAPI Dashboard > Logs muestra tu solicitud. Mañana: abre primero la app FreeLLMAPI y déjala funcionando, luego abre OpenCode Desktop.\n# Alternativa en vez de los pasos 1-3: ejecuta el comando listo de abajo en un terminal; escribe los mismos ajustes compartidos. Luego cierra y reabre OpenCode Desktop, elige freellmapi/auto y envía la prueba pequeña.',
    connectBoth: '# Este comando configuró solo el lado donde lo ejecutaste. En Windows con el terminal dentro de Ubuntu (WSL), esos ajustes de WSL NO llegan a la app Desktop de Windows: configura el lado Desktop por separado en PowerShell (bloque siguiente) o haciendo clic en Settings > Providers dentro de la app. Luego cierra y reabre Desktop, elige freellmapi/auto allí y envía una prueba pequeña en ambas formas. Revisa FreeLLMAPI Dashboard > Logs. Mañana: abre primero la app FreeLLMAPI, luego OpenCode.',
    signInDesktop: '# OpenCode Desktop con tu cuenta: abre Settings > Providers, elige tu proveedor e inicia sesión / pega tu clave allí, luego elige su modelo en el selector y envía un mensaje de prueba pequeño. Forma de terminal en su lugar: ejecuta opencode, escribe /connect, luego /models.',
  },
  de: {
    q: 'Wie willst du OpenCode nutzen?',
    help: 'OpenCode gibt es zweimal: als Desktop-App zum Klicken und als Terminalprogramm zum Tippen. Beide funktionieren mit FreeLLMAPI. Die Desktop-App ist am einfachsten fürs tägliche Klicken; die Terminalform ist zum Tippen von Befehlen.',
    labels: { desktop: 'OpenCode Desktop-App', terminal: 'OpenCode im Terminal', both: 'Beides: Desktop + Terminal' },
    descs: { desktop: 'Normales Programm mit Fenstern und Schaltflächen. Einfachster Start.', terminal: 'Befehle in ein Terminalfenster tippen.', both: 'Beide installieren. Eine Einrichtung unten gilt für beide — nichts doppelt.' },
    download: 'OpenCode Desktop für meinen Computer herunterladen',
    shared: 'Eine Einrichtung für beide: Desktop und Terminal auf demselben Computer und demselben Benutzerkonto lesen dieselbe Einstellungsdatei (~/.config/opencode/opencode.json; auf Windows %USERPROFILE%\\.config\\opencode\\opencode.json) und denselben gespeicherten Schlüssel. Du verbindest FreeLLMAPI einmal und wählst dann in jeder Form das Modell freellmapi/auto. War die Desktop-App während der Einrichtung offen, schließe und öffne sie erneut. Nur die Fenster-Einstellungen der App sind getrennt. Ein Projektordner mit eigener opencode.json kann die gemeinsamen Einstellungen für dieses Projekt überschreiben.',
    wsl: 'Windows-Warnung: OpenCode im Terminal in Ubuntu (WSL) hat einen eigenen Home-Ordner, getrennt von der Windows-Desktop-App — ihre Einstellungen werden nicht geteilt. Führe den Verbindungsbefehl dort aus, wo dieses OpenCode läuft: Ubuntu für RedteamAgents-Arbeit, PowerShell/Windows für die Desktop-App. PowerShell ist die Windows-Seite, für die schnelle Desktop-Einrichtung. Ubuntu (WSL) ist ein getrenntes Linux-Zuhause, für Terminalarbeit im kompletten Workflow/RedteamAgents. Mische keine Befehle zwischen beiden.',
    body: {
      desktop: 'Installiere die OpenCode Desktop-App wie ein normales Programm mit der Schaltfläche unten und öffne sie einmal, damit sie ihre Einstellungen erstellt. Du tippst keine Installationsbefehle. Im Verbindungsschritt fügst du FreeLLMAPI per Klicken in der App hinzu (Settings > Providers) oder mit einem fertigen Befehl — beide schreiben dieselben gemeinsamen Einstellungen.',
      terminal: 'Installiere OpenCode mit den Befehlen unten im Terminal. Im Verbindungsschritt verbindet ein fertiger Befehl es mit FreeLLMAPI.',
      both: 'Installiere die Desktop-App mit der Schaltfläche unten und die Terminalform mit den Befehlen unten. Verbinde FreeLLMAPI im Verbindungsschritt nur einmal: Beide Formen lesen dieselbe Einstellungsdatei, also zeigen beide das Modell freellmapi/auto. Schließe und öffne die Desktop-App nach dem Verbinden erneut.',
    },
    install: {
      windows: '# 1) Klicke oben auf die Download-Schaltfläche (opencode-desktop-win-x64.exe; nur Snapdragon/ARM-Laptops nehmen die ARM64-Datei von opencode.ai/desktop).\n# 2) Führe die heruntergeladene .exe aus und folge dem Installer.\n# 3) Öffne OpenCode einmal über das Startmenü. Windows 10 oder neuer ist nötig.',
      macos: '# 1) Klicke oben auf die Download-Schaltfläche — es ist bereits die Datei für deinen Chip.\n# 2) Öffne die .dmg und ziehe OpenCode in Programme. macOS 13 oder neuer ist nötig.\n# 3) Öffne OpenCode einmal im Launchpad. Blockiert macOS es, Rechtsklick auf die App > Open (nur für diesen offiziellen Download).',
      linux: '# 1) Klicke oben auf die Download-Schaltfläche — es ist bereits das Paket für dein Linux (x64; ARM-Computer nehmen die arm64/aarch64-Datei von opencode.ai/desktop).\n# 2) Ubuntu/Debian: Doppelklick auf die .deb oder den Installationsbefehl unten im Downloads-Ordner ausführen. Fedora: ebenso mit der .rpm. Arch: AppImage ausführbar machen und starten.\n# 3) Öffne OpenCode einmal über dein App-Menü.',
    },
    check: 'Die OpenCode Desktop-App öffnet sich zum Startbildschirm.',
    fix: 'Falsche Datei für Chip/System? Lade erneut mit der Schaltfläche oben — sie folgt deinen Antworten. App öffnet sich, zeigt später aber kein freellmapi/auto? Stelle sicher, dass die FreeLLMAPI-App läuft, öffne dann Settings > Providers und prüfe, ob der Eintrag freellmapi da ist; fehlt er, wiederhole den Klickweg der Verbindung (Settings > Providers > Show more providers > Custom OpenAI-compatible provider). Schließe OpenCode Desktop dann vollständig, öffne es erneut und wähle freellmapi/auto noch einmal.',
    connectDesktop: '# Verbinde per Klicken in der OpenCode Desktop-App (die FreeLLMAPI-App muss laufen):\n# 1) Öffne in OpenCode Desktop Settings > Providers, dann Show more providers.\n# 2) Wähle Custom OpenAI-compatible provider und fülle genau aus:\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    (genau kopieren, inklusive /v1)\n#    API key: dein einheitlicher freellmapi-... Schlüssel aus FreeLLMAPI Dashboard > Keys\n#    Model: auto\n# 3) Klicke auf Submit.\n# 4) Schließe OpenCode Desktop vollständig und öffne es erneut.\n# 5) Wähle in der Modellauswahl freellmapi/auto und sende eine kleine Testnachricht.\n# Beweis: FreeLLMAPI Dashboard > Logs zeigt deine Anfrage. Morgen: zuerst die FreeLLMAPI-App öffnen und laufen lassen, dann OpenCode Desktop öffnen.\n# Alternative statt der Schritte 1-3: Führe den einen fertigen Befehl unten in einem Terminal aus — er schreibt dieselben gemeinsamen Einstellungen; dann OpenCode Desktop schließen und erneut öffnen, freellmapi/auto wählen und den kleinen Test senden.',
    connectBoth: '# Dieser Befehl hat nur die Seite eingerichtet, auf der du ihn ausgeführt hast. Auf Windows mit Terminal in Ubuntu (WSL) erreichen diese WSL-Einstellungen die Windows-Desktop-App NICHT: Richte die Desktop-Seite getrennt in PowerShell ein (nächster Block) oder per Klicken über Settings > Providers in der App. Schließe und öffne Desktop danach erneut, wähle dort freellmapi/auto und sende in beiden Formen einen kleinen Test. Prüfe FreeLLMAPI Dashboard > Logs. Morgen: zuerst die FreeLLMAPI-App öffnen, dann OpenCode.',
    signInDesktop: '# OpenCode Desktop mit eigenem Konto: Settings > Providers öffnen, deinen Anbieter wählen und dort anmelden / eigenen Schlüssel einfügen, dann sein Modell in der Auswahl wählen und eine kleine Testnachricht senden. Terminalform stattdessen: opencode ausführen, /connect tippen, dann /models.',
  },
  fr: {
    q: 'Comment voulez-vous utiliser OpenCode ?',
    help: 'OpenCode existe en deux formes : une application bureau où l’on clique, et un programme terminal où l’on tape. Les deux fonctionnent avec FreeLLMAPI. L’application bureau est la plus simple au quotidien ; la forme terminal sert à taper des commandes.',
    labels: { desktop: 'Application OpenCode Desktop', terminal: 'OpenCode dans le terminal', both: 'Les deux : Desktop + terminal' },
    descs: { desktop: 'Programme normal avec fenêtres et boutons. Démarrage le plus simple.', terminal: 'Taper des commandes dans un terminal.', both: 'Installer les deux. Une seule configuration ci-dessous sert aux deux — rien en double.' },
    download: 'Télécharger OpenCode Desktop pour mon ordinateur',
    shared: 'Une configuration pour les deux : Desktop et terminal sur le même ordinateur et le même compte utilisateur lisent le même fichier de réglages (~/.config/opencode/opencode.json ; sous Windows %USERPROFILE%\\.config\\opencode\\opencode.json) et la même clé enregistrée. Vous connectez FreeLLMAPI une fois, puis choisissez le modèle freellmapi/auto dans la forme ouverte. Si l’application Desktop était ouverte pendant la configuration, fermez-la et rouvrez-la. Seuls les réglages de fenêtre de l’application sont séparés. Un dossier de projet avec son propre opencode.json peut remplacer les réglages partagés pour ce projet.',
    wsl: 'Avertissement Windows : OpenCode en terminal dans Ubuntu (WSL) a son propre dossier personnel, séparé de l’application Desktop Windows — leurs réglages ne sont pas partagés. Exécutez la commande de connexion là où cet OpenCode tourne : Ubuntu pour RedteamAgents, PowerShell/Windows pour l’application Desktop. PowerShell est le côté Windows, pour la configuration Desktop rapide. Ubuntu (WSL) est un dossier Linux séparé, pour le travail terminal complet/RedteamAgents. Ne mélangez pas les commandes entre les deux.',
    body: {
      desktop: 'Installez l’application OpenCode Desktop comme un programme normal avec le bouton ci-dessous, puis ouvrez-la une fois pour qu’elle crée ses réglages. Vous ne tapez aucune commande d’installation. À l’étape de connexion, vous ajouterez FreeLLMAPI en cliquant dans l’application (Settings > Providers), ou avec une commande prête — les deux écrivent les mêmes réglages partagés.',
      terminal: 'Installez OpenCode dans le terminal avec les commandes ci-dessous. À l’étape de connexion, une commande prête le relie à FreeLLMAPI.',
      both: 'Installez l’application Desktop avec le bouton ci-dessous et la forme terminal avec les commandes ci-dessous. Connectez ensuite FreeLLMAPI une seule fois à l’étape de connexion : les deux formes lisent le même fichier de réglages, donc les deux montreront le modèle freellmapi/auto. Fermez et rouvrez l’application Desktop après la connexion.',
    },
    install: {
      windows: '# 1) Cliquez le bouton de téléchargement ci-dessus (opencode-desktop-win-x64.exe ; seuls les portables Snapdragon/ARM prennent le fichier ARM64 sur opencode.ai/desktop).\n# 2) Exécutez le .exe téléchargé et suivez l’installateur.\n# 3) Ouvrez OpenCode une fois depuis le menu Démarrer. Windows 10 ou plus récent requis.',
      macos: '# 1) Cliquez le bouton de téléchargement ci-dessus — c’est déjà le fichier pour votre puce.\n# 2) Ouvrez le .dmg et glissez OpenCode dans Applications. macOS 13 ou plus récent requis.\n# 3) Ouvrez OpenCode une fois depuis Launchpad. Si macOS le bloque, clic droit sur l’application > Open (uniquement pour ce téléchargement officiel).',
      linux: '# 1) Cliquez le bouton de téléchargement ci-dessus — c’est déjà le paquet pour votre Linux (x64 ; les ordinateurs ARM prennent le fichier arm64/aarch64 sur opencode.ai/desktop).\n# 2) Ubuntu/Debian : double-cliquez le .deb, ou exécutez la commande d’installation ci-dessous dans Téléchargements. Fedora : de même avec le .rpm. Arch : rendez l’AppImage exécutable et démarrez-le.\n# 3) Ouvrez OpenCode une fois depuis le menu d’applications.',
    },
    check: 'L’application OpenCode Desktop s’ouvre sur son écran de départ.',
    fix: 'Mauvais fichier pour votre puce/système ? Retéléchargez avec le bouton ci-dessus — il suit vos réponses. L’application s’ouvre mais ne montre pas freellmapi/auto ensuite ? Assurez-vous que l’application FreeLLMAPI tourne, puis ouvrez Settings > Providers et vérifiez que l’entrée freellmapi y est ; si elle manque, refaites le parcours de clics de connexion (Settings > Providers > Show more providers > Custom OpenAI-compatible provider). Fermez ensuite complètement OpenCode Desktop, rouvrez-le et choisissez à nouveau freellmapi/auto.',
    connectDesktop: '# Connectez en cliquant dans l’application OpenCode Desktop (l’application FreeLLMAPI doit tourner) :\n# 1) Dans OpenCode Desktop, ouvrez Settings > Providers, puis Show more providers.\n# 2) Choisissez Custom OpenAI-compatible provider et remplissez exactement :\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    (copiez exactement, avec /v1)\n#    API key: votre clé unifiée freellmapi-... de FreeLLMAPI Dashboard > Keys\n#    Model: auto\n# 3) Cliquez sur Submit.\n# 4) Fermez complètement OpenCode Desktop et rouvrez-le.\n# 5) Choisissez le modèle freellmapi/auto dans le sélecteur et envoyez un petit message de test.\n# Preuve : FreeLLMAPI Dashboard > Logs montre votre requête. Demain : ouvrez d’abord l’application FreeLLMAPI et laissez-la tourner, puis ouvrez OpenCode Desktop.\n# Alternative aux étapes 1-3 : exécutez la commande prête ci-dessous dans un terminal — elle écrit les mêmes réglages partagés ; puis fermez et rouvrez OpenCode Desktop, choisissez freellmapi/auto et envoyez le petit test.',
    connectBoth: '# Cette commande n’a configuré que le côté où vous l’avez exécutée. Sous Windows avec le terminal dans Ubuntu (WSL), ces réglages WSL n’atteignent PAS l’application Desktop Windows : configurez le côté Desktop séparément dans PowerShell (bloc suivant) ou en cliquant Settings > Providers dans l’application. Fermez et rouvrez ensuite Desktop, choisissez-y freellmapi/auto et envoyez un petit test dans les deux formes. Vérifiez FreeLLMAPI Dashboard > Logs. Demain : ouvrez d’abord l’application FreeLLMAPI, puis OpenCode.',
    signInDesktop: '# OpenCode Desktop avec votre compte : ouvrez Settings > Providers, choisissez votre fournisseur et connectez-vous / collez votre clé, puis choisissez son modèle dans le sélecteur et envoyez un petit message de test. Forme terminal à la place : lancez opencode, tapez /connect, puis /models.',
  },
  pt: {
    q: 'Como quer usar o OpenCode?',
    help: 'O OpenCode existe duas vezes: como aplicação desktop onde clica, e como programa de terminal onde escreve. Ambas funcionam com o FreeLLMAPI. A aplicação desktop é a mais fácil para clicar no dia a dia; a forma de terminal serve para escrever comandos.',
    labels: { desktop: 'Aplicação OpenCode Desktop', terminal: 'OpenCode no terminal', both: 'Ambas: Desktop + terminal' },
    descs: { desktop: 'Programa normal com janelas e botões. O início mais fácil.', terminal: 'Escrever comandos numa janela de terminal.', both: 'Instale ambas. Uma configuração abaixo serve para as duas — nada duas vezes.' },
    download: 'Transferir OpenCode Desktop para o meu computador',
    shared: 'Uma configuração para ambas: Desktop e terminal no mesmo computador e na mesma conta de utilizador leem o mesmo ficheiro de definições (~/.config/opencode/opencode.json; no Windows %USERPROFILE%\\.config\\opencode\\opencode.json) e a mesma chave guardada. Liga o FreeLLMAPI uma vez e depois escolhe o modelo freellmapi/auto na forma que abrir. Se a aplicação Desktop estava aberta durante a configuração, feche-a e abra-a outra vez. Só as definições da janela da aplicação são separadas. Uma pasta de projeto com o seu próprio opencode.json pode substituir as definições partilhadas nesse projeto.',
    wsl: 'Aviso Windows: o OpenCode em terminal dentro do Ubuntu (WSL) tem a sua própria pasta pessoal, separada da aplicação Desktop do Windows — as definições não são partilhadas. Execute o comando de ligação no mesmo sítio onde esse OpenCode corre: Ubuntu para trabalho RedteamAgents, PowerShell/Windows para a aplicação Desktop. O PowerShell é o lado Windows, para a configuração rápida Desktop. O Ubuntu (WSL) é uma casa Linux separada, para trabalho de terminal completo/RedteamAgents. Não misture comandos entre os dois.',
    body: {
      desktop: 'Instale a aplicação OpenCode Desktop como um programa normal com o botão abaixo e abra-a uma vez para criar as definições. Não escreve comandos de instalação. No passo de ligação adicionará o FreeLLMAPI a clicar na aplicação (Settings > Providers), ou com um comando pronto — ambos escrevem as mesmas definições partilhadas.',
      terminal: 'Instale o OpenCode no terminal com os comandos abaixo. No passo de ligação, um comando pronto liga-o ao FreeLLMAPI.',
      both: 'Instale a aplicação Desktop com o botão abaixo e a forma de terminal com os comandos abaixo. Depois ligue o FreeLLMAPI só uma vez no passo de ligação: ambas as formas leem o mesmo ficheiro de definições, por isso ambas mostrarão o modelo freellmapi/auto. Feche e reabra a aplicação Desktop depois de ligar.',
    },
    install: {
      windows: '# 1) Clique no botão de transferência acima (opencode-desktop-win-x64.exe; só portáteis Snapdragon/ARM levam o ficheiro ARM64 de opencode.ai/desktop).\n# 2) Execute o .exe transferido e siga o instalador.\n# 3) Abra o OpenCode uma vez a partir do menu Iniciar. É preciso Windows 10 ou mais recente.',
      macos: '# 1) Clique no botão de transferência acima — já é o ficheiro para o seu chip.\n# 2) Abra o .dmg e arraste OpenCode para Aplicações. É preciso macOS 13 ou mais recente.\n# 3) Abra o OpenCode uma vez a partir do Launchpad. Se o macOS o bloquear, clique com o botão direito na aplicação > Open (só para esta transferência oficial).',
      linux: '# 1) Clique no botão de transferência acima — já é o pacote para o seu Linux (x64; computadores ARM levam o ficheiro arm64/aarch64 de opencode.ai/desktop).\n# 2) Ubuntu/Debian: clique duas vezes no .deb, ou execute o comando de instalação abaixo na pasta Transferências. Fedora: o mesmo com o .rpm. Arch: torne o AppImage executável e inicie-o.\n# 3) Abra o OpenCode uma vez a partir do menu de aplicações.',
    },
    check: 'A aplicação OpenCode Desktop abre no ecrã inicial.',
    fix: 'Ficheiro errado para o chip/sistema? Transfira outra vez com o botão acima — segue as suas respostas. A aplicação abre mas depois não mostra freellmapi/auto? Certifique-se de que a aplicação FreeLLMAPI está a funcionar, depois abra Settings > Providers e confirme que a entrada freellmapi lá está; se faltar, repita o caminho de cliques de ligação (Settings > Providers > Show more providers > Custom OpenAI-compatible provider). Depois feche o OpenCode Desktop por completo, reabra-o e escolha freellmapi/auto outra vez.',
    connectDesktop: '# Ligue a clicar dentro da aplicação OpenCode Desktop (a aplicação FreeLLMAPI tem de estar a funcionar):\n# 1) No OpenCode Desktop abra Settings > Providers, depois Show more providers.\n# 2) Escolha Custom OpenAI-compatible provider e preencha exatamente:\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    (copie exatamente, incluindo /v1)\n#    API key: a sua chave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys\n#    Model: auto\n# 3) Clique em Submit.\n# 4) Feche o OpenCode Desktop por completo e abra-o outra vez.\n# 5) Escolha o modelo freellmapi/auto no seletor e envie uma mensagem de teste pequena.\n# Prova: FreeLLMAPI Dashboard > Logs mostra o seu pedido. Amanhã: abra primeiro a aplicação FreeLLMAPI e deixe-a a funcionar, depois abra o OpenCode Desktop.\n# Alternativa em vez dos passos 1-3: execute o comando pronto abaixo num terminal — escreve as mesmas definições partilhadas; depois feche e reabra o OpenCode Desktop, escolha freellmapi/auto e envie o teste pequeno.',
    connectBoth: '# Este comando configurou apenas o lado onde o executou. No Windows com o terminal dentro do Ubuntu (WSL), essas definições do WSL NÃO chegam à aplicação Desktop do Windows: configure o lado Desktop separadamente no PowerShell (bloco seguinte) ou a clicar em Settings > Providers dentro da aplicação. Depois feche e reabra o Desktop, escolha lá freellmapi/auto e envie um teste pequeno em ambas as formas. Verifique FreeLLMAPI Dashboard > Logs. Amanhã: abra primeiro a aplicação FreeLLMAPI, depois o OpenCode.',
    signInDesktop: '# OpenCode Desktop com a sua conta: abra Settings > Providers, escolha o seu fornecedor e inicie sessão / cole a sua chave, depois escolha o modelo dele no seletor e envie uma mensagem de teste pequena. Forma de terminal em vez disso: execute opencode, escreva /connect, depois /models.',
  },
  ja: {
    q: 'OpenCode をどう使いたいですか？',
    help: 'OpenCode には2つの形があります。クリックして使うデスクトップアプリと、入力して使うターミナルプログラムです。どちらも FreeLLMAPI で動きます。日常のクリックにはデスクトップアプリが最も簡単で、ターミナル形式はコマンド入力用です。',
    labels: { desktop: 'OpenCode デスクトップアプリ', terminal: 'ターミナルの OpenCode', both: '両方：Desktop + ターミナル' },
    descs: { desktop: 'ウィンドウとボタンのある普通のプログラム。最も簡単な開始。', terminal: 'ターミナルウィンドウにコマンドを入力。', both: '両方インストール。下の1回の設定が両方に効きます。二度手間なし。' },
    download: 'このコンピューター用 OpenCode Desktop をダウンロード',
    shared: '両方に1回の設定：同じコンピューター・同じユーザーアカウントの Desktop とターミナルは同じ設定ファイル（~/.config/opencode/opencode.json、Windows では %USERPROFILE%\\.config\\opencode\\opencode.json）と保存された同じキーを読みます。FreeLLMAPI を一度接続すれば、開いた形でモデル freellmapi/auto を選ぶだけです。設定中にデスクトップアプリが開いていた場合は閉じて開き直してください。分かれているのはアプリのウィンドウ設定だけです。プロジェクトフォルダに独自の opencode.json があると、そのプロジェクトでは共有設定を上書きできます。',
    wsl: 'Windows の注意：Ubuntu（WSL）内のターミナル OpenCode は独自のホームフォルダを持ち、Windows デスクトップアプリとは別です。設定は共有されません。接続コマンドは、その OpenCode が動く場所で実行してください。RedteamAgents 作業は Ubuntu、デスクトップアプリは PowerShell/Windows です。 PowerShell は Windows 側で、クイックな Desktop 設定用です。Ubuntu（WSL）は別の Linux ホームで、完全／RedteamAgents のターミナル作業用です。コマンドを混ぜないでください。',
    body: {
      desktop: '下のボタンで OpenCode デスクトップアプリを普通のプログラムとしてインストールし、設定を作るため一度開いてください。インストールコマンドは入力しません。接続ステップでは、アプリ内のクリック（Settings > Providers）か、用意された1つのコマンドで FreeLLMAPI を追加します。どちらも同じ共有設定を書きます。',
      terminal: '下のコマンドでターミナルに OpenCode をインストールしてください。接続ステップでは、用意されたコマンド1つで FreeLLMAPI に接続します。',
      both: '下のボタンでデスクトップアプリを、下のコマンドでターミナル形式をインストールしてください。接続ステップで FreeLLMAPI を接続するのは一度だけです。両形式とも同じ設定ファイルを読むので、両方にモデル freellmapi/auto が表示されます。接続後はデスクトップアプリを閉じて開き直してください。',
    },
    install: {
      windows: '# 1) 上のダウンロードボタンをクリック（opencode-desktop-win-x64.exe。Snapdragon/ARM ノートだけ opencode.ai/desktop の ARM64 ファイル）。\n# 2) ダウンロードした .exe を実行し、インストーラーに従う。\n# 3) スタートメニューから OpenCode を一度開く。Windows 10 以降が必要。',
      macos: '# 1) 上のダウンロードボタンをクリック — すでにチップに合うファイルです。\n# 2) .dmg を開き、OpenCode をアプリケーションへドラッグ。macOS 13 以降が必要。\n# 3) Launchpad から OpenCode を一度開く。macOS がブロックしたらアプリを右クリック > Open（この公式ダウンロードの場合のみ）。',
      linux: '# 1) 上のダウンロードボタンをクリック — すでにあなたの Linux 用パッケージです（x64。ARM コンピューターは opencode.ai/desktop の arm64/aarch64 ファイル）。\n# 2) Ubuntu/Debian：.deb をダブルクリック、またはダウンロードフォルダで下のインストールコマンドを実行。Fedora：.rpm で同じ。Arch：AppImage を実行可能にして起動。\n# 3) アプリメニューから OpenCode を一度開く。',
    },
    check: 'OpenCode デスクトップアプリが開始画面で開きます。',
    fix: 'チップ／システムに合わないファイルですか？上のボタンで再ダウンロードしてください。回答に合わせて選ばれます。アプリは開くのに後で freellmapi/auto が出ない場合は、FreeLLMAPI アプリが動いていることを確認し、Settings > Providers を開いて freellmapi の項目があるか確認してください。なければ接続のクリック手順（Settings > Providers > Show more providers > Custom OpenAI-compatible provider）をやり直してください。その後 OpenCode Desktop を完全に閉じて開き直し、freellmapi/auto を選び直してください。',
    connectDesktop: '# OpenCode デスクトップアプリ内のクリックで接続します（FreeLLMAPI アプリが動いていること）：\n# 1) OpenCode Desktop で Settings > Providers、次に Show more providers を開く。\n# 2) Custom OpenAI-compatible provider を選び、正確に入力：\n#    Provider ID: freellmapi    Display name: FreeLLMAPI\n#    Base URL: {url}/v1    （/v1 を含め正確にコピー）\n#    API key: FreeLLMAPI Dashboard > Keys の統一 freellmapi-... キー\n#    Model: auto\n# 3) Submit をクリックしてください。\n# 4) OpenCode Desktop を完全に閉じて開き直してください。\n# 5) モデル選択で freellmapi/auto を選んで小さなテストメッセージを送ってください。\n# 証拠：FreeLLMAPI Dashboard > Logs にリクエストが表示されます。明日はまず FreeLLMAPI アプリを開いて動かしたままにし、次に OpenCode Desktop を開いてください。\n# 手順1-3の代わり：ターミナルで下の用意されたコマンドを実行しても同じ共有設定が書かれます。その後 OpenCode Desktop を閉じて開き直し、freellmapi/auto を選んで小さなテストを送ってください。',
    connectBoth: '# このコマンドが設定したのは、実行した側だけです。Windows でターミナルが Ubuntu（WSL）内にある場合、その WSL 設定は Windows デスクトップアプリには届きません。Desktop 側は PowerShell（次のブロック）で別に設定するか、アプリ内の Settings > Providers をクリックして設定してください。その後 Desktop を閉じて開き直し、そこで freellmapi/auto を選び、両形式で小さなテストを送ってください。FreeLLMAPI Dashboard > Logs を確認してください。明日はまず FreeLLMAPI アプリ、次に OpenCode を開いてください。',
    signInDesktop: '# 自分のアカウントで OpenCode Desktop：Settings > Providers を開き、プロバイダーを選んでサインイン／自分のキーを貼り、モデル選択でそのモデルを選んで小さなテストメッセージを送ってください。ターミナル形式の場合は opencode を実行し、/connect、次に /models と入力します。',
  },
};

/**
 * Structured click-first Desktop connect + quick finish (integrator API).
 *
 * The prose above stays as a fallback. Prefer rendering these exports:
 * - ocDesktopConnect(locale, freeUrl): title/intro/steps plus `fields`, one
 *   exact value per field, so the integrator can render one copy button per
 *   field (CopyPromptButton prompt={field.value}) instead of asking a
 *   beginner to retype anything. The Base URL value is the only place the
 *   local address appears; main prose never shows an IP address or port.
 *   `apiKey` is guidance only (copyable: false): the user pastes their own
 *   unified key from FreeLLMAPI Dashboard > Keys; never render a fake key.
 * - ocQuickFinish(locale, form): explicit finish card for the quick path —
 *   done / tomorrow / update / stop / optional continue to the full setup.
 * - OCX[locale].terminalRequired / windowsPlaces / sharedTruth: plain
 *   truth lines for the form selector and the Windows steps.
 */
export const OC_PROVIDER = {
  providerId: 'freellmapi',
  displayName: 'FreeLLMAPI',
  modelId: 'auto',
  modelPicker: 'freellmapi/auto',
} as const;

/** Exact Base URL to paste: the FreeLLMAPI address with /v1, never doubled. */
export function ocBaseUrl(freeUrl: string): string {
  const base = freeUrl.trim().replace(/\/+$/, '');
  return base.endsWith('/v1') ? base : base + '/v1';
}

export type OCCopyFieldId = 'providerId' | 'displayName' | 'baseUrl' | 'modelId' | 'modelPicker';
export type OCCopyField = { id: OCCopyFieldId; label: string; value: string; hint: string };

export type OCXText = {
  copyTitle: string; copyIntro: string; clickSteps: string[];
  fieldLabels: Record<OCCopyFieldId, string>;
  fieldHints: Record<OCCopyFieldId, string>;
  apiKeyLabel: string; apiKeyHint: string;
  restart: string; test: string; logs: string; tomorrow: string;
  terminalRequired: string; windowsPlaces: string; sharedTruth: string;
  finish: {
    title: string; done: string; tomorrow: string;
    updateDesktop: string; updateTerminal: string; stop: string;
    continueTitle: string; continueBody: string;
  };
};

export const OCX: Record<Locale, OCXText> = {
  en: {
    copyTitle: 'Copy these exact values into OpenCode Desktop',
    copyIntro: 'Click first — no terminal is needed for this quick setup. In OpenCode Desktop open Settings > Providers, then Show more providers, then Custom OpenAI-compatible provider. Use one copy button for each value below and paste it into the matching box. Do not type the address by hand.',
    clickSteps: [
      'Leave the FreeLLMAPI app running first.',
      'In OpenCode Desktop open Settings > Providers.',
      'Click Show more providers and choose Custom OpenAI-compatible provider.',
      'Paste the copied values below and your own unified key.',
      'Click Submit, then close OpenCode Desktop fully and open it again.',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: 'Model to pick after restart' },
    fieldHints: {
      providerId: 'Paste into the Provider ID box, exactly as copied.',
      displayName: 'The name you will see in the provider list.',
      baseUrl: 'Paste exactly. Do not add or remove anything at the end.',
      modelId: 'Paste into the Model box. This one short word is correct.',
      modelPicker: 'After restarting Desktop, choose this in the model picker.',
    },
    apiKeyLabel: 'API key (your own key)',
    apiKeyHint: 'Paste your own unified key from FreeLLMAPI Dashboard > Keys. It starts with freellmapi-. Never share it or post it in chat or Discord.',
    restart: 'After Submit, close OpenCode Desktop fully and open it again. The new model may not appear until you restart it.',
    test: 'Pick freellmapi/auto in the model picker and send a tiny test: “Say hello in one short sentence.”',
    logs: 'Proof: open FreeLLMAPI Dashboard > Logs. Your test request should be listed there. If it is not, the FreeLLMAPI app is not running or the model is not freellmapi/auto.',
    tomorrow: 'Tomorrow, always open the FreeLLMAPI app first and leave it running, then open OpenCode. If FreeLLMAPI is closed, OpenCode cannot use the free models.',
    terminalRequired: 'The full Project Zero setup and RedteamAgents need OpenCode in Terminal. Desktop alone is not enough for them, even if Desktop works perfectly. Choose Both if you want easy clicking plus the full workflow; choose Terminal if you only do the full workflow.',
    windowsPlaces: 'Windows has two different places. PowerShell is the Windows side: use it for quick Desktop setup commands. Ubuntu (WSL) is a separate Linux home inside Windows: use it for full and RedteamAgents terminal work. Settings and keys saved on one side do not appear on the other side, so do not mix commands between PowerShell and Ubuntu.',
    sharedTruth: 'Desktop and Terminal share settings and the saved key only on the same computer and the same user account. Another user account, another computer, or Ubuntu (WSL) has separate settings.',
    finish: {
      title: 'Quick setup finished — you can stop here',
      done: 'Done: OpenCode is connected to FreeLLMAPI, the model is freellmapi/auto, the test answered, and the request appears in FreeLLMAPI Dashboard > Logs. You can stop here and just use it.',
      tomorrow: 'Tomorrow: open the FreeLLMAPI app first and leave it running, then open OpenCode Desktop and check the model still says freellmapi/auto.',
      updateDesktop: 'Update: if OpenCode Desktop offers an update, accept it; or download the newest official installer from opencode.ai/desktop and install it over the old app. Your settings and key stay. After updating, restart Desktop, check freellmapi/auto, send a test and look at Logs. Update the FreeLLMAPI app in the app itself, then open it before OpenCode Desktop.',
      updateTerminal: 'Update terminal OpenCode in the same terminal where it runs (Ubuntu for WSL, PowerShell for the Windows side) with: npm install -g opencode-ai@latest — then close and reopen that terminal, run opencode --version, pick freellmapi/auto and do the test + Logs check.',
      stop: 'Stop for today: close OpenCode. If you also want FreeLLMAPI off, quit the FreeLLMAPI app. Nothing is deleted; your settings and key stay for tomorrow.',
      continueTitle: 'Optional: continue to the full setup',
      continueBody: 'Only continue if you want Project Zero tasks or RedteamAgents. The full setup also needs terminal OpenCode (on Windows: inside Ubuntu WSL), so switch to the full setup above and follow the extra steps. The quick setup is complete without it.',
    },
  },
  sk: {
    copyTitle: 'Skopíruj tieto presné hodnoty do OpenCode Desktop',
    copyIntro: 'Najprv klikaj — na toto rýchle nastavenie terminál nepotrebuješ. V OpenCode Desktop otvor Settings > Providers, potom Show more providers a Custom OpenAI-compatible provider. Pre každú hodnotu nižšie použi tlačidlo kopírovania a vlož ju do správneho políčka. Adresu nepíš ručne.',
    clickSteps: [
      'Najprv nechaj bežať aplikáciu FreeLLMAPI.',
      'V OpenCode Desktop otvor Settings > Providers.',
      'Klikni na Show more providers a vyber Custom OpenAI-compatible provider.',
      'Vlož skopírované hodnoty nižšie a svoj vlastný jednotný kľúč.',
      'Klikni na Submit, potom OpenCode Desktop úplne zavri a otvor znova.',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: 'Model na výber po reštarte' },
    fieldHints: {
      providerId: 'Vlož do políčka Provider ID presne tak, ako si skopíroval.',
      displayName: 'Názov, ktorý uvidíš v zozname poskytovateľov.',
      baseUrl: 'Vlož presne. Na konci nič nepridávaj ani nemaž.',
      modelId: 'Vlož do políčka Model. Toto jedno krátke slovo je správne.',
      modelPicker: 'Po reštarte Desktopu toto vyber vo výbere modelu.',
    },
    apiKeyLabel: 'API key (tvoj vlastný kľúč)',
    apiKeyHint: 'Vlož svoj jednotný kľúč z FreeLLMAPI Dashboard > Keys. Začína sa na freellmapi-. Nikdy ho nezdieľaj ani neposielaj do chatu alebo na Discord.',
    restart: 'Po Submit OpenCode Desktop úplne zavri a otvor znova. Nový model sa môže ukázať až po reštarte.',
    test: 'Vo výbere modelu vyber freellmapi/auto a pošli malý test: „Pozdrav ma jednou krátkou vetou.“',
    logs: 'Dôkaz: otvor FreeLLMAPI Dashboard > Logs. Tvoja testovacia požiadavka tam má byť. Ak tam nie je, aplikácia FreeLLMAPI nebeží alebo model nie je freellmapi/auto.',
    tomorrow: 'Zajtra vždy najprv otvor aplikáciu FreeLLMAPI a nechaj ju bežať, až potom otvor OpenCode. Ak je FreeLLMAPI zavreté, OpenCode modely zadarmo použiť nemôže.',
    terminalRequired: 'Celý Project Zero workflow aj RedteamAgents potrebujú OpenCode v termináli. Samotný Desktop na ne nestačí, aj keď funguje dokonale. Ak chceš ľahké klikanie aj celý workflow, vyber Oboje; ak robíš len celý workflow, vyber terminál.',
    windowsPlaces: 'Windows má dve rôzne miesta. PowerShell je windowsová strana: používaj ho na príkazy rýchleho Desktop nastavenia. Ubuntu (WSL) je samostatný linuxový domov vnútri Windowsu: používaj ho na terminálovú prácu celého workflow a RedteamAgents. Nastavenia a kľúče uložené na jednej strane sa na druhej neukážu, preto príkazy medzi PowerShellom a Ubuntu nemiešaj.',
    sharedTruth: 'Desktop a terminál zdieľajú nastavenia a uložený kľúč len na tom istom počítači a v tom istom používateľskom účte. Iný účet, iný počítač alebo Ubuntu (WSL) má nastavenia samostatné.',
    finish: {
      title: 'Rýchle nastavenie hotové — tu môžeš skončiť',
      done: 'Hotovo: OpenCode je pripojený na FreeLLMAPI, model je freellmapi/auto, test odpovedal a požiadavka je vo FreeLLMAPI Dashboard > Logs. Tu môžeš skončiť a jednoducho ho používať.',
      tomorrow: 'Zajtra: najprv otvor aplikáciu FreeLLMAPI a nechaj ju bežať, potom otvor OpenCode Desktop a skontroluj, že model stále ukazuje freellmapi/auto.',
      updateDesktop: 'Aktualizácia: ak OpenCode Desktop ponúkne aktualizáciu, prijmi ju; alebo stiahni najnovší oficiálny inštalátor z opencode.ai/desktop a nainštaluj ho cez starú aplikáciu. Nastavenia a kľúč zostanú. Po aktualizácii Desktop reštartuj, skontroluj freellmapi/auto, pošli test a pozri Logs. Aplikáciu FreeLLMAPI aktualizuj v samotnej aplikácii a potom ju otvor pred OpenCode Desktop.',
      updateTerminal: 'Terminálový OpenCode aktualizuj v tom istom termináli, kde beží (Ubuntu pre WSL, PowerShell pre windowsovú stranu) príkazom: npm install -g opencode-ai@latest — potom ten terminál zavri a otvor znova, spusti opencode --version, vyber freellmapi/auto a urob test + kontrolu Logs.',
      stop: 'Na dnes skonči: zavri OpenCode. Ak chceš vypnúť aj FreeLLMAPI, ukonči aplikáciu FreeLLMAPI. Nič sa nevymaže; nastavenia a kľúč zostanú na zajtra.',
      continueTitle: 'Voliteľné: pokračovať na celé nastavenie',
      continueBody: 'Pokračuj len ak chceš Project Zero úlohy alebo RedteamAgents. Celé nastavenie potrebuje aj terminálový OpenCode (na Windowse vnútri Ubuntu WSL), takže hore prepni na celé nastavenie a nasleduj ďalšie kroky. Rýchle nastavenie je hotové aj bez toho.',
    },
  },
  es: {
    copyTitle: 'Copia estos valores exactos en OpenCode Desktop',
    copyIntro: 'Primero clics: para esta configuración rápida no necesitas terminal. En OpenCode Desktop abre Settings > Providers, luego Show more providers y Custom OpenAI-compatible provider. Usa un botón de copia para cada valor de abajo y pégalo en su casilla. No escribas la dirección a mano.',
    clickSteps: [
      'Deja primero funcionando la aplicación FreeLLMAPI.',
      'En OpenCode Desktop abre Settings > Providers.',
      'Haz clic en Show more providers y elige Custom OpenAI-compatible provider.',
      'Pega los valores copiados de abajo y tu propia clave unificada.',
      'Haz clic en Submit, luego cierra OpenCode Desktop por completo y ábrelo de nuevo.',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: 'Modelo a elegir tras reiniciar' },
    fieldHints: {
      providerId: 'Pégalo en la casilla Provider ID, exactamente como se copió.',
      displayName: 'El nombre que verás en la lista de proveedores.',
      baseUrl: 'Pégala exactamente. No añadas ni quites nada al final.',
      modelId: 'Pégalo en la casilla Model. Esta palabra corta es correcta.',
      modelPicker: 'Tras reiniciar Desktop, elige esto en el selector de modelo.',
    },
    apiKeyLabel: 'API key (tu propia clave)',
    apiKeyHint: 'Pega tu clave unificada de FreeLLMAPI Dashboard > Keys. Empieza por freellmapi-. Nunca la compartas ni la publiques en un chat o Discord.',
    restart: 'Tras Submit, cierra OpenCode Desktop por completo y ábrelo de nuevo. El modelo nuevo puede no aparecer hasta reiniciarlo.',
    test: 'Elige freellmapi/auto en el selector de modelo y envía una prueba pequeña: «Salúdame en una frase corta».',
    logs: 'Prueba: abre FreeLLMAPI Dashboard > Logs. Tu solicitud de prueba debe aparecer allí. Si no aparece, la aplicación FreeLLMAPI no está funcionando o el modelo no es freellmapi/auto.',
    tomorrow: 'Mañana abre siempre primero la aplicación FreeLLMAPI, déjala funcionando y luego abre OpenCode. Si FreeLLMAPI está cerrada, OpenCode no puede usar los modelos gratis.',
    terminalRequired: 'La configuración completa de Project Zero y RedteamAgents necesitan OpenCode en terminal. Desktop solo no basta para ellos, aunque Desktop funcione perfectamente. Elige Ambas si quieres clics fáciles y el workflow completo; elige terminal si solo haces el workflow completo.',
    windowsPlaces: 'Windows tiene dos lugares distintos. PowerShell es el lado de Windows: úsalo para los comandos de la configuración rápida de Desktop. Ubuntu (WSL) es un hogar Linux separado dentro de Windows: úsalo para el trabajo de terminal completo y RedteamAgents. Los ajustes y claves guardados en un lado no aparecen en el otro, así que no mezcles comandos entre PowerShell y Ubuntu.',
    sharedTruth: 'Desktop y terminal comparten ajustes y la clave guardada solo en la misma computadora y la misma cuenta de usuario. Otra cuenta, otra computadora o Ubuntu (WSL) tiene ajustes separados.',
    finish: {
      title: 'Configuración rápida terminada: puedes parar aquí',
      done: 'Listo: OpenCode está conectado a FreeLLMAPI, el modelo es freellmapi/auto, la prueba respondió y la solicitud aparece en FreeLLMAPI Dashboard > Logs. Puedes parar aquí y simplemente usarlo.',
      tomorrow: 'Mañana: abre primero la aplicación FreeLLMAPI y déjala funcionando, luego abre OpenCode Desktop y comprueba que el modelo sigue diciendo freellmapi/auto.',
      updateDesktop: 'Actualizar: si OpenCode Desktop ofrece una actualización, acéptala; o descarga el instalador oficial más nuevo de opencode.ai/desktop e instálalo sobre la aplicación vieja. Tus ajustes y tu clave se quedan. Tras actualizar, reinicia Desktop, comprueba freellmapi/auto, envía una prueba y mira Logs. Actualiza la aplicación FreeLLMAPI en la propia aplicación y luego ábrela antes que OpenCode Desktop.',
      updateTerminal: 'Actualiza el OpenCode de terminal en el mismo terminal donde corre (Ubuntu para WSL, PowerShell para el lado Windows) con: npm install -g opencode-ai@latest — luego cierra y reabre ese terminal, ejecuta opencode --version, elige freellmapi/auto y haz la prueba + revisión de Logs.',
      stop: 'Para por hoy: cierra OpenCode. Si también quieres apagar FreeLLMAPI, cierra la aplicación FreeLLMAPI. No se borra nada; tus ajustes y tu clave quedan para mañana.',
      continueTitle: 'Opcional: seguir con la configuración completa',
      continueBody: 'Sigue solo si quieres tareas de Project Zero o RedteamAgents. La configuración completa también necesita OpenCode en terminal (en Windows: dentro de Ubuntu WSL), así que cambia arriba a la configuración completa y sigue los pasos extra. La configuración rápida está completa sin eso.',
    },
  },
  de: {
    copyTitle: 'Kopiere diese genauen Werte in OpenCode Desktop',
    copyIntro: 'Zuerst klicken — für diese schnelle Einrichtung ist kein Terminal nötig. Öffne in OpenCode Desktop Settings > Providers, dann Show more providers und Custom OpenAI-compatible provider. Nutze für jeden Wert unten eine Kopier-Schaltfläche und füge ihn in das passende Feld ein. Tippe die Adresse nicht von Hand.',
    clickSteps: [
      'Lasse zuerst die FreeLLMAPI-App laufen.',
      'Öffne in OpenCode Desktop Settings > Providers.',
      'Klicke Show more providers und wähle Custom OpenAI-compatible provider.',
      'Füge die kopierten Werte unten und deinen eigenen einheitlichen Schlüssel ein.',
      'Klicke Submit, schließe OpenCode Desktop dann vollständig und öffne es erneut.',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: 'Modell nach dem Neustart wählen' },
    fieldHints: {
      providerId: 'Genau wie kopiert in das Feld Provider ID einfügen.',
      displayName: 'Der Name, den du in der Anbieterliste siehst.',
      baseUrl: 'Genau einfügen. Am Ende nichts hinzufügen oder entfernen.',
      modelId: 'In das Feld Model einfügen. Dieses eine kurze Wort ist richtig.',
      modelPicker: 'Nach dem Neustart von Desktop dies in der Modellauswahl wählen.',
    },
    apiKeyLabel: 'API key (dein eigener Schlüssel)',
    apiKeyHint: 'Füge deinen einheitlichen Schlüssel aus FreeLLMAPI Dashboard > Keys ein. Er beginnt mit freellmapi-. Teile ihn nie und poste ihn nicht in Chat oder Discord.',
    restart: 'Schließe OpenCode Desktop nach Submit vollständig und öffne es erneut. Das neue Modell erscheint vielleicht erst nach dem Neustart.',
    test: 'Wähle in der Modellauswahl freellmapi/auto und sende einen kleinen Test: „Begrüße mich in einem kurzen Satz.“',
    logs: 'Beweis: Öffne FreeLLMAPI Dashboard > Logs. Deine Testanfrage sollte dort stehen. Wenn nicht, läuft die FreeLLMAPI-App nicht oder das Modell ist nicht freellmapi/auto.',
    tomorrow: 'Öffne morgen immer zuerst die FreeLLMAPI-App, lasse sie laufen und öffne dann OpenCode. Ist FreeLLMAPI geschlossen, kann OpenCode die Gratis-Modelle nicht nutzen.',
    terminalRequired: 'Der komplette Project-Zero-Workflow und RedteamAgents brauchen OpenCode im Terminal. Desktop allein reicht dafür nicht, auch wenn Desktop perfekt funktioniert. Wähle Beides für einfaches Klicken plus kompletten Workflow; wähle Terminal, wenn du nur den kompletten Workflow machst.',
    windowsPlaces: 'Windows hat zwei verschiedene Orte. PowerShell ist die Windows-Seite: nutze es für Befehle der schnellen Desktop-Einrichtung. Ubuntu (WSL) ist ein getrenntes Linux-Zuhause in Windows: nutze es für Terminalarbeit im kompletten Workflow und RedteamAgents. Einstellungen und Schlüssel von einer Seite erscheinen nicht auf der anderen, also mische keine Befehle zwischen PowerShell und Ubuntu.',
    sharedTruth: 'Desktop und Terminal teilen Einstellungen und den gespeicherten Schlüssel nur auf demselben Computer und demselben Benutzerkonto. Ein anderes Konto, ein anderer Computer oder Ubuntu (WSL) hat getrennte Einstellungen.',
    finish: {
      title: 'Schnelle Einrichtung fertig — du kannst hier stoppen',
      done: 'Fertig: OpenCode ist mit FreeLLMAPI verbunden, das Modell ist freellmapi/auto, der Test hat geantwortet und die Anfrage steht in FreeLLMAPI Dashboard > Logs. Du kannst hier stoppen und es einfach nutzen.',
      tomorrow: 'Morgen: zuerst die FreeLLMAPI-App öffnen und laufen lassen, dann OpenCode Desktop öffnen und prüfen, ob das Modell noch freellmapi/auto zeigt.',
      updateDesktop: 'Aktualisieren: Bietet OpenCode Desktop ein Update an, nimm es an; oder lade den neuesten offiziellen Installer von opencode.ai/desktop und installiere ihn über die alte App. Einstellungen und Schlüssel bleiben. Starte Desktop nach dem Update neu, prüfe freellmapi/auto, sende einen Test und schaue in Logs. Aktualisiere die FreeLLMAPI-App in der App selbst und öffne sie dann vor OpenCode Desktop.',
      updateTerminal: 'Aktualisiere Terminal-OpenCode in demselben Terminal, in dem es läuft (Ubuntu für WSL, PowerShell für die Windows-Seite) mit: npm install -g opencode-ai@latest — schließe und öffne dieses Terminal dann erneut, führe opencode --version aus, wähle freellmapi/auto und mache Test + Logs-Prüfung.',
      stop: 'Für heute stoppen: OpenCode schließen. Willst du auch FreeLLMAPI aus, beende die FreeLLMAPI-App. Nichts wird gelöscht; Einstellungen und Schlüssel bleiben für morgen.',
      continueTitle: 'Optional: mit der kompletten Einrichtung weiter',
      continueBody: 'Mache nur weiter, wenn du Project-Zero-Aufgaben oder RedteamAgents willst. Die komplette Einrichtung braucht auch Terminal-OpenCode (auf Windows: in Ubuntu WSL), also wechsle oben zur kompletten Einrichtung und folge den Zusatzschritten. Die schnelle Einrichtung ist auch ohne das fertig.',
    },
  },
  fr: {
    copyTitle: 'Copiez ces valeurs exactes dans OpenCode Desktop',
    copyIntro: 'Cliquez d’abord — aucun terminal n’est nécessaire pour cette configuration rapide. Dans OpenCode Desktop, ouvrez Settings > Providers, puis Show more providers et Custom OpenAI-compatible provider. Utilisez un bouton de copie pour chaque valeur ci-dessous et collez-la dans la case correspondante. Ne tapez pas l’adresse à la main.',
    clickSteps: [
      'Laissez d’abord l’application FreeLLMAPI tourner.',
      'Dans OpenCode Desktop, ouvrez Settings > Providers.',
      'Cliquez Show more providers et choisissez Custom OpenAI-compatible provider.',
      'Collez les valeurs copiées ci-dessous et votre propre clé unifiée.',
      'Cliquez Submit, puis fermez complètement OpenCode Desktop et rouvrez-le.',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: 'Modèle à choisir après redémarrage' },
    fieldHints: {
      providerId: 'Collez dans la case Provider ID, exactement comme copié.',
      displayName: 'Le nom que vous verrez dans la liste des fournisseurs.',
      baseUrl: 'Collez exactement. N’ajoutez ni ne retirez rien à la fin.',
      modelId: 'Collez dans la case Model. Ce seul petit mot est correct.',
      modelPicker: 'Après le redémarrage de Desktop, choisissez ceci dans le sélecteur de modèle.',
    },
    apiKeyLabel: 'API key (votre propre clé)',
    apiKeyHint: 'Collez votre clé unifiée de FreeLLMAPI Dashboard > Keys. Elle commence par freellmapi-. Ne la partagez jamais et ne la publiez pas dans un chat ou Discord.',
    restart: 'Après Submit, fermez complètement OpenCode Desktop et rouvrez-le. Le nouveau modèle peut n’apparaître qu’après ce redémarrage.',
    test: 'Choisissez freellmapi/auto dans le sélecteur de modèle et envoyez un petit test : « Salue-moi en une phrase courte. »',
    logs: 'Preuve : ouvrez FreeLLMAPI Dashboard > Logs. Votre requête de test doit y figurer. Sinon, l’application FreeLLMAPI ne tourne pas ou le modèle n’est pas freellmapi/auto.',
    tomorrow: 'Demain, ouvrez toujours d’abord l’application FreeLLMAPI, laissez-la tourner, puis ouvrez OpenCode. Si FreeLLMAPI est fermée, OpenCode ne peut pas utiliser les modèles gratuits.',
    terminalRequired: 'La configuration complète Project Zero et RedteamAgents exigent OpenCode dans le terminal. Desktop seul ne suffit pas pour eux, même si Desktop fonctionne parfaitement. Choisissez Les deux pour des clics faciles plus le workflow complet ; choisissez terminal si vous ne faites que le workflow complet.',
    windowsPlaces: 'Windows a deux endroits différents. PowerShell est le côté Windows : utilisez-le pour les commandes de la configuration Desktop rapide. Ubuntu (WSL) est un dossier Linux séparé dans Windows : utilisez-le pour le travail terminal complet et RedteamAgents. Les réglages et clés enregistrés d’un côté n’apparaissent pas de l’autre, ne mélangez donc pas les commandes entre PowerShell et Ubuntu.',
    sharedTruth: 'Desktop et terminal partagent les réglages et la clé enregistrée uniquement sur le même ordinateur et le même compte utilisateur. Un autre compte, un autre ordinateur ou Ubuntu (WSL) a des réglages séparés.',
    finish: {
      title: 'Configuration rapide terminée — vous pouvez vous arrêter ici',
      done: 'Terminé : OpenCode est connecté à FreeLLMAPI, le modèle est freellmapi/auto, le test a répondu et la requête figure dans FreeLLMAPI Dashboard > Logs. Vous pouvez vous arrêter ici et simplement l’utiliser.',
      tomorrow: 'Demain : ouvrez d’abord l’application FreeLLMAPI et laissez-la tourner, puis ouvrez OpenCode Desktop et vérifiez que le modèle affiche toujours freellmapi/auto.',
      updateDesktop: 'Mise à jour : si OpenCode Desktop propose une mise à jour, acceptez-la ; ou téléchargez le nouvel installateur officiel sur opencode.ai/desktop et installez-le par-dessus l’ancienne application. Vos réglages et votre clé restent. Après la mise à jour, redémarrez Desktop, vérifiez freellmapi/auto, envoyez un test et regardez Logs. Mettez l’application FreeLLMAPI à jour dans l’application elle-même, puis ouvrez-la avant OpenCode Desktop.',
      updateTerminal: 'Mettez à jour l’OpenCode terminal dans le même terminal où il tourne (Ubuntu pour WSL, PowerShell pour le côté Windows) avec : npm install -g opencode-ai@latest — puis fermez et rouvrez ce terminal, lancez opencode --version, choisissez freellmapi/auto et faites le test + la vérification Logs.',
      stop: 'Arrêtez pour aujourd’hui : fermez OpenCode. Si vous voulez aussi éteindre FreeLLMAPI, quittez l’application FreeLLMAPI. Rien n’est supprimé ; vos réglages et votre clé restent pour demain.',
      continueTitle: 'Optionnel : continuer vers la configuration complète',
      continueBody: 'Continuez seulement si vous voulez les tâches Project Zero ou RedteamAgents. La configuration complète exige aussi l’OpenCode terminal (sous Windows : dans Ubuntu WSL), passez donc ci-dessus à la configuration complète et suivez les étapes supplémentaires. La configuration rapide est complète sans cela.',
    },
  },
  pt: {
    copyTitle: 'Copie estes valores exatos para o OpenCode Desktop',
    copyIntro: 'Primeiro cliques — para esta configuração rápida não é preciso terminal. No OpenCode Desktop abra Settings > Providers, depois Show more providers e Custom OpenAI-compatible provider. Use um botão de cópia para cada valor abaixo e cole-o na caixa correspondente. Não escreva o endereço à mão.',
    clickSteps: [
      'Deixe primeiro a aplicação FreeLLMAPI a funcionar.',
      'No OpenCode Desktop abra Settings > Providers.',
      'Clique em Show more providers e escolha Custom OpenAI-compatible provider.',
      'Cole os valores copiados abaixo e a sua própria chave unificada.',
      'Clique em Submit, depois feche o OpenCode Desktop por completo e abra-o outra vez.',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: 'Modelo a escolher após reiniciar' },
    fieldHints: {
      providerId: 'Cole na caixa Provider ID, exatamente como copiado.',
      displayName: 'O nome que verá na lista de fornecedores.',
      baseUrl: 'Cole exatamente. Não adicione nem retire nada no fim.',
      modelId: 'Cole na caixa Model. Esta palavra curta está correta.',
      modelPicker: 'Depois de reiniciar o Desktop, escolha isto no seletor de modelo.',
    },
    apiKeyLabel: 'API key (a sua própria chave)',
    apiKeyHint: 'Cole a sua chave unificada de FreeLLMAPI Dashboard > Keys. Começa por freellmapi-. Nunca a partilhe nem a publique num chat ou Discord.',
    restart: 'Depois de Submit, feche o OpenCode Desktop por completo e abra-o outra vez. O modelo novo pode só aparecer depois deste reinício.',
    test: 'Escolha freellmapi/auto no seletor de modelo e envie um teste pequeno: «Cumprimenta-me numa frase curta.»',
    logs: 'Prova: abra FreeLLMAPI Dashboard > Logs. O seu pedido de teste deve estar lá. Se não estiver, a aplicação FreeLLMAPI não está a funcionar ou o modelo não é freellmapi/auto.',
    tomorrow: 'Amanhã abra sempre primeiro a aplicação FreeLLMAPI, deixe-a a funcionar e só depois abra o OpenCode. Se o FreeLLMAPI estiver fechado, o OpenCode não consegue usar os modelos grátis.',
    terminalRequired: 'A configuração completa Project Zero e o RedteamAgents precisam do OpenCode no terminal. Desktop sozinho não basta para eles, mesmo que o Desktop funcione perfeitamente. Escolha Ambas para cliques fáceis mais o workflow completo; escolha terminal se só faz o workflow completo.',
    windowsPlaces: 'O Windows tem dois sítios diferentes. O PowerShell é o lado Windows: use-o para comandos da configuração rápida Desktop. O Ubuntu (WSL) é uma casa Linux separada dentro do Windows: use-o para trabalho de terminal completo e RedteamAgents. Definições e chaves guardadas de um lado não aparecem no outro, por isso não misture comandos entre PowerShell e Ubuntu.',
    sharedTruth: 'Desktop e terminal partilham definições e a chave guardada apenas no mesmo computador e na mesma conta de utilizador. Outra conta, outro computador ou Ubuntu (WSL) tem definições separadas.',
    finish: {
      title: 'Configuração rápida terminada — pode parar aqui',
      done: 'Pronto: o OpenCode está ligado ao FreeLLMAPI, o modelo é freellmapi/auto, o teste respondeu e o pedido aparece em FreeLLMAPI Dashboard > Logs. Pode parar aqui e simplesmente usá-lo.',
      tomorrow: 'Amanhã: abra primeiro a aplicação FreeLLMAPI e deixe-a a funcionar, depois abra o OpenCode Desktop e confirme que o modelo continua a mostrar freellmapi/auto.',
      updateDesktop: 'Atualizar: se o OpenCode Desktop oferecer uma atualização, aceite-a; ou transfira o instalador oficial mais recente de opencode.ai/desktop e instale-o sobre a aplicação antiga. As definições e a chave ficam. Depois de atualizar, reinicie o Desktop, confirme freellmapi/auto, envie um teste e veja Logs. Atualize a aplicação FreeLLMAPI na própria aplicação e depois abra-a antes do OpenCode Desktop.',
      updateTerminal: 'Atualize o OpenCode de terminal no mesmo terminal onde corre (Ubuntu para WSL, PowerShell para o lado Windows) com: npm install -g opencode-ai@latest — depois feche e reabra esse terminal, execute opencode --version, escolha freellmapi/auto e faça o teste + verificação de Logs.',
      stop: 'Pare por hoje: feche o OpenCode. Se também quiser desligar o FreeLLMAPI, feche a aplicação FreeLLMAPI. Nada é apagado; as definições e a chave ficam para amanhã.',
      continueTitle: 'Opcional: continuar para a configuração completa',
      continueBody: 'Continue apenas se quiser tarefas Project Zero ou RedteamAgents. A configuração completa também precisa do OpenCode de terminal (no Windows: dentro do Ubuntu WSL), por isso mude acima para a configuração completa e siga os passos extra. A configuração rápida está completa sem isso.',
    },
  },
  ja: {
    copyTitle: 'この正確な値を OpenCode Desktop にコピーしてください',
    copyIntro: 'まずクリックです。このクイック設定にターミナルは不要です。OpenCode Desktop で Settings > Providers、次に Show more providers、Custom OpenAI-compatible provider を開いてください。下の各値にコピーボタンを使い、対応する欄に貼ってください。アドレスを手入力しないでください。',
    clickSteps: [
      'まず FreeLLMAPI アプリを動かしたままにしてください。',
      'OpenCode Desktop で Settings > Providers を開いてください。',
      'Show more providers をクリックし、Custom OpenAI-compatible provider を選んでください。',
      '下のコピーした値と自分の統一キーを貼ってください。',
      'Submit をクリックし、OpenCode Desktop を完全に閉じて開き直してください。',
    ],
    fieldLabels: { providerId: 'Provider ID', displayName: 'Display name', baseUrl: 'Base URL', modelId: 'Model', modelPicker: '再起動後に選ぶモデル' },
    fieldHints: {
      providerId: 'コピーしたとおり正確に Provider ID 欄へ貼ってください。',
      displayName: 'プロバイダー一覧に表示される名前です。',
      baseUrl: '正確に貼ってください。末尾に何も足したり消したりしないでください。',
      modelId: 'Model 欄へ貼ってください。この短い単語1つで正解です。',
      modelPicker: 'Desktop の再起動後、モデル選択でこれを選んでください。',
    },
    apiKeyLabel: 'API key（自分のキー）',
    apiKeyHint: 'FreeLLMAPI Dashboard > Keys の自分の統一キーを貼ってください。freellmapi- で始まります。共有したり、チャットや Discord に投稿したりしないでください。',
    restart: 'Submit の後は OpenCode Desktop を完全に閉じて開き直してください。新しいモデルは再起動するまで表示されないことがあります。',
    test: 'モデル選択で freellmapi/auto を選び、小さなテストを送ってください：「短い一文で挨拶して」',
    logs: '証拠：FreeLLMAPI Dashboard > Logs を開いてください。テストのリクエストがそこにあるはずです。なければ、FreeLLMAPI アプリが動いていないか、モデルが freellmapi/auto ではありません。',
    tomorrow: '明日は常にまず FreeLLMAPI アプリを開いて動かしたままにし、次に OpenCode を開いてください。FreeLLMAPI が閉じていると、OpenCode は無料モデルを使えません。',
    terminalRequired: 'Project Zero の完全セットアップと RedteamAgents にはターミナルの OpenCode が必要です。Desktop が完璧に動いても、Desktop だけでは足りません。簡単なクリックと完全ワークフローの両方が欲しければ両方を、完全ワークフローだけならターミナルを選んでください。',
    windowsPlaces: 'Windows には異なる2つの場所があります。PowerShell は Windows 側で、クイックな Desktop 設定コマンド用です。Ubuntu（WSL）は Windows 内の別の Linux ホームで、完全／RedteamAgents のターミナル作業用です。一方に保存した設定やキーは他方に表示されないので、PowerShell と Ubuntu のコマンドを混ぜないでください。',
    sharedTruth: 'Desktop とターミナルが設定と保存キーを共有するのは、同じコンピューター・同じユーザーアカウントの場合だけです。別のアカウント、別のコンピューター、Ubuntu（WSL）では設定が別です。',
    finish: {
      title: 'クイック設定完了 — ここで止めて大丈夫です',
      done: '完了：OpenCode が FreeLLMAPI に接続され、モデルは freellmapi/auto、テストが応答し、リクエストが FreeLLMAPI Dashboard > Logs に表示されています。ここで止めて、そのまま使ってください。',
      tomorrow: '明日：まず FreeLLMAPI アプリを開いて動かしたままにし、次に OpenCode Desktop を開いてモデルがまだ freellmapi/auto か確認してください。',
      updateDesktop: '更新：OpenCode Desktop が更新を提案したら受け入れてください。または opencode.ai/desktop から最新の公式インストーラーをダウンロードし、古いアプリの上にインストールしてください。設定とキーは残ります。更新後は Desktop を再起動し、freellmapi/auto を確認し、テストを送って Logs を見てください。FreeLLMAPI アプリはアプリ自体で更新し、その後 OpenCode Desktop より先に開いてください。',
      updateTerminal: 'ターミナル OpenCode は、それが動く同じターミナル（WSL は Ubuntu、Windows 側は PowerShell）で次により更新してください：npm install -g opencode-ai@latest — その後そのターミナルを閉じて開き直し、opencode --version を実行し、freellmapi/auto を選んでテスト＋Logs 確認をしてください。',
      stop: '今日はここまで：OpenCode を閉じてください。FreeLLMAPI も切りたい場合は、FreeLLMAPI アプリを終了してください。何も削除されません。設定とキーは明日まで残ります。',
      continueTitle: '任意：完全セットアップへ進む',
      continueBody: 'Project Zero タスクや RedteamAgents が欲しい場合だけ進んでください。完全セットアップにはターミナル OpenCode も必要です（Windows では Ubuntu WSL 内）。上で完全セットアップに切り替え、追加ステップに従ってください。クイック設定は、それなしで完了しています。',
    },
  },
};

/** One exact copyable value per field, in form order. Render one copy button per field. */
export function ocCopyFields(locale: Locale, freeUrl: string): OCCopyField[] {
  const x = OCX[locale];
  const values: Record<OCCopyFieldId, string> = {
    providerId: OC_PROVIDER.providerId,
    displayName: OC_PROVIDER.displayName,
    baseUrl: ocBaseUrl(freeUrl),
    modelId: OC_PROVIDER.modelId,
    modelPicker: OC_PROVIDER.modelPicker,
  };
  return (Object.keys(values) as OCCopyFieldId[]).map((id) => ({
    id, label: x.fieldLabels[id], value: values[id], hint: x.fieldHints[id],
  }));
}

export type OCDesktopConnect = {
  title: string; intro: string; steps: string[];
  fields: OCCopyField[];
  apiKey: { label: string; hint: string; copyable: false };
  restart: string; test: string; logs: string; tomorrow: string;
};

/** Everything the click-first Settings > Providers card needs, ready to render. */
export function ocDesktopConnect(locale: Locale, freeUrl: string): OCDesktopConnect {
  const x = OCX[locale];
  return {
    title: x.copyTitle, intro: x.copyIntro, steps: x.clickSteps,
    fields: ocCopyFields(locale, freeUrl),
    apiKey: { label: x.apiKeyLabel, hint: x.apiKeyHint, copyable: false },
    restart: x.restart, test: x.test, logs: x.logs, tomorrow: x.tomorrow,
  };
}

export type OCQuickFinish = {
  title: string; done: string; tomorrow: string;
  update: string; stop: string;
  continueTitle: string; continueBody: string;
};

/**
 * Explicit quick-path finish card: done / tomorrow / update / stop / optional full setup.
 * Desktop-route wording is app-only: tomorrow/update/stop say to open,
 * update and quit the FreeLLMAPI app. Signature unchanged:
 * ocQuickFinish(locale, form = 'desktop').
 */
export function ocQuickFinish(locale: Locale, form: OCForm = 'desktop'): OCQuickFinish {
  const f = OCX[locale].finish;
  return {
    title: f.title, done: f.done, tomorrow: f.tomorrow,
    update: form === 'desktop' ? f.updateDesktop
      : form === 'terminal' ? f.updateTerminal
      : f.updateDesktop + ' ' + f.updateTerminal,
    stop: f.stop,
    continueTitle: f.continueTitle, continueBody: f.continueBody,
  };
}

/**
 * Windows "Both" desktop side (integrator API).
 *
 * On Windows the terminal form usually runs inside Ubuntu (WSL), whose home
 * folder is separate from the Windows user profile the Desktop app reads.
 * The setup command run in WSL therefore does NOT configure the Desktop
 * app. ocWindowsBothDesktop(locale, url) gives the separate Windows-side
 * step: run the same setup command once in PowerShell (Windows side), or
 * use the click form in the app instead, then reopen Desktop and test.
 * Render `code` as one copyable block, or the structured fields as a card.
 */
export type OCWindowsBothDesktop = {
  title: string; intro: string;
  command: string; commandHint: string;
  clickAlternative: string; reopen: string; test: string;
  logs: string; tomorrow: string; code: string;
};

type OCWinBothText = Omit<OCWindowsBothDesktop, 'command' | 'code'>;

const OC_WIN_BOTH: Record<Locale, OCWinBothText> = {
  en: {
    title: 'Windows: set up the Desktop side separately in PowerShell',
    intro: 'Ubuntu (WSL) and Windows keep separate settings. The command you ran in Ubuntu set up only the terminal side; it does not reach the Windows Desktop app. Do this one extra step on the Windows side.',
    commandHint: 'Open PowerShell from the Windows Start menu (not Ubuntu), replace YOUR_UNIFIED_KEY with your unified freellmapi-... key from FreeLLMAPI Dashboard > Keys, then paste this one command and press Enter. If PowerShell says npx is not recognized, do not install anything in a hurry: use the click form below instead.',
    clickAlternative: 'Click form instead of PowerShell: in OpenCode Desktop open Settings > Providers > Show more providers > Custom OpenAI-compatible provider, and fill in Provider ID freellmapi, Display name FreeLLMAPI, the Base URL and Model values from the copy card, plus your own unified key. Then Submit.',
    reopen: 'Close OpenCode Desktop fully and open it again.',
    test: 'Pick freellmapi/auto in the Desktop model picker and send a tiny test there too; the terminal form must show freellmapi/auto as well.',
    logs: 'Proof: FreeLLMAPI Dashboard > Logs shows the test requests from both forms.',
    tomorrow: 'Tomorrow: open the FreeLLMAPI app first and leave it running, then open OpenCode Desktop or the Ubuntu terminal.',
  },
  sk: {
    title: 'Windows: Desktop stranu nastav samostatne v PowerShelli',
    intro: 'Ubuntu (WSL) a Windows majú oddelené nastavenia. Príkaz spustený v Ubuntu nastavil len terminálovú stranu; do Windows Desktop aplikácie sa nedostane. Urob tento jeden krok navyše na windowsovej strane.',
    commandHint: 'Otvor PowerShell z ponuky Štart vo Windowse (nie Ubuntu), nahraď YOUR_UNIFIED_KEY svojím jednotným freellmapi-... kľúčom z FreeLLMAPI Dashboard > Keys, potom vlož tento jeden príkaz a stlač Enter. Ak PowerShell povie, že npx nepozná, nič narýchlo neinštaluj: použi namiesto toho klikací formulár nižšie.',
    clickAlternative: 'Klikací formulár namiesto PowerShellu: v OpenCode Desktop otvor Settings > Providers > Show more providers > Custom OpenAI-compatible provider a vyplň Provider ID freellmapi, Display name FreeLLMAPI, hodnoty Base URL a Model z kopírovacej karty a svoj jednotný kľúč. Potom Submit.',
    reopen: 'OpenCode Desktop úplne zavri a otvor znova.',
    test: 'Vo výbere modelu v Desktope vyber freellmapi/auto a malý test pošli aj tam; terminálová forma musí tiež ukazovať freellmapi/auto.',
    logs: 'Dôkaz: FreeLLMAPI Dashboard > Logs ukazuje testovacie požiadavky z oboch foriem.',
    tomorrow: 'Zajtra: najprv otvor aplikáciu FreeLLMAPI a nechaj ju bežať, potom otvor OpenCode Desktop alebo terminál v Ubuntu.',
  },
  es: {
    title: 'Windows: configura el lado Desktop por separado en PowerShell',
    intro: 'Ubuntu (WSL) y Windows guardan ajustes separados. El comando ejecutado en Ubuntu configuró solo el lado del terminal; no llega a la app Desktop de Windows. Haz este paso extra en el lado de Windows.',
    commandHint: 'Abre PowerShell desde Inicio de Windows (no Ubuntu), reemplaza YOUR_UNIFIED_KEY por tu clave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys, pega este único comando y pulsa Enter. Si PowerShell dice que no reconoce npx, no instales nada con prisa: usa el formulario de clics de abajo.',
    clickAlternative: 'Formulario de clics en vez de PowerShell: en OpenCode Desktop abre Settings > Providers > Show more providers > Custom OpenAI-compatible provider y rellena Provider ID freellmapi, Display name FreeLLMAPI, los valores Base URL y Model de la tarjeta de copia y tu clave unificada. Luego Submit.',
    reopen: 'Cierra OpenCode Desktop por completo y ábrelo de nuevo.',
    test: 'Elige freellmapi/auto en el selector de modelo de Desktop y envía una prueba pequeña también allí; la forma de terminal también debe mostrar freellmapi/auto.',
    logs: 'Prueba: FreeLLMAPI Dashboard > Logs muestra las solicitudes de prueba de ambas formas.',
    tomorrow: 'Mañana: abre primero la app FreeLLMAPI y déjala funcionando, luego abre OpenCode Desktop o el terminal de Ubuntu.',
  },
  de: {
    title: 'Windows: Desktop-Seite getrennt in PowerShell einrichten',
    intro: 'Ubuntu (WSL) und Windows haben getrennte Einstellungen. Der Befehl in Ubuntu hat nur die Terminalseite eingerichtet; er erreicht die Windows-Desktop-App nicht. Mache diesen einen zusätzlichen Schritt auf der Windows-Seite.',
    commandHint: 'Öffne PowerShell über das Windows-Startmenü (nicht Ubuntu), ersetze YOUR_UNIFIED_KEY durch deinen einheitlichen freellmapi-... Schlüssel aus FreeLLMAPI Dashboard > Keys, füge diesen einen Befehl ein und drücke Enter. Sagt PowerShell, dass npx nicht erkannt wird, installiere nichts in Eile: Nutze stattdessen das Klickformular unten.',
    clickAlternative: 'Klickformular statt PowerShell: Öffne in OpenCode Desktop Settings > Providers > Show more providers > Custom OpenAI-compatible provider und trage Provider ID freellmapi, Display name FreeLLMAPI, die Werte Base URL und Model von der Kopierkarte sowie deinen einheitlichen Schlüssel ein. Dann Submit.',
    reopen: 'Schließe OpenCode Desktop vollständig und öffne es erneut.',
    test: 'Wähle in der Modellauswahl von Desktop freellmapi/auto und sende auch dort einen kleinen Test; die Terminalform muss ebenfalls freellmapi/auto zeigen.',
    logs: 'Beweis: FreeLLMAPI Dashboard > Logs zeigt die Testanfragen aus beiden Formen.',
    tomorrow: 'Morgen: zuerst die FreeLLMAPI-App öffnen und laufen lassen, dann OpenCode Desktop oder das Ubuntu-Terminal öffnen.',
  },
  fr: {
    title: 'Windows : configurez le côté Desktop séparément dans PowerShell',
    intro: 'Ubuntu (WSL) et Windows gardent des réglages séparés. La commande exécutée dans Ubuntu n’a configuré que le côté terminal ; elle n’atteint pas l’application Desktop Windows. Faites cette étape supplémentaire côté Windows.',
    commandHint: 'Ouvrez PowerShell depuis le menu Démarrer de Windows (pas Ubuntu), remplacez YOUR_UNIFIED_KEY par votre clé unifiée freellmapi-... de FreeLLMAPI Dashboard > Keys, collez cette unique commande et appuyez sur Entrée. Si PowerShell dit que npx n’est pas reconnu, n’installez rien dans la précipitation : utilisez le formulaire par clic ci-dessous.',
    clickAlternative: 'Formulaire par clic au lieu de PowerShell : dans OpenCode Desktop, ouvrez Settings > Providers > Show more providers > Custom OpenAI-compatible provider et remplissez Provider ID freellmapi, Display name FreeLLMAPI, les valeurs Base URL et Model de la carte de copie et votre clé unifiée. Puis Submit.',
    reopen: 'Fermez complètement OpenCode Desktop et rouvrez-le.',
    test: 'Choisissez freellmapi/auto dans le sélecteur de modèle de Desktop et envoyez-y aussi un petit test ; la forme terminal doit aussi afficher freellmapi/auto.',
    logs: 'Preuve : FreeLLMAPI Dashboard > Logs montre les requêtes de test des deux formes.',
    tomorrow: 'Demain : ouvrez d’abord l’application FreeLLMAPI et laissez-la tourner, puis ouvrez OpenCode Desktop ou le terminal Ubuntu.',
  },
  pt: {
    title: 'Windows: configure o lado Desktop separadamente no PowerShell',
    intro: 'O Ubuntu (WSL) e o Windows guardam definições separadas. O comando executado no Ubuntu configurou apenas o lado do terminal; não chega à aplicação Desktop do Windows. Faça este passo extra no lado Windows.',
    commandHint: 'Abra o PowerShell a partir do menu Iniciar do Windows (não o Ubuntu), substitua YOUR_UNIFIED_KEY pela sua chave unificada freellmapi-... de FreeLLMAPI Dashboard > Keys, cole este único comando e prima Enter. Se o PowerShell disser que não reconhece npx, não instale nada à pressa: use o formulário de cliques abaixo.',
    clickAlternative: 'Formulário de cliques em vez do PowerShell: no OpenCode Desktop abra Settings > Providers > Show more providers > Custom OpenAI-compatible provider e preencha Provider ID freellmapi, Display name FreeLLMAPI, os valores Base URL e Model do cartão de cópia e a sua chave unificada. Depois Submit.',
    reopen: 'Feche o OpenCode Desktop por completo e abra-o outra vez.',
    test: 'Escolha freellmapi/auto no seletor de modelo do Desktop e envie um teste pequeno também lá; a forma de terminal também deve mostrar freellmapi/auto.',
    logs: 'Prova: FreeLLMAPI Dashboard > Logs mostra os pedidos de teste de ambas as formas.',
    tomorrow: 'Amanhã: abra primeiro a aplicação FreeLLMAPI e deixe-a a funcionar, depois abra o OpenCode Desktop ou o terminal do Ubuntu.',
  },
  ja: {
    title: 'Windows：Desktop 側を PowerShell で別に設定',
    intro: 'Ubuntu（WSL）と Windows は設定が別々です。Ubuntu で実行したコマンドが設定したのはターミナル側だけで、Windows デスクトップアプリには届きません。Windows 側でこの追加ステップを1つ行ってください。',
    commandHint: 'Windows のスタートメニューから PowerShell を開き（Ubuntu ではありません）、YOUR_UNIFIED_KEY を FreeLLMAPI Dashboard > Keys の統一 freellmapi-... キーに置き換え、このコマンド1つを貼って Enter を押してください。PowerShell が npx を認識しないと言ったら、慌てて何もインストールせず、下のクリックフォームを使ってください。',
    clickAlternative: 'PowerShell の代わりのクリックフォーム：OpenCode Desktop で Settings > Providers > Show more providers > Custom OpenAI-compatible provider を開き、Provider ID に freellmapi、Display name に FreeLLMAPI、コピーカードの Base URL と Model の値、自分の統一キーを入力してください。その後 Submit。',
    reopen: 'OpenCode Desktop を完全に閉じて開き直してください。',
    test: 'Desktop のモデル選択で freellmapi/auto を選び、そこでも小さなテストを送ってください。ターミナル形式でも freellmapi/auto と表示されるはずです。',
    logs: '証拠：FreeLLMAPI Dashboard > Logs に両形式のテストリクエストが表示されます。',
    tomorrow: '明日はまず FreeLLMAPI アプリを開いて動かしたままにし、次に OpenCode Desktop か Ubuntu ターミナルを開いてください。',
  },
};

/** Separate Windows-side (PowerShell) Desktop setup for the Both form. */
export function ocWindowsBothDesktop(locale: Locale, url: string): OCWindowsBothDesktop {
  const t = OC_WIN_BOTH[locale];
  const base = url.trim().replace(/\/+$/, '');
  const command = 'npx freellmapi setup-opencode --url ' + base + ' --api-key YOUR_UNIFIED_KEY';
  const code = [
    '# ' + t.title,
    '# ' + t.intro,
    '# ' + t.commandHint,
    command,
    '# ' + t.clickAlternative,
    '# ' + t.reopen + ' ' + t.test,
    '# ' + t.logs + ' ' + t.tomorrow,
  ].join('\n');
  return { ...t, command, code };
}
