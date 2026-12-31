import type { Locale } from '@/lib/content';

/**
 * Simple FreeLLMAPI Desktop presentation (Adam, 2026-12-31):
 * Windows and macOS have a normal FreeLLMAPI program/app, so the guide
 * recommends that app by default. Install it, start it, open the dashboard
 * from its tray/menu-bar icon. The exact address lives in the connect step: copy it from
 * there; do not invent it or type it by hand. Address/port details also
 * live in the collapsed advanced details. Main text never names Docker;
 * only the collapsed advanced details may. Finish text is route-aware:
 * the integrator renders finishTomorrow[route] and, on the desktop
 * route, finishStopDesktop instead of route-neutral finish wording
 * that mentions a container.
 */
export const SIMPLE: Record<Locale, {
  hint: string; advanced: string; advancedText: string;
  body: Record<'windows' | 'macos' | 'linux', string>;
  prepBody: string; prepCheck: string; prepFix: string; prepBodyOwn: string; prepCheckOwn: string; prepFixOwn: string;
  freeCheck: string; freeFix: string; connectFix: string;
  finishTomorrow: Record<'desktop' | 'docker', string>;
  finishStopDesktop: string;
}> = {
  en: {
    hint: 'Recommended: the normal FreeLLMAPI app. Install it, start it, and open the dashboard from its icon. The exact address you need is in the connect step below: copy it from there; do not invent it or type it by hand.',
    advanced: 'Advanced details (address and port) — you do not need this',
    advancedText: 'For manual setup or troubleshooting only: the app answers on this computer at {url}. The connect command in this guide already contains that address, so just copy it as-is. If you run the full Project Zero workflow inside Ubuntu on Windows and the AI there cannot reach the Windows app, switch above to the Docker option instead.',
    body: {
      windows: 'FreeLLMAPI is a normal Windows program: install it from the Microsoft Store (or the official .exe below), start it from the Start menu, then click its icon near the clock and choose Open Dashboard. That is all for this step, and the dashboard has no username or password. The exact address you need is in the connect step below: copy it from there; do not invent it or type it by hand. Keep the app running while you work.',
      macos: 'FreeLLMAPI is a normal Mac app: download the file for your chip below, drag FreeLLMAPI into Applications, start it from Launchpad, then click its icon at the top-right and choose Open Dashboard. That is all for this step, and the dashboard has no username or password. The exact address you need is in the connect step below: copy it from there; do not invent it or type it by hand. Keep the app running while you work.',
      linux: 'FreeLLMAPI is a normal Linux app: download the package for your distribution below, install or start it as shown, then open the dashboard from its icon. The dashboard has no username or password. The exact address you need is in the connect step below: copy it from there; do not invent it or type it by hand. Keep the app running while you work.',
    },
    prepBody: 'Optional check: if you only install and click in the FreeLLMAPI desktop app, you do not need Node.js. Node.js is needed only if you will use the prepared command / Codex setup in this guide. In that case, if the check below fails, install Node.js LTS from nodejs.org, open a new terminal window and run the check again. WSL is not needed either.',
    prepCheck: 'Optional (prepared command / Codex setup only): node, npm and npx each print a version number. Skip this check for the desktop click path.',
    prepFix: '“command not found” matters only for the prepared command / Codex setup: install Node.js LTS from nodejs.org, close the terminal, open a new one and run the check again. For the desktop click path, skip it.',
    prepBodyOwn: 'This choice uses the terminal form on this system. Open a terminal and run the check below first: it confirms the basic tools the installer needs. If a check fails, install the missing tool with your system package manager, open a new terminal and run it again.',
    prepCheckOwn: 'node, npm and curl each print a version number.',
    prepFixOwn: 'Install the missing tool with your system package manager, close the terminal, open a new one and run the check again.',
    freeCheck: 'The FreeLLMAPI dashboard opens in your browser after you click Open Dashboard on the app icon, with no username or password.',
    freeFix: 'No icon? Start FreeLLMAPI again from the Start menu / Launchpad / app menu. On Windows, click the ^ arrow near the clock to show hidden icons. Wrong file for your chip or system? Download the exact file named in this step.',
    connectFix: 'Click through it once more: make sure the FreeLLMAPI app is running and its icon opens the dashboard (Open Dashboard), copy your real unified key from Dashboard > Keys and paste it into the API key box exactly as copied, check each copied value sits in its matching box, then click Submit, close OpenCode fully, reopen it and pick freellmapi/auto.',
    finishTomorrow: {
      desktop: 'Tomorrow: open the FreeLLMAPI app first and leave it running, then open OpenCode and check the model still says freellmapi/auto. If FreeLLMAPI is closed, OpenCode cannot use the free models.',
      docker: 'Tomorrow: start the FreeLLMAPI Docker container first and leave it running, then open OpenCode and check the model still says freellmapi/auto.',
    },
    finishStopDesktop: 'Stop for today: close OpenCode. If you also want FreeLLMAPI off, quit the FreeLLMAPI app. Nothing is deleted; your settings and key stay for tomorrow.',
  },
  sk: {
    hint: 'Odporúčané: normálna aplikácia FreeLLMAPI. Nainštaluj ju, spusti ju a dashboard otvor z jej ikony. Presná adresa, ktorú potrebuješ, je v kroku pripojenia nižšie: skopíruj ju odtiaľ; nevymýšľaj ju ani ju nepíš ručne.',
    advanced: 'Pokročilé detaily (adresa a port) — toto nepotrebuješ',
    advancedText: 'Len na ručné nastavenie alebo riešenie problémov: aplikácia odpovedá na tomto počítači na adrese {url}. Pripojovací príkaz v tomto návode už tú adresu obsahuje, stačí ho skopírovať tak, ako je. Ak na Windowse bežíš celý Project Zero workflow vnútri Ubuntu a AI sa odtiaľ k Windows aplikácii nedostane, prepni hore na možnosť Docker.',
    body: {
      windows: 'FreeLLMAPI je normálny Windows program: nainštaluj ho z Microsoft Store (alebo oficiálneho .exe nižšie), spusti ho z ponuky Štart, potom klikni na jeho ikonu pri hodinách a vyber Open Dashboard. To je v tomto kroku všetko a dashboard nemá meno ani heslo. Presná adresa, ktorú potrebuješ, je v kroku pripojenia nižšie: skopíruj ju odtiaľ; nevymýšľaj ju ani ju nepíš ručne. Nechaj aplikáciu bežať počas práce.',
      macos: 'FreeLLMAPI je normálna Mac aplikácia: stiahni súbor pre svoj čip nižšie, presuň FreeLLMAPI do Applications, spusti ju z Launchpadu, potom klikni na jej ikonu vpravo hore a vyber Open Dashboard. To je v tomto kroku všetko a dashboard nemá meno ani heslo. Presná adresa, ktorú potrebuješ, je v kroku pripojenia nižšie: skopíruj ju odtiaľ; nevymýšľaj ju ani ju nepíš ručne. Nechaj aplikáciu bežať počas práce.',
      linux: 'FreeLLMAPI je normálna Linux aplikácia: stiahni balík pre svoju distribúciu nižšie, nainštaluj alebo spusti ho podľa návodu a dashboard otvor z jej ikony. Dashboard nemá meno ani heslo. Presná adresa, ktorú potrebuješ, je v kroku pripojenia nižšie: skopíruj ju odtiaľ; nevymýšľaj ju ani ju nepíš ručne. Nechaj aplikáciu bežať počas práce.',
    },
    prepBody: 'Nepovinná kontrola: ak len nainštaluješ a klikáš v desktop aplikácii FreeLLMAPI, Node.js nepotrebuješ. Node.js treba len vtedy, keď použiješ pripravený príkaz / nastavenie Codexu v tomto návode. Vtedy, ak kontrola nižšie zlyhá, nainštaluj Node.js LTS z nodejs.org, otvor nové okno terminálu a kontrolu spusti znova. WSL netreba.',
    prepCheck: 'Nepovinné (len pre pripravený príkaz / nastavenie Codexu): node, npm aj npx vypíšu číslo verzie. Pri desktop klikacej ceste túto kontrolu preskoč.',
    prepFix: '„command not found“ rieš len pri pripravenom príkaze / nastavení Codexu: nainštaluj Node.js LTS z nodejs.org, zavri terminál, otvor nový a kontrolu spusti znova. Pri desktop klikacej ceste to preskoč.',
    prepBodyOwn: 'Táto voľba používa na tomto systéme terminálovú formu. Otvor terminál a najprv spusti kontrolu nižšie: potvrdí základné nástroje, ktoré inštalátor potrebuje. Ak kontrola zlyhá, chýbajúci nástroj nainštaluj správcom balíkov svojho systému, otvor nový terminál a spusti ju znova.',
    prepCheckOwn: 'node, npm aj curl vypíšu číslo verzie.',
    prepFixOwn: 'Chýbajúci nástroj nainštaluj správcom balíkov svojho systému, terminál zavri, otvor nový a kontrolu spusti znova.',
    freeCheck: 'Dashboard FreeLLMAPI sa otvorí v prehliadači po kliknutí na Open Dashboard na ikone aplikácie, bez mena a hesla.',
    freeFix: 'Žiadna ikona? Spusti FreeLLMAPI znova z ponuky Štart / Launchpadu / menu aplikácií. Na Windowse klikni na šípku ^ pri hodinách, aby sa ukázali skryté ikony. Zlý súbor pre čip alebo systém? Stiahni presný súbor pomenovaný v tomto kroku.',
    connectFix: 'Preklikaj to ešte raz: skontroluj, že aplikácia FreeLLMAPI beží a jej ikona otvára dashboard (Open Dashboard), skopíruj skutočný jednotný kľúč z Dashboard > Keys a vlož ho do políčka API key presne tak, ako si ho skopíroval, skontroluj, že každá skopírovaná hodnota je v správnom políčku, potom klikni Submit, OpenCode úplne zavri, znova ho otvor a vyber freellmapi/auto.',
    finishTomorrow: {
      desktop: 'Zajtra: najprv otvor aplikáciu FreeLLMAPI a nechaj ju bežať, potom otvor OpenCode a skontroluj, že model stále ukazuje freellmapi/auto. Ak je FreeLLMAPI zavreté, OpenCode modely zadarmo použiť nemôže.',
      docker: 'Zajtra: najprv spusti Docker kontajner FreeLLMAPI a nechaj ho bežať, potom otvor OpenCode a skontroluj, že model stále ukazuje freellmapi/auto.',
    },
    finishStopDesktop: 'Na dnes skonči: zavri OpenCode. Ak chceš vypnúť aj FreeLLMAPI, ukonči aplikáciu FreeLLMAPI. Nič sa nevymaže; nastavenia a kľúč zostanú na zajtra.',
  },
  es: {
    hint: 'Recomendado: la aplicación normal de FreeLLMAPI. Instálala, iníciala y abre el dashboard desde su icono. La dirección exacta que necesitas está en el paso de conexión de abajo: cópiala desde ahí; no la inventes ni la escribas a mano.',
    advanced: 'Detalles avanzados (dirección y puerto): no necesitas esto',
    advancedText: 'Solo para configuración manual o solucionar problemas: la aplicación responde en esta computadora en {url}. El comando de conexión de esta guía ya contiene esa dirección, cópialo tal cual. Si en Windows ejecutas todo el workflow de Project Zero dentro de Ubuntu y la IA no llega a la aplicación de Windows, cambia arriba a la opción Docker.',
    body: {
      windows: 'FreeLLMAPI es un programa normal de Windows: instálalo desde Microsoft Store (o el .exe oficial abajo), inícialo desde Inicio, luego haz clic en su icono junto al reloj y elige Open Dashboard. Eso es todo en este paso, y el dashboard no tiene usuario ni contraseña. La dirección exacta que necesitas está en el paso de conexión de abajo: cópiala desde ahí; no la inventes ni la escribas a mano. Déjalo funcionando mientras trabajas.',
      macos: 'FreeLLMAPI es una aplicación normal de Mac: descarga el archivo para tu chip abajo, arrastra FreeLLMAPI a Aplicaciones, iníciala desde Launchpad, luego haz clic en su icono arriba a la derecha y elige Open Dashboard. Eso es todo en este paso, y el dashboard no tiene usuario ni contraseña. La dirección exacta que necesitas está en el paso de conexión de abajo: cópiala desde ahí; no la inventes ni la escribas a mano. Déjala funcionando mientras trabajas.',
      linux: 'FreeLLMAPI es una aplicación normal de Linux: descarga el paquete de tu distribución abajo, instálalo o inícialo como se muestra y abre el dashboard desde su icono. El dashboard no tiene usuario ni contraseña. La dirección exacta que necesitas está en el paso de conexión de abajo: cópiala desde ahí; no la inventes ni la escribas a mano. Déjala funcionando mientras trabajas.',
    },
    prepBody: 'Comprobación opcional: si solo instalas y haces clic en la aplicación de escritorio de FreeLLMAPI, no necesitas Node.js. Node.js solo hace falta si vas a usar el comando preparado / la configuración de Codex de esta guía. En ese caso, si la comprobación siguiente falla, instala Node.js LTS desde nodejs.org, abre un terminal nuevo y repítela. Tampoco necesitas WSL.',
    prepCheck: 'Opcional (solo para el comando preparado / la configuración de Codex): node, npm y npx muestran cada uno un número de versión. Omite esta comprobación en la ruta de clics en la aplicación de escritorio.',
    prepFix: '“command not found” solo importa para el comando preparado / la configuración de Codex: instala Node.js LTS desde nodejs.org, cierra el terminal, abre uno nuevo y repite la comprobación. En la ruta de clics en la aplicación de escritorio, omítelo.',
    prepBodyOwn: 'Esta elección usa la forma de terminal en este sistema. Abre un terminal y ejecuta primero la comprobación siguiente: confirma las herramientas básicas que necesita el instalador. Si falla, instala la herramienta que falta con el gestor de paquetes de tu sistema, abre un terminal nuevo y repítela.',
    prepCheckOwn: 'node, npm y curl imprimen un número de versión.',
    prepFixOwn: 'Instala la herramienta que falta con el gestor de paquetes de tu sistema, cierra el terminal, abre uno nuevo y repite la comprobación.',
    freeCheck: 'El dashboard de FreeLLMAPI se abre en tu navegador al hacer clic en Open Dashboard en el icono de la aplicación, sin usuario ni contraseña.',
    freeFix: '¿Sin icono? Inicia FreeLLMAPI otra vez desde Inicio / Launchpad / menú de aplicaciones. En Windows, haz clic en la flecha ^ junto al reloj para mostrar iconos ocultos. ¿Archivo equivocado para tu chip o sistema? Descarga el archivo exacto nombrado en este paso.',
    connectFix: 'Repásalo haciendo clic: comprueba que la aplicación FreeLLMAPI está funcionando y su icono abre el dashboard (Open Dashboard), copia tu clave unificada real de Dashboard > Keys y pégala en la casilla API key exactamente como la copiaste, comprueba que cada valor copiado está en su casilla, luego haz clic en Submit, cierra OpenCode por completo, ábrelo de nuevo y elige freellmapi/auto.',
    finishTomorrow: {
      desktop: 'Mañana: abre primero la aplicación FreeLLMAPI y déjala funcionando, luego abre OpenCode y comprueba que el modelo sigue diciendo freellmapi/auto. Si FreeLLMAPI está cerrada, OpenCode no puede usar los modelos gratis.',
      docker: 'Mañana: inicia primero el contenedor Docker de FreeLLMAPI y déjalo funcionando, luego abre OpenCode y comprueba que el modelo sigue diciendo freellmapi/auto.',
    },
    finishStopDesktop: 'Para por hoy: cierra OpenCode. Si también quieres apagar FreeLLMAPI, cierra la aplicación FreeLLMAPI. Nada se borra; tus ajustes y tu clave quedan para mañana.',
  },
  de: {
    hint: 'Empfohlen: die normale FreeLLMAPI-App. Installieren, starten und das Dashboard über ihr Symbol öffnen. Die genaue Adresse, die du brauchst, steht unten im Verbindungsschritt: Kopiere sie von dort; erfinde sie nicht und tippe sie nicht von Hand.',
    advanced: 'Fortgeschrittene Details (Adresse und Port) — das brauchst du nicht',
    advancedText: 'Nur für manuelle Einrichtung oder Fehlersuche: Die App antwortet auf diesem Computer unter {url}. Der Verbindungsbefehl in dieser Anleitung enthält diese Adresse bereits, kopiere ihn einfach unverändert. Wenn du auf Windows den ganzen Project-Zero-Workflow in Ubuntu ausführst und die KI dort die Windows-App nicht erreicht, wechsle oben zur Docker-Option.',
    body: {
      windows: 'FreeLLMAPI ist ein normales Windows-Programm: aus dem Microsoft Store (oder mit der offiziellen .exe unten) installieren, über das Startmenü starten, dann auf sein Symbol bei der Uhr klicken und Open Dashboard wählen. Das ist in diesem Schritt alles, und das Dashboard hat keinen Benutzernamen und kein Passwort. Die genaue Adresse, die du brauchst, steht unten im Verbindungsschritt: Kopiere sie von dort; erfinde sie nicht und tippe sie nicht von Hand. Lasse die App während der Arbeit laufen.',
      macos: 'FreeLLMAPI ist eine normale Mac-App: Lade unten die Datei für deinen Chip, ziehe FreeLLMAPI in Programme, starte sie im Launchpad, klicke dann auf ihr Symbol oben rechts und wähle Open Dashboard. Das ist in diesem Schritt alles, und das Dashboard hat keinen Benutzernamen und kein Passwort. Die genaue Adresse, die du brauchst, steht unten im Verbindungsschritt: Kopiere sie von dort; erfinde sie nicht und tippe sie nicht von Hand. Lasse die App während der Arbeit laufen.',
      linux: 'FreeLLMAPI ist eine normale Linux-App: Lade unten das Paket für deine Distribution, installiere oder starte es wie gezeigt und öffne das Dashboard über sein Symbol. Das Dashboard hat keinen Benutzernamen und kein Passwort. Die genaue Adresse, die du brauchst, steht unten im Verbindungsschritt: Kopiere sie von dort; erfinde sie nicht und tippe sie nicht von Hand. Lasse die App während der Arbeit laufen.',
    },
    prepBody: 'Optionale Prüfung: Wenn du nur die FreeLLMAPI-Desktop-App installierst und darin klickst, brauchst du kein Node.js. Node.js ist nur nötig, wenn du den vorbereiteten Befehl / die Codex-Einrichtung in dieser Anleitung verwendest. Falls dann die Prüfung unten fehlschlägt, installiere Node.js LTS von nodejs.org, öffne ein neues Terminalfenster und führe die Prüfung erneut aus. WSL ist auch nicht nötig.',
    prepCheck: 'Optional (nur für vorbereiteten Befehl / Codex-Einrichtung): node, npm und npx zeigen jeweils eine Versionsnummer. Überspringe diese Prüfung beim Desktop-Klickweg.',
    prepFix: '„command not found“ ist nur für den vorbereiteten Befehl / die Codex-Einrichtung wichtig: Node.js LTS von nodejs.org installieren, Terminal schließen, neues öffnen und Prüfung erneut ausführen. Beim Desktop-Klickweg überspringen.',
    prepBodyOwn: 'Diese Wahl nutzt auf diesem System die Terminal-Form. Öffne ein Terminal und führe zuerst die Prüfung unten aus: Sie bestätigt die Grundwerkzeuge, die der Installer braucht. Schlägt sie fehl, installiere das fehlende Werkzeug mit dem Paketmanager deines Systems, öffne ein neues Terminal und wiederhole sie.',
    prepCheckOwn: 'node, npm und curl geben jeweils eine Versionsnummer aus.',
    prepFixOwn: 'Installiere das fehlende Werkzeug mit dem Paketmanager deines Systems, schließe das Terminal, öffne ein neues und wiederhole die Prüfung.',
    freeCheck: 'Das FreeLLMAPI-Dashboard öffnet sich im Browser, nachdem du am App-Symbol Open Dashboard geklickt hast, ohne Benutzername oder Passwort.',
    freeFix: 'Kein Symbol? FreeLLMAPI erneut über Startmenü / Launchpad / App-Menü starten. Auf Windows auf den ^-Pfeil bei der Uhr klicken, um versteckte Symbole zu zeigen. Falsche Datei für Chip oder System? Lade genau die in diesem Schritt genannte Datei.',
    connectFix: 'Klicke dich noch einmal durch: Stelle sicher, dass die FreeLLMAPI-App läuft und ihr Symbol das Dashboard öffnet (Open Dashboard), kopiere deinen echten einheitlichen Schlüssel aus Dashboard > Keys und füge ihn genau so in das API-Key-Feld ein, prüfe, ob jeder kopierte Wert im passenden Feld steht, klicke dann Submit, schließe OpenCode vollständig, öffne es erneut und wähle freellmapi/auto.',
    finishTomorrow: {
      desktop: 'Morgen: zuerst die FreeLLMAPI-App öffnen und laufen lassen, dann OpenCode öffnen und prüfen, ob das Modell noch freellmapi/auto zeigt. Ist FreeLLMAPI geschlossen, kann OpenCode die Gratis-Modelle nicht nutzen.',
      docker: 'Morgen: zuerst den Docker-Container von FreeLLMAPI starten und laufen lassen, dann OpenCode öffnen und prüfen, ob das Modell noch freellmapi/auto zeigt.',
    },
    finishStopDesktop: 'Für heute stoppen: OpenCode schließen. Willst du auch FreeLLMAPI aus, beende die FreeLLMAPI-App. Nichts wird gelöscht; Einstellungen und Schlüssel bleiben für morgen.',
  },
  fr: {
    hint: 'Recommandé : l’application FreeLLMAPI normale. Installez-la, démarrez-la et ouvrez le dashboard depuis son icône. L’adresse exacte dont vous avez besoin se trouve dans l’étape de connexion ci-dessous : copiez-la depuis là ; ne l’inventez pas et ne la tapez pas à la main.',
    advanced: 'Détails avancés (adresse et port) — vous n’en avez pas besoin',
    advancedText: 'Uniquement pour une configuration manuelle ou un dépannage : l’application répond sur cet ordinateur à {url}. La commande de connexion de ce guide contient déjà cette adresse, copiez-la telle quelle. Si sous Windows vous exécutez tout le workflow Project Zero dans Ubuntu et que l’IA n’atteint pas l’application Windows, choisissez l’option Docker ci-dessus.',
    body: {
      windows: 'FreeLLMAPI est un programme Windows normal : installez-le depuis le Microsoft Store (ou le .exe officiel ci-dessous), démarrez-le depuis le menu Démarrer, puis cliquez son icône près de l’horloge et choisissez Open Dashboard. C’est tout pour cette étape, et le dashboard n’a ni identifiant ni mot de passe. L’adresse exacte dont vous avez besoin se trouve dans l’étape de connexion ci-dessous : copiez-la depuis là ; ne l’inventez pas et ne la tapez pas à la main. Laissez l’application tourner pendant le travail.',
      macos: 'FreeLLMAPI est une application Mac normale : téléchargez ci-dessous le fichier pour votre puce, glissez FreeLLMAPI dans Applications, démarrez-la depuis Launchpad, puis cliquez son icône en haut à droite et choisissez Open Dashboard. C’est tout pour cette étape, et le dashboard n’a ni identifiant ni mot de passe. L’adresse exacte dont vous avez besoin se trouve dans l’étape de connexion ci-dessous : copiez-la depuis là ; ne l’inventez pas et ne la tapez pas à la main. Laissez l’application tourner pendant le travail.',
      linux: 'FreeLLMAPI est une application Linux normale : téléchargez ci-dessous le paquet de votre distribution, installez-le ou démarrez-le comme indiqué, puis ouvrez le dashboard depuis son icône. Le dashboard n’a ni identifiant ni mot de passe. L’adresse exacte dont vous avez besoin se trouve dans l’étape de connexion ci-dessous : copiez-la depuis là ; ne l’inventez pas et ne la tapez pas à la main. Laissez l’application tourner pendant le travail.',
    },
    prepBody: 'Vérification facultative : si vous installez seulement l’application desktop FreeLLMAPI et cliquez dedans, Node.js n’est pas nécessaire. Node.js ne sert que si vous utilisez la commande préparée / la configuration Codex de ce guide. Dans ce cas, si la vérification ci-dessous échoue, installez Node.js LTS depuis nodejs.org, ouvrez un nouveau terminal et relancez la vérification. WSL est inutile aussi.',
    prepCheck: 'Facultatif (commande préparée / configuration Codex uniquement) : node, npm et npx affichent chacun un numéro de version. Ignorez cette vérification pour le parcours desktop par clics.',
    prepFix: '« command not found » ne compte que pour la commande préparée / la configuration Codex : installez Node.js LTS depuis nodejs.org, fermez le terminal, ouvrez-en un nouveau et relancez la vérification. Pour le parcours desktop par clics, ignorez-le.',
    prepBodyOwn: 'Ce choix utilise la forme terminal sur ce système. Ouvrez un terminal et lancez d’abord la vérification ci-dessous : elle confirme les outils de base nécessaires à l’installateur. Si elle échoue, installez l’outil manquant avec le gestionnaire de paquets de votre système, ouvrez un nouveau terminal et relancez-la.',
    prepCheckOwn: 'node, npm et curl affichent chacun un numéro de version.',
    prepFixOwn: 'Installez l’outil manquant avec le gestionnaire de paquets de votre système, fermez le terminal, ouvrez-en un nouveau et relancez la vérification.',
    freeCheck: 'Le dashboard FreeLLMAPI s’ouvre dans le navigateur après un clic sur Open Dashboard sur l’icône de l’application, sans identifiant ni mot de passe.',
    freeFix: 'Pas d’icône ? Redémarrez FreeLLMAPI depuis le menu Démarrer / Launchpad / menu d’applications. Sous Windows, cliquez la flèche ^ près de l’horloge pour montrer les icônes cachées. Mauvais fichier pour votre puce ou système ? Téléchargez le fichier exact nommé dans cette étape.',
    connectFix: 'Refaites le parcours en cliquant : vérifiez que l’application FreeLLMAPI tourne et que son icône ouvre le dashboard (Open Dashboard), copiez votre vraie clé unifiée depuis Dashboard > Keys et collez-la dans le champ API key exactement comme copiée, vérifiez que chaque valeur copiée est dans le bon champ, puis cliquez Submit, fermez complètement OpenCode, rouvrez-le et choisissez freellmapi/auto.',
    finishTomorrow: {
      desktop: 'Demain : ouvrez d’abord l’application FreeLLMAPI et laissez-la tourner, puis ouvrez OpenCode et vérifiez que le modèle affiche toujours freellmapi/auto. Si FreeLLMAPI est fermée, OpenCode ne peut pas utiliser les modèles gratuits.',
      docker: 'Demain : démarrez d’abord le conteneur Docker de FreeLLMAPI et laissez-le tourner, puis ouvrez OpenCode et vérifiez que le modèle affiche toujours freellmapi/auto.',
    },
    finishStopDesktop: 'Arrêtez pour aujourd’hui : fermez OpenCode. Si vous voulez aussi éteindre FreeLLMAPI, quittez l’application FreeLLMAPI. Rien n’est supprimé ; vos réglages et votre clé restent pour demain.',
  },
  pt: {
    hint: 'Recomendado: a aplicação normal do FreeLLMAPI. Instale-a, inicie-a e abra o dashboard a partir do ícone. O endereço exato de que precisa está no passo de ligação abaixo: copie-o de lá; não o invente nem o escreva à mão.',
    advanced: 'Detalhes avançados (endereço e porta) — não precisa disto',
    advancedText: 'Apenas para configuração manual ou resolução de problemas: a aplicação responde neste computador em {url}. O comando de ligação deste guia já contém esse endereço, copie-o tal como está. Se no Windows executar todo o workflow Project Zero dentro do Ubuntu e a IA não alcançar a aplicação Windows, mude acima para a opção Docker.',
    body: {
      windows: 'O FreeLLMAPI é um programa normal do Windows: instale-o da Microsoft Store (ou do .exe oficial abaixo), inicie-o no menu Iniciar, depois clique no ícone junto ao relógio e escolha Open Dashboard. É só isso neste passo, e o dashboard não tem utilizador nem palavra-passe. O endereço exato de que precisa está no passo de ligação abaixo: copie-o de lá; não o invente nem o escreva à mão. Deixe a aplicação a funcionar enquanto trabalha.',
      macos: 'O FreeLLMAPI é uma aplicação normal do Mac: transfira abaixo o ficheiro para o seu chip, arraste FreeLLMAPI para Aplicações, inicie-a no Launchpad, depois clique no ícone no canto superior direito e escolha Open Dashboard. É só isso neste passo, e o dashboard não tem utilizador nem palavra-passe. O endereço exato de que precisa está no passo de ligação abaixo: copie-o de lá; não o invente nem o escreva à mão. Deixe a aplicação a funcionar enquanto trabalha.',
      linux: 'O FreeLLMAPI é uma aplicação normal do Linux: transfira abaixo o pacote da sua distribuição, instale-o ou inicie-o como mostrado e abra o dashboard a partir do ícone. O dashboard não tem utilizador nem palavra-passe. O endereço exato de que precisa está no passo de ligação abaixo: copie-o de lá; não o invente nem o escreva à mão. Deixe a aplicação a funcionar enquanto trabalha.',
    },
    prepBody: 'Verificação opcional: se apenas instalar e clicar na aplicação desktop do FreeLLMAPI, não precisa do Node.js. O Node.js só é necessário se for usar o comando preparado / a configuração do Codex deste guia. Nesse caso, se a verificação abaixo falhar, instale o Node.js LTS de nodejs.org, abra um terminal novo e repita a verificação. Também não precisa do WSL.',
    prepCheck: 'Opcional (apenas para o comando preparado / a configuração do Codex): node, npm e npx mostram cada um um número de versão. Ignore esta verificação no caminho desktop por cliques.',
    prepFix: '“command not found” só importa para o comando preparado / a configuração do Codex: instale o Node.js LTS de nodejs.org, feche o terminal, abra um novo e repita a verificação. No caminho desktop por cliques, ignore-o.',
    prepBodyOwn: 'Esta escolha usa a forma de terminal neste sistema. Abra um terminal e execute primeiro a verificação abaixo: confirma as ferramentas básicas de que o instalador precisa. Se falhar, instale a ferramenta em falta com o gestor de pacotes do seu sistema, abra um terminal novo e repita-a.',
    prepCheckOwn: 'node, npm e curl imprimem um número de versão.',
    prepFixOwn: 'Instale a ferramenta em falta com o gestor de pacotes do seu sistema, feche o terminal, abra um novo e repita a verificação.',
    freeCheck: 'O dashboard do FreeLLMAPI abre no navegador depois de clicar em Open Dashboard no ícone da aplicação, sem utilizador nem palavra-passe.',
    freeFix: 'Sem ícone? Inicie o FreeLLMAPI outra vez a partir do menu Iniciar / Launchpad / menu de aplicações. No Windows, clique na seta ^ junto ao relógio para mostrar ícones ocultos. Ficheiro errado para o chip ou sistema? Transfira o ficheiro exato nomeado neste passo.',
    connectFix: 'Repita clicando: confirme que a aplicação FreeLLMAPI está a funcionar e o ícone abre o dashboard (Open Dashboard), copie a sua chave unificada real de Dashboard > Keys e cole-a na caixa API key exatamente como copiada, confirme que cada valor copiado está na caixa certa, depois clique Submit, feche completamente o OpenCode, reabra-o e escolha freellmapi/auto.',
    finishTomorrow: {
      desktop: 'Amanhã: abra primeiro a aplicação FreeLLMAPI e deixe-a a funcionar, depois abra o OpenCode e confirme que o modelo continua a mostrar freellmapi/auto. Se o FreeLLMAPI estiver fechado, o OpenCode não consegue usar os modelos grátis.',
      docker: 'Amanhã: inicie primeiro o contentor Docker do FreeLLMAPI e deixe-o a funcionar, depois abra o OpenCode e confirme que o modelo continua a mostrar freellmapi/auto.',
    },
    finishStopDesktop: 'Pare por hoje: feche o OpenCode. Se também quiser desligar o FreeLLMAPI, feche a aplicação FreeLLMAPI. Nada é apagado; as definições e a chave ficam para amanhã.',
  },
  ja: {
    hint: 'おすすめ：普通の FreeLLMAPI アプリです。インストールして起動し、アイコンからダッシュボードを開くだけです。必要な正確なアドレスは下の接続ステップにあります。そこからコピーしてください。自分で考えたり、手で入力したりしないでください。',
    advanced: '上級者向け詳細（アドレスとポート）— これは不要です',
    advancedText: '手動設定やトラブル解決のときだけ使います。アプリはこのコンピューターの {url} で応答します。このガイドの接続コマンドにはそのアドレスがすでに入っているので、そのままコピーしてください。Windows で Project Zero の全ワークフローを Ubuntu 内で実行し、そこの AI が Windows アプリに届かない場合は、上で Docker を選んでください。',
    body: {
      windows: 'FreeLLMAPI は普通の Windows プログラムです。Microsoft Store（または下の公式 .exe）からインストールし、スタートメニューから起動し、時計近くのアイコンをクリックして Open Dashboard を選んでください。このステップはそれだけです。ダッシュボードにユーザー名もパスワードもありません。必要な正確なアドレスは下の接続ステップにあります。そこからコピーしてください。自分で考えたり、手で入力したりしないでください。作業中はアプリを動かしたままにしてください。',
      macos: 'FreeLLMAPI は普通の Mac アプリです。下でチップに合うファイルをダウンロードし、FreeLLMAPI をアプリケーションへドラッグし、Launchpad から起動し、右上のアイコンをクリックして Open Dashboard を選んでください。このステップはそれだけです。ダッシュボードにユーザー名もパスワードもありません。必要な正確なアドレスは下の接続ステップにあります。そこからコピーしてください。自分で考えたり、手で入力したりしないでください。作業中はアプリを動かしたままにしてください。',
      linux: 'FreeLLMAPI は普通の Linux アプリです。下で配布用パッケージをダウンロードし、手順どおりインストールまたは起動し、アイコンからダッシュボードを開いてください。ダッシュボードにユーザー名もパスワードもありません。必要な正確なアドレスは下の接続ステップにあります。そこからコピーしてください。自分で考えたり、手で入力したりしないでください。作業中はアプリを動かしたままにしてください。',
    },
    prepBody: '任意の確認：FreeLLMAPI デスクトップアプリをインストールしてクリックするだけなら、Node.js は不要です。Node.js が必要なのは、このガイドの用意されたコマンド／Codex 設定を使う場合だけです。その場合に下の確認が失敗したら nodejs.org から Node.js LTS をインストールし、新しいターミナルを開いて確認をやり直してください。WSL も不要です。',
    prepCheck: '任意（用意されたコマンド／Codex 設定の場合のみ）：node、npm、npx がそれぞれバージョン番号を表示します。デスクトップアプリをクリックするだけの場合は、この確認を飛ばしてください。',
    prepFix: '「command not found」は、用意されたコマンド／Codex 設定の場合だけ問題になります。nodejs.org から Node.js LTS をインストールし、ターミナルを閉じて新しく開き、確認をやり直してください。デスクトップアプリをクリックするだけの場合は飛ばしてください。',
    prepBodyOwn: 'この選択では、このシステムでターミナル形式を使います。ターミナルを開き、まず下の確認を実行してください。インストーラーに必要な基本ツールを確認します。失敗したら、システムのパッケージマネージャーで不足しているツールをインストールし、新しいターミナルを開いて再実行してください。',
    prepCheckOwn: 'node、npm、curl がそれぞれバージョン番号を表示します。',
    prepFixOwn: '不足しているツールをシステムのパッケージマネージャーでインストールし、ターミナルを閉じて新しく開き、確認を再実行してください。',
    freeCheck: 'アプリのアイコンで Open Dashboard をクリックすると、ユーザー名もパスワードもなしで FreeLLMAPI ダッシュボードがブラウザに開きます。',
    freeFix: 'アイコンがない場合：スタートメニュー／Launchpad／アプリメニューから FreeLLMAPI をもう一度起動してください。Windows では時計近くの ^ をクリックすると隠れたアイコンが表示されます。チップやシステムに合わないファイルの場合は、このステップで指定された正確なファイルをダウンロードしてください。',
    connectFix: 'もう一度クリックで確認してください。FreeLLMAPI アプリが動いていて、アイコンからダッシュボードが開くこと（Open Dashboard）を確認し、Dashboard > Keys から実際の統一キーをコピーして API key の欄にそのまま貼り付け、コピーした各値が正しい欄に入っているか確認してから Submit をクリックし、OpenCode を完全に閉じて開き直し、freellmapi/auto を選んでください。',
    finishTomorrow: {
      desktop: '明日：まず FreeLLMAPI アプリを開いて動かしたままにし、次に OpenCode を開いてモデルがまだ freellmapi/auto か確認してください。FreeLLMAPI が閉じていると、OpenCode は無料モデルを使えません。',
      docker: '明日：まず FreeLLMAPI の Docker コンテナを起動して動かしたままにし、次に OpenCode を開いてモデルがまだ freellmapi/auto か確認してください。',
    },
    finishStopDesktop: '今日はここまで：OpenCode を閉じてください。FreeLLMAPI も切りたい場合は、FreeLLMAPI アプリを終了してください。何も削除されません。設定とキーは明日まで残ります。',
  },
};
