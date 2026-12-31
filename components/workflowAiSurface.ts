import type { Locale } from '@/lib/content';

export type AiSurface = 'desktop' | 'terminal' | 'both';
type AiKey = 'opencode' | 'claude' | 'codex';

// Desktop app vs terminal for the chosen AI. Honest limits (checked 2026-12-31):
// - OpenCode Desktop (beta) shares the same global config as the terminal, so
//   the setup-opencode command below applies to both; restart the app after.
// - Claude Desktop ignores ANTHROPIC_BASE_URL / ~/.claude/settings.json from
//   the terminal setup. FreeLLMAPI only works in it via Help > Troubleshooting
//   > Enable Developer Mode, then Developer > Configure Third-Party Inference
//   (Gateway). A signed-in account can ignore the gateway; cloud sessions and
//   Remote Control are off in that mode. If the form is missing or the model
//   is rejected, the terminal Claude Code route is the reliable fallback.
// - OpenCode Desktop exact files are linked by buttons below / listed at
//   opencode.ai/desktop (not a generic download page). Claude Linux is beta
//   for Ubuntu/Debian only. No Linux Codex/ChatGPT desktop preview is claimed;
//   Linux users use terminal Codex.
// - Codex desktop is the Codex view inside the ChatGPT desktop app. It reads
//   the same ~/.codex/config.toml as the CLI, so setup-codex applies to both,
//   but regular ChatGPT chats do NOT go through FreeLLMAPI, the app may still
//   ask for a ChatGPT sign-in to open, and desktop apps do not inherit
//   terminal exports (key may need ~/.codex/.env).
export const SURFACE: Record<Locale, {
  q: string; desktop: string; terminal: string; desktopDesc: string; terminalDesc: string; help: string;
  install: Record<AiKey, string>; connectFree: Record<AiKey, string>; own: Record<AiKey, string>;
}> = {
  en: {
    q: 'How do you want to use your AI?', desktop: 'Desktop app', terminal: 'Terminal',
    desktopDesc: 'Normal program with a window and mouse. Easiest to look at.',
    terminalDesc: 'Text window, copy-paste commands.',
    help: 'Both can use FreeLLMAPI, but the setup is different per AI. Pick one; you can install the other later too.',
    install: {
      opencode: 'OpenCode Desktop app: use the exact-file download button below for your system (Windows .exe, Mac .dmg for your chip, Linux .deb/.rpm/.AppImage; the same files are listed at opencode.ai/desktop), install it and open it. It is still beta. It shares the same settings as the terminal version, so the connection below is done once and works in both. The terminal commands below are still needed once for that connection.',
      claude: 'Claude Desktop app: download Claude from claude.com/download (Windows and Mac; Linux is beta for Ubuntu/Debian only, not a full Linux release for other distributions), install it and open it. Important: the desktop app does NOT use the terminal setup. FreeLLMAPI is connected inside the app itself in the connect step below. The terminal commands below install Claude Code as a backup.',
      codex: 'ChatGPT desktop app (Codex): Codex lives inside the ChatGPT desktop app. Download it from chatgpt.com/download (Windows via Microsoft Store, Mac download; no Linux desktop version is claimed here, on Linux use terminal Codex below), install it, open it and pick Codex inside the app. It shares the same settings file as the terminal version, so the connection below applies to both.',
    },
    connectFree: {
      opencode: 'OpenCode Desktop app: after the setup command below, fully close and reopen OpenCode Desktop, open your project folder and pick model freellmapi/auto. FreeLLMAPI Desktop must be running first. If the model is missing, the app was open during setup: restart it.',
      claude: 'Claude Desktop app: the setup command below only connects terminal Claude Code, NOT the desktop app. For the app: keep FreeLLMAPI Desktop running, then in Claude open Help > Troubleshooting > Enable Developer Mode (app restarts), then Developer > Configure Third-Party Inference. Choose Gateway, base URL {url} (no /v1 at the end), API key = your unified freellmapi-... key, authentication Bearer, Apply, and fully restart the app. Honest limits: if you are signed in to a Claude account the app may ignore the gateway (sign out and use this mode instead), Anthropic cloud sessions and Remote Control are off, and if your version has no such form or rejects the model name, the desktop app cannot use FreeLLMAPI and the terminal Claude Code below is the way.',
      codex: 'ChatGPT desktop app (Codex): after the setup command below, fully close and reopen the ChatGPT desktop app and pick Codex inside it; it reads the same settings as the terminal, so FreeLLMAPI models appear there. Honest limits: only the Codex view uses FreeLLMAPI, normal ChatGPT chats do not; the app may still ask you to sign in to ChatGPT just to open it; and if you get 401, the desktop app did not see the key from your terminal, so put the unified key into the .codex/.env file in your home folder and restart the app.',
    },
    own: {
      opencode: 'OpenCode Desktop app with your own account: open OpenCode Desktop, use /connect inside it and pick your provider, then pick your model. Terminal version uses the same settings.',
      claude: 'Claude Desktop app with your own account: just sign in inside the Claude app. The terminal sign-in below is only for Claude Code in the terminal.',
      codex: 'ChatGPT desktop app (Codex) with your own account: sign in inside the ChatGPT desktop app and pick Codex. The terminal login below is only for the terminal version.',
    },
  },
  sk: {
    q: 'Ako chceš používať svoju AI?', desktop: 'Desktop aplikácia', terminal: 'Terminál',
    desktopDesc: 'Normálny program s oknom a myšou. Najľahšie na pozeranie.',
    terminalDesc: 'Textové okno, kopírovanie príkazov.',
    help: 'Obe vedia používať FreeLLMAPI, ale nastavenie je pri každej AI iné. Vyber si jednu; druhú môžeš nainštalovať aj neskôr.',
    install: {
      opencode: 'OpenCode Desktop aplikácia: použi tlačidlo nižšie na stiahnutie presného súboru pre tvoj systém (Windows .exe, Mac .dmg pre tvoj čip, Linux .deb/.rpm/.AppImage; rovnaké súbory sú uvedené na opencode.ai/desktop), nainštaluj a otvor. Stále je to beta. Zdieľa rovnaké nastavenia ako terminálová verzia, takže pripojenie nižšie sa robí raz a funguje v oboch. Terminálové príkazy nižšie sú na to pripojenie stále raz potrebné.',
      claude: 'Claude Desktop aplikácia: stiahni Claude z claude.com/download (Windows a Mac; Linux je beta len pre Ubuntu/Debian, nie plné Linux vydanie pre iné distribúcie), nainštaluj a otvor. Dôležité: desktop aplikácia NEPOUŽÍVA terminálové nastavenie. FreeLLMAPI sa pripája priamo v aplikácii v kroku pripojenia nižšie. Terminálové príkazy nižšie nainštalujú Claude Code ako zálohu.',
      codex: 'ChatGPT desktop aplikácia (Codex): Codex žije vnútri ChatGPT desktop aplikácie. Stiahni ju z chatgpt.com/download (Windows cez Microsoft Store, Mac na stiahnutie; tu netvrdíme Linux desktop verziu, na Linuxe použi terminálový Codex nižšie), nainštaluj, otvor a v aplikácii vyber Codex. Zdieľa rovnaký súbor nastavení ako terminálová verzia, takže pripojenie nižšie platí pre obe.',
    },
    connectFree: {
      opencode: 'OpenCode Desktop aplikácia: po nastavovacom príkaze nižšie úplne zavri a znova otvor OpenCode Desktop, otvor priečinok projektu a vyber model freellmapi/auto. FreeLLMAPI Desktop musí bežať ako prvé. Ak model chýba, aplikácia bola počas nastavenia otvorená: reštartuj ju.',
      claude: 'Claude Desktop aplikácia: nastavovací príkaz nižšie pripojí len terminálový Claude Code, NIE desktop aplikáciu. Pre aplikáciu: nechaj FreeLLMAPI Desktop bežať, potom v Claude otvor Help > Troubleshooting > Enable Developer Mode (aplikácia sa reštartuje), potom Developer > Configure Third-Party Inference. Vyber Gateway, base URL {url} (bez /v1 na konci), API key = tvoj jednotný freellmapi-... kľúč, authentication Bearer, Apply a aplikáciu úplne reštartuj. Úprimné limity: ak si prihlásený do Claude účtu, aplikácia môže gateway ignorovať (odhlás sa a použi tento režim), Anthropic cloud relácie a Remote Control sú vypnuté, a ak tvoja verzia taký formulár nemá alebo odmietne názov modelu, desktop aplikácia FreeLLMAPI použiť nevie a cesta je terminálový Claude Code nižšie.',
      codex: 'ChatGPT desktop aplikácia (Codex): po nastavovacom príkaze nižšie úplne zavri a znova otvor ChatGPT desktop aplikáciu a vyber v nej Codex; číta rovnaké nastavenia ako terminál, takže sa tam objavia FreeLLMAPI modely. Úprimné limity: FreeLLMAPI používa len Codex pohľad, normálne ChatGPT chaty nie; aplikácia môže aj tak pýtať prihlásenie do ChatGPT len na otvorenie; a ak dostaneš 401, desktop aplikácia nevidela kľúč z terminálu, tak vlož jednotný kľúč do súboru .codex/.env v domovskom priečinku a aplikáciu reštartuj.',
    },
    own: {
      opencode: 'OpenCode Desktop aplikácia s vlastným účtom: otvor OpenCode Desktop, použi v ňom /connect a vyber poskytovateľa, potom vyber model. Terminálová verzia používa rovnaké nastavenia.',
      claude: 'Claude Desktop aplikácia s vlastným účtom: jednoducho sa prihlás vnútri Claude aplikácie. Terminálové prihlásenie nižšie je len pre Claude Code v termináli.',
      codex: 'ChatGPT desktop aplikácia (Codex) s vlastným účtom: prihlás sa vnútri ChatGPT desktop aplikácie a vyber Codex. Terminálové prihlásenie nižšie je len pre terminálovú verziu.',
    },
  },
  es: {
    q: '¿Cómo quieres usar tu IA?', desktop: 'App de escritorio', terminal: 'Terminal',
    desktopDesc: 'Programa normal con ventana y ratón. Lo más fácil de ver.',
    terminalDesc: 'Ventana de texto, copiar comandos.',
    help: 'Ambas pueden usar FreeLLMAPI, pero la configuración es distinta en cada IA. Elige una; la otra puedes instalarla después.',
    install: {
      opencode: 'App OpenCode Desktop: usa el botón siguiente de descarga del archivo exacto para tu sistema (Windows .exe, Mac .dmg para tu chip, Linux .deb/.rpm/.AppImage; los mismos archivos están en opencode.ai/desktop), instálala y ábrela. Sigue en beta. Comparte los mismos ajustes que la versión de terminal, así que la conexión siguiente se hace una vez y funciona en ambas. Los comandos de terminal siguientes hacen falta una vez para esa conexión.',
      claude: 'App Claude Desktop: descarga Claude de claude.com/download (Windows y Mac; Linux es beta solo para Ubuntu/Debian, no una versión Linux completa para otras distribuciones), instálala y ábrela. Importante: la app de escritorio NO usa la configuración del terminal. FreeLLMAPI se conecta dentro de la propia app en el paso de conexión siguiente. Los comandos de terminal instalan Claude Code como respaldo.',
      codex: 'App de escritorio ChatGPT (Codex): Codex vive dentro de la app de escritorio de ChatGPT. Descárgala de chatgpt.com/download (Windows por Microsoft Store, Mac descarga; aquí no se afirma una versión de escritorio Linux, en Linux usa Codex de terminal siguiente), instálala, ábrela y elige Codex dentro. Comparte el mismo archivo de ajustes que el terminal, así que la conexión siguiente vale para ambas.',
    },
    connectFree: {
      opencode: 'App OpenCode Desktop: tras el comando de configuración siguiente, cierra del todo y reabre OpenCode Desktop, abre tu carpeta de proyecto y elige el modelo freellmapi/auto. FreeLLMAPI Desktop debe estar funcionando primero. Si falta el modelo, la app estaba abierta durante la configuración: reiníciala.',
      claude: 'App Claude Desktop: el comando siguiente solo conecta Claude Code de terminal, NO la app de escritorio. Para la app: deja FreeLLMAPI Desktop funcionando y en Claude abre Help > Troubleshooting > Enable Developer Mode (la app se reinicia), luego Developer > Configure Third-Party Inference. Elige Gateway, base URL {url} (sin /v1 al final), API key = tu clave unificada freellmapi-..., authentication Bearer, Apply y reinicia la app del todo. Límites honestos: si tienes sesión iniciada en una cuenta Claude, la app puede ignorar el gateway (cierra sesión y usa este modo), las sesiones cloud de Anthropic y Remote Control están apagadas, y si tu versión no tiene ese formulario o rechaza el nombre del modelo, la app de escritorio no puede usar FreeLLMAPI y el camino es Claude Code de terminal.',
      codex: 'App de escritorio ChatGPT (Codex): tras el comando siguiente, cierra del todo y reabre la app de ChatGPT y elige Codex dentro; lee los mismos ajustes que el terminal, así que aparecen los modelos FreeLLMAPI. Límites honestos: solo la vista Codex usa FreeLLMAPI, los chats normales de ChatGPT no; la app puede pedirte iniciar sesión en ChatGPT solo para abrirse; y si recibes 401, la app no vio la clave de tu terminal, así que pon la clave unificada en el archivo .codex/.env de tu carpeta personal y reinicia la app.',
    },
    own: {
      opencode: 'App OpenCode Desktop con tu cuenta: abre OpenCode Desktop, usa /connect dentro y elige tu proveedor, luego elige tu modelo. La versión de terminal usa los mismos ajustes.',
      claude: 'App Claude Desktop con tu cuenta: inicia sesión dentro de la app Claude. El acceso de terminal siguiente es solo para Claude Code en terminal.',
      codex: 'App de escritorio ChatGPT (Codex) con tu cuenta: inicia sesión dentro de la app de ChatGPT y elige Codex. El acceso de terminal siguiente es solo para la versión de terminal.',
    },
  },
  de: {
    q: 'Wie willst du deine KI nutzen?', desktop: 'Desktop-App', terminal: 'Terminal',
    desktopDesc: 'Normales Programm mit Fenster und Maus. Am leichtesten anzusehen.',
    terminalDesc: 'Textfenster, Befehle kopieren.',
    help: 'Beide können FreeLLMAPI nutzen, aber die Einrichtung ist je KI anders. Wähle eine; die andere kannst du später installieren.',
    install: {
      opencode: 'OpenCode-Desktop-App: Nutze die Schaltfläche unten für die genaue Datei für dein System (Windows .exe, Mac .dmg für deinen Chip, Linux .deb/.rpm/.AppImage; dieselben Dateien stehen auf opencode.ai/desktop), installiere und öffne sie. Sie ist noch Beta. Sie teilt dieselben Einstellungen wie die Terminal-Version, die Verbindung unten wird also einmal gemacht und gilt für beide. Die Terminal-Befehle unten sind für diese Verbindung einmal nötig.',
      claude: 'Claude-Desktop-App: Lade Claude von claude.com/download (Windows und Mac; Linux ist Beta nur für Ubuntu/Debian, keine vollständige Linux-Version für andere Distributionen), installiere und öffne sie. Wichtig: Die Desktop-App nutzt die Terminal-Einrichtung NICHT. FreeLLMAPI wird in der App selbst im Verbindungsschritt unten verbunden. Die Terminal-Befehle unten installieren Claude Code als Ersatz.',
      codex: 'ChatGPT-Desktop-App (Codex): Codex lebt in der ChatGPT-Desktop-App. Lade sie von chatgpt.com/download (Windows über Microsoft Store, Mac Download; hier wird keine Linux-Desktop-Version behauptet, unter Linux Codex im Terminal unten nutzen), installiere und öffne sie und wähle darin Codex. Sie teilt dieselbe Einstellungsdatei wie das Terminal, die Verbindung unten gilt also für beide.',
    },
    connectFree: {
      opencode: 'OpenCode-Desktop-App: Nach dem Setup-Befehl unten OpenCode Desktop ganz schließen und neu öffnen, Projektordner öffnen und Modell freellmapi/auto wählen. FreeLLMAPI Desktop muss zuerst laufen. Fehlt das Modell, war die App beim Setup offen: starte sie neu.',
      claude: 'Claude-Desktop-App: Der Setup-Befehl unten verbindet nur Claude Code im Terminal, NICHT die Desktop-App. Für die App: FreeLLMAPI Desktop laufen lassen, dann in Claude Help > Troubleshooting > Enable Developer Mode öffnen (App startet neu), dann Developer > Configure Third-Party Inference. Gateway wählen, Base URL {url} (ohne /v1 am Ende), API Key = dein einheitlicher freellmapi-...-Schlüssel, Authentication Bearer, Apply und App ganz neu starten. Ehrliche Grenzen: Bist du in einem Claude-Konto angemeldet, kann die App das Gateway ignorieren (abmelden und diesen Modus nutzen), Anthropic-Cloud-Sitzungen und Remote Control sind aus, und hat deine Version kein solches Formular oder lehnt sie den Modellnamen ab, kann die Desktop-App FreeLLMAPI nicht nutzen und Claude Code im Terminal unten ist der Weg.',
      codex: 'ChatGPT-Desktop-App (Codex): Nach dem Setup-Befehl unten die ChatGPT-Desktop-App ganz schließen, neu öffnen und darin Codex wählen; sie liest dieselben Einstellungen wie das Terminal, FreeLLMAPI-Modelle erscheinen dort. Ehrliche Grenzen: Nur die Codex-Ansicht nutzt FreeLLMAPI, normale ChatGPT-Chats nicht; die App kann trotzdem eine ChatGPT-Anmeldung nur zum Öffnen verlangen; und bei 401 hat die Desktop-App den Schlüssel aus deinem Terminal nicht gesehen, also einheitlichen Schlüssel in die Datei .codex/.env in deinem Home-Ordner legen und App neu starten.',
    },
    own: {
      opencode: 'OpenCode-Desktop-App mit eigenem Konto: OpenCode Desktop öffnen, darin /connect nutzen und Anbieter wählen, dann Modell wählen. Die Terminal-Version nutzt dieselben Einstellungen.',
      claude: 'Claude-Desktop-App mit eigenem Konto: einfach in der Claude-App anmelden. Die Terminal-Anmeldung unten ist nur für Claude Code im Terminal.',
      codex: 'ChatGPT-Desktop-App (Codex) mit eigenem Konto: in der ChatGPT-Desktop-App anmelden und Codex wählen. Die Terminal-Anmeldung unten ist nur für die Terminal-Version.',
    },
  },
  fr: {
    q: 'Comment voulez-vous utiliser votre IA ?', desktop: 'Application bureau', terminal: 'Terminal',
    desktopDesc: 'Programme normal avec fenêtre et souris. Le plus simple à regarder.',
    terminalDesc: 'Fenêtre texte, copier-coller de commandes.',
    help: 'Les deux peuvent utiliser FreeLLMAPI, mais la configuration diffère selon l’IA. Choisissez-en une ; l’autre peut s’installer plus tard.',
    install: {
      opencode: 'Application OpenCode Desktop : utilisez le bouton ci-dessous pour le fichier exact de votre système (Windows .exe, Mac .dmg pour votre puce, Linux .deb/.rpm/.AppImage ; les mêmes fichiers sont listés sur opencode.ai/desktop), installez-la et ouvrez-la. Elle est encore en bêta. Elle partage les mêmes réglages que la version terminal, la connexion ci-dessous se fait donc une fois pour les deux. Les commandes terminal ci-dessous restent nécessaires une fois pour cette connexion.',
      claude: 'Application Claude Desktop : téléchargez Claude depuis claude.com/download (Windows et Mac ; Linux est en bêta pour Ubuntu/Debian seulement, pas une version Linux complète pour les autres distributions), installez-la et ouvrez-la. Important : l’application bureau n’utilise PAS la configuration du terminal. FreeLLMAPI se connecte dans l’application elle-même à l’étape de connexion ci-dessous. Les commandes terminal ci-dessous installent Claude Code en secours.',
      codex: 'Application bureau ChatGPT (Codex) : Codex vit dans l’application bureau ChatGPT. Téléchargez-la depuis chatgpt.com/download (Windows via Microsoft Store, Mac en téléchargement ; aucune version bureau Linux n’est affirmée ici, sous Linux utilisez Codex en terminal ci-dessous), installez-la, ouvrez-la et choisissez Codex dedans. Elle partage le même fichier de réglages que le terminal, la connexion ci-dessous vaut donc pour les deux.',
    },
    connectFree: {
      opencode: 'Application OpenCode Desktop : après la commande de configuration ci-dessous, fermez complètement et rouvrez OpenCode Desktop, ouvrez votre dossier de projet et choisissez le modèle freellmapi/auto. FreeLLMAPI Desktop doit tourner d’abord. Si le modèle manque, l’application était ouverte pendant la configuration : redémarrez-la.',
      claude: 'Application Claude Desktop : la commande ci-dessous ne connecte que Claude Code en terminal, PAS l’application bureau. Pour l’application : laissez FreeLLMAPI Desktop tourner, puis dans Claude ouvrez Help > Troubleshooting > Enable Developer Mode (l’application redémarre), puis Developer > Configure Third-Party Inference. Choisissez Gateway, base URL {url} (sans /v1 à la fin), API key = votre clé unifiée freellmapi-..., authentication Bearer, Apply, puis redémarrez complètement l’application. Limites honnêtes : connecté à un compte Claude, l’application peut ignorer la gateway (déconnectez-vous et utilisez ce mode), les sessions cloud Anthropic et Remote Control sont désactivés, et si votre version n’a pas ce formulaire ou rejette le nom de modèle, l’application bureau ne peut pas utiliser FreeLLMAPI et Claude Code en terminal ci-dessous est la voie.',
      codex: 'Application bureau ChatGPT (Codex) : après la commande ci-dessous, fermez complètement et rouvrez l’application bureau ChatGPT et choisissez Codex dedans ; elle lit les mêmes réglages que le terminal, les modèles FreeLLMAPI y apparaissent. Limites honnêtes : seule la vue Codex utilise FreeLLMAPI, pas les chats ChatGPT normaux ; l’application peut quand même demander une connexion ChatGPT juste pour s’ouvrir ; et en cas de 401, l’application bureau n’a pas vu la clé de votre terminal, mettez donc la clé unifiée dans le fichier .codex/.env de votre dossier personnel et redémarrez l’application.',
    },
    own: {
      opencode: 'Application OpenCode Desktop avec votre compte : ouvrez OpenCode Desktop, utilisez /connect dedans et choisissez votre fournisseur, puis votre modèle. La version terminal utilise les mêmes réglages.',
      claude: 'Application Claude Desktop avec votre compte : connectez-vous simplement dans l’application Claude. La connexion terminal ci-dessous ne concerne que Claude Code en terminal.',
      codex: 'Application bureau ChatGPT (Codex) avec votre compte : connectez-vous dans l’application bureau ChatGPT et choisissez Codex. La connexion terminal ci-dessous ne concerne que la version terminal.',
    },
  },
  pt: {
    q: 'Como quer usar a sua IA?', desktop: 'App desktop', terminal: 'Terminal',
    desktopDesc: 'Programa normal com janela e rato. O mais fácil de ver.',
    terminalDesc: 'Janela de texto, copiar comandos.',
    help: 'Ambas podem usar o FreeLLMAPI, mas a configuração é diferente em cada IA. Escolha uma; a outra pode instalar depois.',
    install: {
      opencode: 'App OpenCode Desktop: use o botão abaixo para o ficheiro exato do seu sistema (Windows .exe, Mac .dmg para o seu chip, Linux .deb/.rpm/.AppImage; os mesmos ficheiros estão listados em opencode.ai/desktop), instale e abra. Ainda está em beta. Partilha os mesmos ajustes da versão terminal, por isso a ligação abaixo faz-se uma vez e funciona nas duas. Os comandos de terminal abaixo são precisos uma vez para essa ligação.',
      claude: 'App Claude Desktop: transfira o Claude de claude.com/download (Windows e Mac; Linux é beta só para Ubuntu/Debian, não uma versão Linux completa para outras distribuições), instale e abra. Importante: a app desktop NÃO usa a configuração do terminal. O FreeLLMAPI liga-se dentro da própria app no passo de ligação abaixo. Os comandos de terminal abaixo instalam o Claude Code como reserva.',
      codex: 'App desktop ChatGPT (Codex): o Codex vive dentro da app desktop do ChatGPT. Transfira-a de chatgpt.com/download (Windows pela Microsoft Store, Mac transferência; aqui não se afirma uma versão desktop Linux, no Linux use o Codex de terminal abaixo), instale, abra e escolha Codex dentro dela. Partilha o mesmo ficheiro de ajustes do terminal, por isso a ligação abaixo vale para as duas.',
    },
    connectFree: {
      opencode: 'App OpenCode Desktop: depois do comando de configuração abaixo, feche totalmente e reabra o OpenCode Desktop, abra a pasta do projeto e escolha o modelo freellmapi/auto. O FreeLLMAPI Desktop tem de estar a funcionar primeiro. Se o modelo faltar, a app estava aberta durante a configuração: reinicie-a.',
      claude: 'App Claude Desktop: o comando abaixo só liga o Claude Code de terminal, NÃO a app desktop. Para a app: deixe o FreeLLMAPI Desktop a funcionar e no Claude abra Help > Troubleshooting > Enable Developer Mode (a app reinicia), depois Developer > Configure Third-Party Inference. Escolha Gateway, base URL {url} (sem /v1 no fim), API key = a sua chave unificada freellmapi-..., authentication Bearer, Apply e reinicie totalmente a app. Limites honestos: com sessão iniciada numa conta Claude, a app pode ignorar o gateway (termine sessão e use este modo), as sessões cloud da Anthropic e o Remote Control estão desligados, e se a sua versão não tiver esse formulário ou rejeitar o nome do modelo, a app desktop não consegue usar o FreeLLMAPI e o caminho é o Claude Code de terminal abaixo.',
      codex: 'App desktop ChatGPT (Codex): depois do comando abaixo, feche totalmente e reabra a app desktop do ChatGPT e escolha Codex dentro dela; lê os mesmos ajustes do terminal, por isso os modelos FreeLLMAPI aparecem lá. Limites honestos: só a vista Codex usa o FreeLLMAPI, os chats normais do ChatGPT não; a app pode mesmo assim pedir início de sessão no ChatGPT só para abrir; e se receber 401, a app desktop não viu a chave do seu terminal, por isso ponha a chave unificada no ficheiro .codex/.env da sua pasta pessoal e reinicie a app.',
    },
    own: {
      opencode: 'App OpenCode Desktop com a sua conta: abra o OpenCode Desktop, use /connect dentro dele e escolha o fornecedor, depois escolha o modelo. A versão terminal usa os mesmos ajustes.',
      claude: 'App Claude Desktop com a sua conta: inicie sessão dentro da app Claude. O início de sessão de terminal abaixo é só para o Claude Code no terminal.',
      codex: 'App desktop ChatGPT (Codex) com a sua conta: inicie sessão dentro da app desktop do ChatGPT e escolha Codex. O início de sessão de terminal abaixo é só para a versão terminal.',
    },
  },
  ja: {
    q: 'AI をどう使いますか？', desktop: 'デスクトップアプリ', terminal: 'ターミナル',
    desktopDesc: 'ウィンドウとマウスの通常プログラム。最も見やすいです。',
    terminalDesc: 'テキストウィンドウ、コマンドをコピー。',
    help: 'どちらも FreeLLMAPI を使えますが、設定は AI ごとに違います。1つ選んでください。もう一方は後でインストールできます。',
    install: {
      opencode: 'OpenCode Desktop アプリ：下の正確なファイルのダウンロードボタンで自分のシステム用ファイル（Windows .exe、Mac はチップ用 .dmg、Linux .deb/.rpm/.AppImage。同じファイルは opencode.ai/desktop にも掲載）をダウンロードし、インストールして開いてください。まだベータです。ターミナル版と同じ設定を共有するため、下の接続は1回で両方に効きます。その接続のために下のターミナルコマンドが1回必要です。',
      claude: 'Claude Desktop アプリ：claude.com/download から Claude をダウンロードし（Windows と Mac。Linux は Ubuntu/Debian のみのベータで、他のディストリビューション向けの完全な Linux 版ではありません）、インストールして開いてください。重要：デスクトップアプリはターミナルの設定を使いません。FreeLLMAPI は下の接続ステップでアプリ自体の中で接続します。下のターミナルコマンドは予備として Claude Code を入れます。',
      codex: 'ChatGPT デスクトップアプリ（Codex）：Codex は ChatGPT デスクトップアプリの中にあります。chatgpt.com/download からダウンロードし（Windows は Microsoft Store、Mac はダウンロード。ここでは Linux デスクトップ版があるとは主張しません。Linux では下のターミナル Codex を使ってください）、インストールして開き、アプリ内で Codex を選んでください。ターミナル版と同じ設定ファイルを共有するため、下の接続は両方に効きます。',
    },
    connectFree: {
      opencode: 'OpenCode Desktop アプリ：下の設定コマンドの後、OpenCode Desktop を完全に閉じて開き直し、プロジェクトフォルダーを開いてモデル freellmapi/auto を選んでください。FreeLLMAPI Desktop が先に動いている必要があります。モデルがなければ設定中にアプリが開いていたので、再起動してください。',
      claude: 'Claude Desktop アプリ：下の設定コマンドはターミナルの Claude Code だけを接続し、デスクトップアプリは接続しません。アプリ用には、FreeLLMAPI Desktop を動かしたまま、Claude で Help > Troubleshooting > Enable Developer Mode を開き（アプリが再起動）、次に Developer > Configure Third-Party Inference を開いてください。Gateway を選び、base URL {url}（末尾に /v1 なし）、API key は統一 freellmapi-... キー、authentication は Bearer、Apply してアプリを完全に再起動してください。正直な制限：Claude アカウントにサインインしているとアプリがゲートウェイを無視することがあります（サインアウトしてこのモードを使ってください）。Anthropic クラウドセッションと Remote Control はオフです。そのフォームがない、またはモデル名が拒否されるバージョンでは、デスクトップアプリは FreeLLMAPI を使えず、下のターミナル Claude Code が方法です。',
      codex: 'ChatGPT デスクトップアプリ（Codex）：下の設定コマンドの後、ChatGPT デスクトップアプリを完全に閉じて開き直し、その中で Codex を選んでください。ターミナルと同じ設定を読むため、FreeLLMAPI モデルが表示されます。正直な制限：FreeLLMAPI を使うのは Codex ビューだけで、通常の ChatGPT チャットは使いません。アプリを開くだけで ChatGPT サインインを求められることがあります。401 が出たら、デスクトップアプリがターミナルのキーを見ていないので、統一キーをホームフォルダーの .codex/.env ファイルに入れてアプリを再起動してください。',
    },
    own: {
      opencode: '自分のアカウントの OpenCode Desktop アプリ：OpenCode Desktop を開き、その中で /connect を使ってプロバイダーを選び、次にモデルを選んでください。ターミナル版も同じ設定を使います。',
      claude: '自分のアカウントの Claude Desktop アプリ：Claude アプリの中でサインインするだけです。下のターミナルサインインはターミナルの Claude Code 専用です。',
      codex: '自分のアカウントの ChatGPT デスクトップアプリ（Codex）：ChatGPT デスクトップアプリの中でサインインして Codex を選んでください。下のターミナルログインはターミナル版専用です。',
    },
  },
};
