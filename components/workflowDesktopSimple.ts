import type { Locale } from '@/lib/content';

/**
 * Simple FreeLLMAPI Desktop presentation (Adam, 2026-12-31):
 * Windows and macOS have a normal FreeLLMAPI program/app, so the guide
 * recommends that app by default. Install it, start it, open the dashboard
 * from its tray/menu-bar icon. No Docker, and the user never has to type
 * or understand an IP address or port: those live only in the collapsed
 * advanced details, and the connect command already contains the address
 * ready to copy.
 */
export const SIMPLE: Record<Locale, {
  hint: string; advanced: string; advancedText: string;
  body: Record<'windows' | 'macos' | 'linux', string>;
  prepBody: string; prepCheck: string; prepFix: string;
  freeCheck: string; freeFix: string; connectFix: string;
}> = {
  en: {
    hint: 'Recommended: the normal FreeLLMAPI app. Install it, start it, and open the dashboard from its icon — no Docker, and you never type any address or numbers. Docker is only an advanced server option.',
    advanced: 'Advanced details (address and port) — you do not need this',
    advancedText: 'For manual setup or troubleshooting only: the app answers on this computer at {url}. The connect command in this guide already contains that address, so just copy it as-is. If you run the full Project Zero workflow inside Ubuntu on Windows and the AI there cannot reach the Windows app, switch above to the Docker option instead.',
    body: {
      windows: 'FreeLLMAPI is a normal Windows program: install it from the Microsoft Store (or the official .exe below), start it from the Start menu, then click its icon near the clock and choose Open Dashboard. That is all — no Docker, no address to type, and the dashboard has no username or password. Keep the app running while you work.',
      macos: 'FreeLLMAPI is a normal Mac app: download the file for your chip below, drag FreeLLMAPI into Applications, start it from Launchpad, then click its icon at the top-right and choose Open Dashboard. That is all — no Docker, no address to type, and the dashboard has no username or password. Keep the app running while you work.',
      linux: 'FreeLLMAPI is a normal Linux app: download the package for your distribution below, install or start it as shown, then open the dashboard from its icon. No Docker and no address to type; the dashboard has no username or password. Keep the app running while you work.',
    },
    prepBody: 'For this quick path you only need Node.js. Install Node.js LTS from nodejs.org if the check below fails, then open a new terminal window and run the check again. No Docker and no WSL are needed.',
    prepCheck: 'node, npm and npx each print a version number.',
    prepFix: '“command not found”: install Node.js LTS from nodejs.org, close the terminal, open a new one and run the check again.',
    freeCheck: 'The FreeLLMAPI dashboard opens in your browser after you click Open Dashboard on the app icon, with no username or password.',
    freeFix: 'No icon? Start FreeLLMAPI again from the Start menu / Launchpad / app menu. On Windows, click the ^ arrow near the clock to show hidden icons. Wrong file for your chip or system? Download the exact file named in this step.',
    connectFix: 'Make sure the FreeLLMAPI app is running, replace YOUR_UNIFIED_KEY with your real unified key from Dashboard > Keys, and copy the command exactly as shown — do not change anything else in it.',
  },
  sk: {
    hint: 'Odporúčané: normálna aplikácia FreeLLMAPI. Nainštaluj ju, spusti ju a dashboard otvor z jej ikony — žiadny Docker a nikdy nepíšeš žiadnu adresu ani čísla. Docker je len pokročilá serverová možnosť.',
    advanced: 'Pokročilé detaily (adresa a port) — toto nepotrebuješ',
    advancedText: 'Len na ručné nastavenie alebo riešenie problémov: aplikácia odpovedá na tomto počítači na adrese {url}. Pripojovací príkaz v tomto návode už tú adresu obsahuje, stačí ho skopírovať tak, ako je. Ak na Windowse bežíš celý Project Zero workflow vnútri Ubuntu a AI sa odtiaľ k Windows aplikácii nedostane, prepni hore na možnosť Docker.',
    body: {
      windows: 'FreeLLMAPI je normálny Windows program: nainštaluj ho z Microsoft Store (alebo oficiálneho .exe nižšie), spusti ho z ponuky Štart, potom klikni na jeho ikonu pri hodinách a vyber Open Dashboard. To je všetko — žiadny Docker, žiadna adresa na písanie a dashboard nemá meno ani heslo. Nechaj aplikáciu bežať počas práce.',
      macos: 'FreeLLMAPI je normálna Mac aplikácia: stiahni súbor pre svoj čip nižšie, presuň FreeLLMAPI do Applications, spusti ju z Launchpadu, potom klikni na jej ikonu vpravo hore a vyber Open Dashboard. To je všetko — žiadny Docker, žiadna adresa na písanie a dashboard nemá meno ani heslo. Nechaj aplikáciu bežať počas práce.',
      linux: 'FreeLLMAPI je normálna Linux aplikácia: stiahni balík pre svoju distribúciu nižšie, nainštaluj alebo spusti ho podľa návodu a dashboard otvor z jej ikony. Žiadny Docker a žiadna adresa na písanie; dashboard nemá meno ani heslo. Nechaj aplikáciu bežať počas práce.',
    },
    prepBody: 'Na túto rýchlu cestu potrebuješ len Node.js. Ak kontrola nižšie zlyhá, nainštaluj Node.js LTS z nodejs.org, otvor nové okno terminálu a kontrolu spusti znova. Docker ani WSL netreba.',
    prepCheck: 'node, npm aj npx vypíšu číslo verzie.',
    prepFix: '„command not found“: nainštaluj Node.js LTS z nodejs.org, zavri terminál, otvor nový a kontrolu spusti znova.',
    freeCheck: 'Dashboard FreeLLMAPI sa otvorí v prehliadači po kliknutí na Open Dashboard na ikone aplikácie, bez mena a hesla.',
    freeFix: 'Žiadna ikona? Spusti FreeLLMAPI znova z ponuky Štart / Launchpadu / menu aplikácií. Na Windowse klikni na šípku ^ pri hodinách, aby sa ukázali skryté ikony. Zlý súbor pre čip alebo systém? Stiahni presný súbor pomenovaný v tomto kroku.',
    connectFix: 'Skontroluj, že aplikácia FreeLLMAPI beží, nahraď YOUR_UNIFIED_KEY skutočným jednotným kľúčom z Dashboard > Keys a príkaz skopíruj presne tak, ako je ukázaný — nič iné v ňom nemeň.',
  },
  es: {
    hint: 'Recomendado: la aplicación normal de FreeLLMAPI. Instálala, iníciala y abre el dashboard desde su icono: sin Docker y nunca escribes ninguna dirección ni números. Docker es solo una opción avanzada de servidor.',
    advanced: 'Detalles avanzados (dirección y puerto): no necesitas esto',
    advancedText: 'Solo para configuración manual o solucionar problemas: la aplicación responde en esta computadora en {url}. El comando de conexión de esta guía ya contiene esa dirección, cópialo tal cual. Si en Windows ejecutas todo el workflow de Project Zero dentro de Ubuntu y la IA no llega a la aplicación de Windows, cambia arriba a la opción Docker.',
    body: {
      windows: 'FreeLLMAPI es un programa normal de Windows: instálalo desde Microsoft Store (o el .exe oficial abajo), inícialo desde Inicio, luego haz clic en su icono junto al reloj y elige Open Dashboard. Eso es todo: sin Docker, sin dirección que escribir, y el dashboard no tiene usuario ni contraseña. Déjalo funcionando mientras trabajas.',
      macos: 'FreeLLMAPI es una aplicación normal de Mac: descarga el archivo para tu chip abajo, arrastra FreeLLMAPI a Aplicaciones, iníciala desde Launchpad, luego haz clic en su icono arriba a la derecha y elige Open Dashboard. Eso es todo: sin Docker, sin dirección que escribir, y el dashboard no tiene usuario ni contraseña. Déjala funcionando mientras trabajas.',
      linux: 'FreeLLMAPI es una aplicación normal de Linux: descarga el paquete de tu distribución abajo, instálalo o inícialo como se muestra y abre el dashboard desde su icono. Sin Docker y sin dirección que escribir; el dashboard no tiene usuario ni contraseña. Déjala funcionando mientras trabajas.',
    },
    prepBody: 'Para esta ruta rápida solo necesitas Node.js. Si la comprobación siguiente falla, instala Node.js LTS desde nodejs.org, abre un terminal nuevo y repite la comprobación. No necesitas Docker ni WSL.',
    prepCheck: 'node, npm y npx muestran cada uno un número de versión.',
    prepFix: '“command not found”: instala Node.js LTS desde nodejs.org, cierra el terminal, abre uno nuevo y repite la comprobación.',
    freeCheck: 'El dashboard de FreeLLMAPI se abre en tu navegador al hacer clic en Open Dashboard en el icono de la aplicación, sin usuario ni contraseña.',
    freeFix: '¿Sin icono? Inicia FreeLLMAPI otra vez desde Inicio / Launchpad / menú de aplicaciones. En Windows, haz clic en la flecha ^ junto al reloj para mostrar iconos ocultos. ¿Archivo equivocado para tu chip o sistema? Descarga el archivo exacto nombrado en este paso.',
    connectFix: 'Comprueba que la aplicación FreeLLMAPI está funcionando, reemplaza YOUR_UNIFIED_KEY por tu clave unificada real de Dashboard > Keys y copia el comando exactamente como se muestra, sin cambiar nada más.',
  },
  de: {
    hint: 'Empfohlen: die normale FreeLLMAPI-App. Installieren, starten und das Dashboard über ihr Symbol öffnen — kein Docker, und du tippst nie eine Adresse oder Zahlen. Docker ist nur eine fortgeschrittene Server-Option.',
    advanced: 'Fortgeschrittene Details (Adresse und Port) — das brauchst du nicht',
    advancedText: 'Nur für manuelle Einrichtung oder Fehlersuche: Die App antwortet auf diesem Computer unter {url}. Der Verbindungsbefehl in dieser Anleitung enthält diese Adresse bereits, kopiere ihn einfach unverändert. Wenn du auf Windows den ganzen Project-Zero-Workflow in Ubuntu ausführst und die KI dort die Windows-App nicht erreicht, wechsle oben zur Docker-Option.',
    body: {
      windows: 'FreeLLMAPI ist ein normales Windows-Programm: aus dem Microsoft Store (oder mit der offiziellen .exe unten) installieren, über das Startmenü starten, dann auf sein Symbol bei der Uhr klicken und Open Dashboard wählen. Das ist alles — kein Docker, keine Adresse zum Tippen, und das Dashboard hat keinen Benutzernamen und kein Passwort. Lasse die App während der Arbeit laufen.',
      macos: 'FreeLLMAPI ist eine normale Mac-App: Lade unten die Datei für deinen Chip, ziehe FreeLLMAPI in Programme, starte sie im Launchpad, klicke dann auf ihr Symbol oben rechts und wähle Open Dashboard. Das ist alles — kein Docker, keine Adresse zum Tippen, und das Dashboard hat keinen Benutzernamen und kein Passwort. Lasse die App während der Arbeit laufen.',
      linux: 'FreeLLMAPI ist eine normale Linux-App: Lade unten das Paket für deine Distribution, installiere oder starte es wie gezeigt und öffne das Dashboard über sein Symbol. Kein Docker und keine Adresse zum Tippen; das Dashboard hat keinen Benutzernamen und kein Passwort. Lasse die App während der Arbeit laufen.',
    },
    prepBody: 'Für diesen schnellen Weg brauchst du nur Node.js. Wenn die Prüfung unten fehlschlägt, installiere Node.js LTS von nodejs.org, öffne ein neues Terminalfenster und führe die Prüfung erneut aus. Docker und WSL sind nicht nötig.',
    prepCheck: 'node, npm und npx zeigen jeweils eine Versionsnummer.',
    prepFix: '„command not found“: Node.js LTS von nodejs.org installieren, Terminal schließen, neues öffnen und Prüfung erneut ausführen.',
    freeCheck: 'Das FreeLLMAPI-Dashboard öffnet sich im Browser, nachdem du am App-Symbol Open Dashboard geklickt hast, ohne Benutzername oder Passwort.',
    freeFix: 'Kein Symbol? FreeLLMAPI erneut über Startmenü / Launchpad / App-Menü starten. Auf Windows auf den ^-Pfeil bei der Uhr klicken, um versteckte Symbole zu zeigen. Falsche Datei für Chip oder System? Lade genau die in diesem Schritt genannte Datei.',
    connectFix: 'Stelle sicher, dass die FreeLLMAPI-App läuft, ersetze YOUR_UNIFIED_KEY durch deinen echten einheitlichen Schlüssel aus Dashboard > Keys und kopiere den Befehl genau wie gezeigt — ändere sonst nichts darin.',
  },
  fr: {
    hint: 'Recommandé : l’application FreeLLMAPI normale. Installez-la, démarrez-la et ouvrez le dashboard depuis son icône — pas de Docker, et vous ne tapez jamais d’adresse ni de chiffres. Docker est seulement une option serveur avancée.',
    advanced: 'Détails avancés (adresse et port) — vous n’en avez pas besoin',
    advancedText: 'Uniquement pour une configuration manuelle ou un dépannage : l’application répond sur cet ordinateur à {url}. La commande de connexion de ce guide contient déjà cette adresse, copiez-la telle quelle. Si sous Windows vous exécutez tout le workflow Project Zero dans Ubuntu et que l’IA n’atteint pas l’application Windows, choisissez l’option Docker ci-dessus.',
    body: {
      windows: 'FreeLLMAPI est un programme Windows normal : installez-le depuis le Microsoft Store (ou le .exe officiel ci-dessous), démarrez-le depuis le menu Démarrer, puis cliquez son icône près de l’horloge et choisissez Open Dashboard. C’est tout — pas de Docker, aucune adresse à taper, et le dashboard n’a ni identifiant ni mot de passe. Laissez l’application tourner pendant le travail.',
      macos: 'FreeLLMAPI est une application Mac normale : téléchargez ci-dessous le fichier pour votre puce, glissez FreeLLMAPI dans Applications, démarrez-la depuis Launchpad, puis cliquez son icône en haut à droite et choisissez Open Dashboard. C’est tout — pas de Docker, aucune adresse à taper, et le dashboard n’a ni identifiant ni mot de passe. Laissez l’application tourner pendant le travail.',
      linux: 'FreeLLMAPI est une application Linux normale : téléchargez ci-dessous le paquet de votre distribution, installez-le ou démarrez-le comme indiqué, puis ouvrez le dashboard depuis son icône. Pas de Docker et aucune adresse à taper ; le dashboard n’a ni identifiant ni mot de passe. Laissez l’application tourner pendant le travail.',
    },
    prepBody: 'Pour ce parcours rapide, il ne faut que Node.js. Si la vérification ci-dessous échoue, installez Node.js LTS depuis nodejs.org, ouvrez un nouveau terminal et relancez la vérification. Docker et WSL sont inutiles.',
    prepCheck: 'node, npm et npx affichent chacun un numéro de version.',
    prepFix: '« command not found » : installez Node.js LTS depuis nodejs.org, fermez le terminal, ouvrez-en un nouveau et relancez la vérification.',
    freeCheck: 'Le dashboard FreeLLMAPI s’ouvre dans le navigateur après un clic sur Open Dashboard sur l’icône de l’application, sans identifiant ni mot de passe.',
    freeFix: 'Pas d’icône ? Redémarrez FreeLLMAPI depuis le menu Démarrer / Launchpad / menu d’applications. Sous Windows, cliquez la flèche ^ près de l’horloge pour montrer les icônes cachées. Mauvais fichier pour votre puce ou système ? Téléchargez le fichier exact nommé dans cette étape.',
    connectFix: 'Vérifiez que l’application FreeLLMAPI tourne, remplacez YOUR_UNIFIED_KEY par votre vraie clé unifiée de Dashboard > Keys et copiez la commande exactement comme montrée — ne changez rien d’autre.',
  },
  pt: {
    hint: 'Recomendado: a aplicação normal do FreeLLMAPI. Instale-a, inicie-a e abra o dashboard a partir do ícone — sem Docker, e nunca escreve nenhum endereço nem números. O Docker é apenas uma opção avançada de servidor.',
    advanced: 'Detalhes avançados (endereço e porta) — não precisa disto',
    advancedText: 'Apenas para configuração manual ou resolução de problemas: a aplicação responde neste computador em {url}. O comando de ligação deste guia já contém esse endereço, copie-o tal como está. Se no Windows executar todo o workflow Project Zero dentro do Ubuntu e a IA não alcançar a aplicação Windows, mude acima para a opção Docker.',
    body: {
      windows: 'O FreeLLMAPI é um programa normal do Windows: instale-o da Microsoft Store (ou do .exe oficial abaixo), inicie-o no menu Iniciar, depois clique no ícone junto ao relógio e escolha Open Dashboard. É só isso — sem Docker, sem endereço para escrever, e o dashboard não tem utilizador nem palavra-passe. Deixe a aplicação a funcionar enquanto trabalha.',
      macos: 'O FreeLLMAPI é uma aplicação normal do Mac: transfira abaixo o ficheiro para o seu chip, arraste FreeLLMAPI para Aplicações, inicie-a no Launchpad, depois clique no ícone no canto superior direito e escolha Open Dashboard. É só isso — sem Docker, sem endereço para escrever, e o dashboard não tem utilizador nem palavra-passe. Deixe a aplicação a funcionar enquanto trabalha.',
      linux: 'O FreeLLMAPI é uma aplicação normal do Linux: transfira abaixo o pacote da sua distribuição, instale-o ou inicie-o como mostrado e abra o dashboard a partir do ícone. Sem Docker e sem endereço para escrever; o dashboard não tem utilizador nem palavra-passe. Deixe a aplicação a funcionar enquanto trabalha.',
    },
    prepBody: 'Para este caminho rápido só precisa do Node.js. Se a verificação abaixo falhar, instale o Node.js LTS de nodejs.org, abra um terminal novo e repita a verificação. Não precisa de Docker nem de WSL.',
    prepCheck: 'node, npm e npx mostram cada um um número de versão.',
    prepFix: '“command not found”: instale o Node.js LTS de nodejs.org, feche o terminal, abra um novo e repita a verificação.',
    freeCheck: 'O dashboard do FreeLLMAPI abre no navegador depois de clicar em Open Dashboard no ícone da aplicação, sem utilizador nem palavra-passe.',
    freeFix: 'Sem ícone? Inicie o FreeLLMAPI outra vez a partir do menu Iniciar / Launchpad / menu de aplicações. No Windows, clique na seta ^ junto ao relógio para mostrar ícones ocultos. Ficheiro errado para o chip ou sistema? Transfira o ficheiro exato nomeado neste passo.',
    connectFix: 'Confirme que a aplicação FreeLLMAPI está a funcionar, substitua YOUR_UNIFIED_KEY pela sua chave unificada real de Dashboard > Keys e copie o comando exatamente como mostrado — não mude mais nada.',
  },
  ja: {
    hint: 'おすすめ：普通の FreeLLMAPI アプリです。インストールして起動し、アイコンからダッシュボードを開くだけ。Docker は不要で、アドレスや数字を入力することもありません。Docker は上級者向けのサーバー選択肢です。',
    advanced: '上級者向け詳細（アドレスとポート）— これは不要です',
    advancedText: '手動設定やトラブル解決のときだけ使います。アプリはこのコンピューターの {url} で応答します。このガイドの接続コマンドにはそのアドレスがすでに入っているので、そのままコピーしてください。Windows で Project Zero の全ワークフローを Ubuntu 内で実行し、そこの AI が Windows アプリに届かない場合は、上で Docker を選んでください。',
    body: {
      windows: 'FreeLLMAPI は普通の Windows プログラムです。Microsoft Store（または下の公式 .exe）からインストールし、スタートメニューから起動し、時計近くのアイコンをクリックして Open Dashboard を選んでください。それだけです。Docker は不要、入力するアドレスもなく、ダッシュボードにユーザー名もパスワードもありません。作業中はアプリを動かしたままにしてください。',
      macos: 'FreeLLMAPI は普通の Mac アプリです。下でチップに合うファイルをダウンロードし、FreeLLMAPI をアプリケーションへドラッグし、Launchpad から起動し、右上のアイコンをクリックして Open Dashboard を選んでください。それだけです。Docker は不要、入力するアドレスもなく、ダッシュボードにユーザー名もパスワードもありません。作業中はアプリを動かしたままにしてください。',
      linux: 'FreeLLMAPI は普通の Linux アプリです。下で配布用パッケージをダウンロードし、手順どおりインストールまたは起動し、アイコンからダッシュボードを開いてください。Docker は不要で、入力するアドレスもありません。ダッシュボードにユーザー名もパスワードもありません。作業中はアプリを動かしたままにしてください。',
    },
    prepBody: 'このクイックパスに必要なのは Node.js だけです。下の確認が失敗したら nodejs.org から Node.js LTS をインストールし、新しいターミナルを開いて確認をやり直してください。Docker も WSL も不要です。',
    prepCheck: 'node、npm、npx がそれぞれバージョン番号を表示します。',
    prepFix: '「command not found」の場合：nodejs.org から Node.js LTS をインストールし、ターミナルを閉じて新しく開き、確認をやり直してください。',
    freeCheck: 'アプリのアイコンで Open Dashboard をクリックすると、ユーザー名もパスワードもなしで FreeLLMAPI ダッシュボードがブラウザに開きます。',
    freeFix: 'アイコンがない場合：スタートメニュー／Launchpad／アプリメニューから FreeLLMAPI をもう一度起動してください。Windows では時計近くの ^ をクリックすると隠れたアイコンが表示されます。チップやシステムに合わないファイルの場合は、このステップで指定された正確なファイルをダウンロードしてください。',
    connectFix: 'FreeLLMAPI アプリが動いていることを確認し、YOUR_UNIFIED_KEY を Dashboard > Keys の実際の統一キーに置き換え、コマンドは表示どおり正確にコピーしてください。他は変更しないでください。',
  },
};
