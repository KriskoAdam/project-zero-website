// German (de) translation of the PROJECT ZERO guide, UI strings and research articles.
import type { GuidePageContent } from './guide';

export const guideDe: Record<
  'hardware' | 'system' | 'security' | 'firmware' | 'jailbreak-history' | 'methods' | 'gallery' | 'glossary',
  { nav: string } & GuidePageContent
> = {
  hardware: {
    nav: 'Hardware',
    kicker: 'GUIDE / HARDWARE',
    title: 'Nintendo Switch Hardware, erklärt',
    intro:
      'Die Switch ist eine Handheld-Konsole rund um ein mobiles System-on-Chip. Die Hardware zu verstehen — den Tegra-Prozessor, Speicher, Datenspeicher, Controller und Kühlung — ist der erste Schritt, um alles zu verstehen, was die Systemsoftware darauf tut.',
    facts: [
      ['SoC', 'NVIDIA Tegra X1 (T210 / T210B01 „Mariko“)'],
      ['CPU', '4× ARM Cortex-A57, in Spielen bis ~1,02 GHz'],
      ['GPU', 'Maxwell, 256 CUDA-Kerne'],
      ['RAM', '4 GB LPDDR4'],
      ['Speicher', '32 GB eMMC (64 GB bei OLED) + microSD'],
      ['Display', '6,2″ 720p LCD (7″ OLED beim OLED-Modell)'],
      ['Akku', '4.310 mAh'],
      ['Funk', 'Wi-Fi 802.11ac, Bluetooth 4.1, NFC im rechten Joy-Con'],
    ],
    sections: [
      {
        heading: 'Das Herz: Tegra X1',
        paragraphs: [
          'Jedes Switch-Modell wird vom System-on-Chip NVIDIA Tegra X1 angetrieben. Die ursprüngliche Konsole von 2017 nutzt die Revision T210; die überarbeitete „Mariko“-Hardware (HAC-001(-01), Switch Lite und OLED) nutzt den T210B01, gefertigt in einem kleineren 16-nm-Prozess. Mariko bleibt kühler und verbraucht weniger Strom — deshalb hält das überarbeitete Modell mit einer Ladung spürbar länger durch.',
          'Im Chip sitzen vier ARM-Cortex-A57-CPU-Kerne, die Spiele und das System ausführen, sowie eine GPU der Maxwell-Architektur mit 256 CUDA-Kernen. Im Handheld-Modus taktet die GPU niedriger, um Akku zu sparen; im Dock taktet sie höher und gibt bis zu 1080p an einen Fernseher aus. Dasselbe Silizium verhält sich also wie zwei verschiedene Konsolen, je nachdem, wo es gerade steckt.',
        ],
        image: { src: '/images/tegra-chip.svg', alt: 'NVIDIA Tegra X1 Prozessorchip auf einer Leiterplatte', tag: 'SOC · T210B01', caption: 'Der Tegra X1 — CPU, GPU, Speichercontroller und Sicherheitshardware auf einem Stück Silizium.' },
      },
      {
        heading: 'Im Inneren des Siliziums',
        paragraphs: [
          'Ein Prozessor-Die ist ein Stadtplan im Miniaturformat: CPU-Kerncluster, GPU-Blöcke, Cache-Speicher, Display- und Video-Engines und die Verbindungsbusse, die Daten zwischen ihnen bewegen. Im Tegra X1 steckt außerdem dedizierte Sicherheitshardware — eine separate Security Engine, die kryptografische Operationen ausführt und Schlüssel hält, die die Haupt-CPU nutzen, aber niemals direkt auslesen kann.',
          'Diese Trennung ist für die Forschung entscheidend: Selbst die vollständige Kontrolle über den Hauptprozessor würde die in der Security Engine eingeschlossenen Schlüssel nicht automatisch offenlegen. Moderne Konsolensicherheit ist in Schichten gebaut, und das Silizium selbst ist die erste davon.',
        ],
        image: { src: '/images/chip-die.svg', alt: 'Silizium-Die eines Prozessors mit CPU- und GPU-Blöcken', tag: 'SILICON DIE', caption: 'CPU-Kerne, GPU-Cluster, Cache-Arrays und Busse — der Grundriss eines modernen SoC.' },
      },
      {
        heading: 'Speicher und Datenspeicher',
        paragraphs: [
          'Die Konsole hat 4 GB LPDDR4-RAM, geteilt zwischen CPU und GPU. Spiele, das Betriebssystem und Hintergrunddienste leben alle in diesem Raum — deshalb ist die Systemsoftware auf kleine Größe ausgelegt und Hintergrund-Applets haben strenge Speicherbudgets.',
          'Der interne Speicher besteht aus 32 GB eMMC-Flash (64 GB bei OLED), erweiterbar per microSD-Karte. Die eMMC enthält die Partitionen des Betriebssystems, installierte Spiele und Spielstände — alles verschlüsselt. Ein Spielkarten-Slot oben liest physische Cartridges mit schreibgeschützten Spieldaten und einem kleinen beschreibbaren Bereich für Update-Informationen.',
        ],
        image: { src: '/images/cartridge-microsd.svg', alt: 'Makroansicht eines Spielkarten-Slots und einer microSD-Karte neben einer Handheld-Konsole', tag: 'GAME CARD · microSD', caption: 'Physische Medien und erweiterbarer Speicher — jedes Byte, das das System von ihnen liest, wird verifiziert.' },
      },
      {
        heading: 'Die Hauptplatine',
        paragraphs: [
          'Eine einzige Hauptplatine trägt fast alles: den Tegra-SoC unter einer Metallabschirmung, LPDDR4-Speicherchips daneben, den eMMC-Speicher, Power-Management-Chips, das Wi-Fi/Bluetooth-Modul und Anschlüsse für Display, Akku, Lautsprecher und Joy-Con-Schienen.',
          'Eine Platinenkarte zu lesen ist wie eine Stadtkarte der Konsole zu lesen. Jeder Chip hat eine Aufgabe, jeder Bus ein Protokoll, und Forscher nutzen diese Karten, um zu verstehen, welche Komponente mit welcher spricht — und wo die Vertrauensgrenzen zwischen ihnen liegen.',
        ],
        image: { src: '/images/motherboard.svg', alt: 'Schematische Darstellung der Konsolen-Hauptplatine mit Prozessor, Speicher und Datenspeicherchips', tag: 'MOTHERBOARD MAP', caption: 'Prozessor, Speicher, Datenspeicher und Funkmodule auf einer einzigen Platine.' },
      },
      {
        heading: 'Joy-Con-Controller',
        paragraphs: [
          'Jeder Joy-Con ist ein kleiner Computer für sich: ein Mikrocontroller, Bluetooth-Funk, Beschleunigungssensor, Gyroskop, HD-Rumble-Vibrationsmotor und ein eigener Akku. Der rechte Joy-Con enthält zusätzlich einen NFC-Leser für amiibo und eine Infrarotkamera.',
          'Controller sprechen mit der Konsole über Bluetooth, wenn sie abgenommen sind, und über eine Kabelverbindung durch die Schienen, wenn sie angesteckt sind. Weil Controller eigenständige Geräte mit eigener Firmware sind, behandelt die Konsole ihre Eingaben als nicht vertrauenswürdige Daten, die sorgfältig geparst werden müssen.',
        ],
        image: { src: '/images/joycon-internals.svg', alt: 'Zerlegter Controller mit Leiterplatte, Analogstick, Akku und Vibrationsmotor', tag: 'JOY-CON INSIDE', caption: 'Platine, Stick, Akku und HD-Rumble-Motor — ein Controller ist ein eigenständiges Gerät.' },
      },
      {
        heading: 'Display, Kühlung und Akku',
        paragraphs: [
          'Das Standardmodell nutzt ein 6,2-Zoll-720p-LCD; das OLED-Modell ein größeres 7-Zoll-OLED-Panel. Eine Kupfer-Heatpipe und ein kleiner Lüfter führen Wärme vom Tegra-Chip ab — in einem so dünnen Gehäuse entscheidet die Thermik, wie schnell der Prozessor laufen darf.',
          'Der 4.310-mAh-Akku versorgt alles. Power-Management ist eine systemweite Verhandlung zwischen Leistung, Wärme und Akkulaufzeit, koordiniert von dedizierten Power-Chips gemeinsam mit dem Betriebssystem.',
        ],
        image: { src: '/images/cooling-system.svg', alt: 'Inneres einer Handheld-Konsole mit Kupfer-Heatpipes, Lüfter und Kühlkörper über dem Prozessor', tag: 'COOLING', caption: 'Heatpipes und ein Lüfter halten den Tegra innerhalb seines thermischen Budgets.' },
      },
      {
        heading: 'Drei Spielweisen',
        paragraphs: [
          'Handheld-, Tisch- und Dock-Modus sind nicht nur ergonomische Entscheidungen — das System verhält sich in jedem anders. Das Docken erhöht die GPU-Takte, schaltet die Videoausgabe über eine USB-C-DisplayPort-Verbindung auf HDMI und verändert das Ladeverhalten. Das Dock selbst ist größtenteils ein USB-C-Hub mit Videokonverter; die Arbeit macht die Konsole.',
        ],
        image: { src: '/images/dock-tv.svg', alt: 'Spielkonsole in einem Dock, angeschlossen an einen großen Fernseher mit rotem und blauem Leuchten', tag: 'DOCKED MODE', caption: 'Im Dock taktet derselbe Chip höher und steuert einen Fernseher mit bis zu 1080p an.' },
      },
    ],
  },
  system: {
    nav: 'System',
    kicker: 'GUIDE / HORIZON OS',
    title: 'Horizon OS: die Systemsoftware',
    intro:
      'Horizon OS ist das Betriebssystem der Switch: ein kleiner Kernel, Dutzende Systemdienste und Applets, die alles zeichnen, was du siehst. Es ist so entworfen, dass Spiele die Hardware nie direkt berühren — jede Anfrage geht durch einen Dienst, der prüft, wer da fragt.',
    facts: [
      ['Kernel', 'Mikrokernel-Stil, capability-basiert'],
      ['Dienste', 'Dutzende Sysmodule (fs, nifm, ssl, hid…)'],
      ['Home-Menü', 'Ein Applet namens qlaunch'],
      ['Spiele', 'Isolierte Prozesse, kein direkter Hardwarezugriff'],
      ['Kommunikation', 'IPC zwischen Prozessen'],
      ['Webinhalte', 'WebKit-basierte Applets (systemWeb, openWeb)'],
    ],
    sections: [
      {
        heading: 'Schichten des Systems',
        paragraphs: [
          'Stell dir Horizon OS als Stapel vor. Unten ist die Hardware. Darüber verwaltet der Kernel Speicher, Prozesse und Kommunikation. Über dem Kernel laufen Systemdienste — kleine privilegierte Programme, jedes für eine Sache zuständig: Dateien, Netzwerk, Eingaben, Audio, Konten. Oben sitzen Applets und Spiele, die nur nutzen können, was die Dienste darunter ihnen anbieten.',
          'Diese Schichtung ist die zentrale Sicherheitsidee: Ein Bug in einem Spiel soll im Spiel bleiben. Um das System zu beeinflussen, müsste er eine Dienstgrenze passieren — und jede Grenze ist ein Ort, an dem Eingaben geprüft werden können.',
        ],
        image: { src: '/images/os-layers.svg', alt: 'Diagramm der Horizon-OS-Schichten von Hardware und Kernel bis zu Diensten, Applets und Spielen', tag: 'OS LAYERS', caption: 'Hardware, Kernel, Dienste, Applets, Spiele — jede Schicht spricht nur mit der nächsten.' },
      },
      {
        heading: 'Der Kernel',
        paragraphs: [
          'Der Kernel ist der kleinste, am stärksten privilegierte Teil des Systems. Er plant Prozesse auf den vier CPU-Kernen, gibt jedem Prozess eigenen virtuellen Speicher und bewegt Nachrichten zwischen Prozessen per IPC (Inter-Process Communication). Er weiß bewusst so wenig wie möglich über Dateien, Netzwerke oder Grafik — die leben in Diensten.',
          'Ein kleiner Kernel ist eine Sicherheitsstrategie: Weniger Code mit vollen Privilegien bedeutet weniger Stellen, an denen ein einziger Bug alles kompromittiert.',
        ],
      },
      {
        heading: 'Systemdienste (Sysmodule)',
        paragraphs: [
          'Dutzende Sysmodule laufen im Hintergrund, jedes besitzt eine Domäne. Der Dateisystemdienst (fs) vermittelt jeden Speicherzugriff. Der Netzwerkdienst (nifm) verwaltet Wi-Fi. Der ssl-Dienst kümmert sich um TLS-Verbindungen und Zertifikate. Der hid-Dienst verwandelt Controller-Eingaben in Daten, die Spiele lesen können. Konto-, Audio-, Bluetooth-, NFC-, USB- und Displaydienste tun dasselbe für ihre Bereiche.',
          'Spiele öffnen Dateien oder Sockets nie direkt; sie fragen einen Dienst, und der Dienst entscheidet, ob die Anfrage für diesen Titel erlaubt ist. Forscher kartieren diese Dienste, weil sie die Türen zwischen nicht vertrauenswürdigen Inhalten und dem vertrauenswürdigen System sind.',
        ],
        bullets: [
          'fs — Dateien, Spielstände, Content-Speicher',
          'nifm / bsdsockets — Netzwerk und Wi-Fi',
          'ssl — TLS, Zertifikate, sichere Verbindungen',
          'hid — Controller, Touch, Sensoren',
          'account — Nutzer und Nintendo Account',
          'nfc / bluetooth / usb — amiibo, Controller, Peripherie',
        ],
        image: { src: '/images/service-map.svg', alt: 'Karte der Horizon-OS-Systemdienste rund um den Kernel', tag: 'SERVICE MAP', caption: 'Jedes Sysmodul besitzt eine Domäne und prüft jede Anfrage, die in sie hineinkreuzt.' },
      },
      {
        heading: 'Applets: das sichtbare System',
        paragraphs: [
          'Alles, was du außerhalb eines Spiels siehst, ist ein Applet: das Home-Menü (qlaunch), die Systemeinstellungen, das eShop-Frontend, das Album, der Controller-Kopplungsbildschirm, die Bildschirmtastatur. Applets sind eigenständige Programme mit begrenzten Privilegien, die das System bei Bedarf startet.',
          'Webinhalte laufen in speziellen WebKit-basierten Applets. Wenn die Konsole eine Captive-Portal-Anmeldeseite oder eine Webansicht in einem Spiel zeigt, ist das das openWeb- oder systemWeb-Applet, das HTML mit der NetFront-Browser-Engine (BrowserDll) rendert. Weil Webinhalte naturgemäß vom Angreifer kontrolliert sind, gehören diese Applets zu den am meisten untersuchten Teilen des Systems.',
        ],
      },
      {
        heading: 'Wie ein Spiel läuft',
        paragraphs: [
          'Wenn du ein Spiel startest, verifiziert der Loader seine Signaturen, entschlüsselt seinen Inhalt und startet es als isolierten Prozess mit einem festen Satz an Berechtigungen, die in seinen Metadaten deklariert sind. Das Spiel bekommt Speicher, CPU-Zeit und Zugriff auf bestimmte Dienste — nichts weiter. Es kann weder Spielstände eines anderen Spiels noch die Systempartitionen oder die Schlüssel lesen, die es entschlüsselt haben.',
          'Ein Spiel zu pausieren friert seinen Prozess ein, während Applets darüber laufen; die Speicherbudget-Regeln entscheiden, was gleichzeitig laufen darf. Deshalb sind manche Funktionen nicht verfügbar, solange ein anspruchsvolles Spiel pausiert ist.',
        ],
        image: { src: '/images/sandbox.svg', alt: 'Diagramm einer Spiel-Sandbox mit erlaubtem Dienstzugriff und blockiertem Hardwarezugriff', tag: 'SANDBOX', caption: 'Ein Spiel lebt in einer Sandbox: genehmigte Dienste hinein, alles andere draußen.' },
      },
    ],
  },
  security: {
    nav: 'Sicherheit & Boot',
    kicker: 'GUIDE / SICHERHEIT',
    title: 'Boot Chain und das Sicherheitsmodell',
    intro:
      'Von dem Moment an, in dem du den Power-Knopf drückst, läuft die Konsole einen Staffellauf der Verifizierung: Jede Stufe prüft die nächste, bevor sie die Kontrolle übergibt. Diese Vertrauenskette — plus Verschlüsselung, Signaturen und Sandboxing — ist es, was ein reiner Software-Jailbreak verstehen und irgendwie passieren müsste, ohne die Konsole zu öffnen.',
    facts: [
      ['Erster Code', 'BootROM im Tegra-SoC'],
      ['Vertrauensanker', 'Ins Silizium eingebrannte Schlüssel'],
      ['Code-Signierung', 'Jeder Titel und jedes Modul ist signiert'],
      ['Verschlüsselung', 'Inhalte und Speicher pro Konsole verschlüsselt'],
      ['Anti-Downgrade', 'Fuses brennen bei großen Updates durch'],
      ['Isolation', 'Sandbox und Berechtigungen pro Titel'],
    ],
    sections: [
      {
        heading: 'Die Vertrauenskette',
        paragraphs: [
          'Der allererste Code, der läuft, ist die BootROM, ab Werk in den Tegra-Chip eingebrannt. Sie lässt sich nicht ändern. Die BootROM lädt die erste Bootloader-Stufe aus dem Speicher, verifiziert ihre Signatur gegen die ins Silizium eingebrannten Schlüssel und führt sie erst dann aus. Diese Stufe verifiziert die nächste, die den Secure Monitor und den Kernel einrichtet, die ihrerseits jedes Systemmodul und jedes Spiel verifizieren.',
          'Scheitert irgendein Glied an der Verifizierung, stoppt die Kette. Deshalb funktioniert es nicht, einfach Systemdateien zu verändern: Die Konsole weigert sich, Code auszuführen, den Nintendo nicht signiert hat.',
        ],
        image: { src: '/images/boot-chain.svg', alt: 'Diagramm der Switch-Boot-Chain von der BootROM über Bootloader und Kernel bis zu den Applets', tag: 'BOOT CHAIN', caption: 'BootROM → Bootloader → Secure Monitor → Kernel → Dienste → Applets. Jeder Pfeil ist eine Signaturprüfung.' },
      },
      {
        heading: 'Schlüssel im Silizium',
        paragraphs: [
          'Jede Konsole hat einzigartige Schlüssel, die während der Fertigung in ihren Chip eingebrannt werden. Speicherverschlüsselung, Content-Entschlüsselung und Identität leiten sich alle davon ab. Die Security Engine im Tegra führt kryptografische Operationen so aus, dass die Haupt-CPU mit verschlüsselten Daten und Ergebnissen hantiert, aber nicht mit den rohen Schlüsseln selbst.',
          'Dieses Design bedeutet, dass es nutzlos ist, verschlüsselte Dateien von einer Konsole auf eine andere zu kopieren, und dass die Schlüssel einer Konsole nichts über die einer anderen verraten.',
        ],
      },
      {
        heading: 'Signierte und verschlüsselte Inhalte',
        paragraphs: [
          'Spiele und Systemkomponenten werden als signierte, verschlüsselte Pakete verteilt. Bevor irgendetwas läuft, prüft das System die Signatur (kommt das wirklich von Nintendo, unverändert?) und entschlüsselt es mit Schlüsseln, die es kontrolliert. Metadaten deklarieren, was der Titel tun darf — mit welchen Diensten er sprechen darf, wie viel Speicher er bekommt — und der Kernel setzt diese Deklaration durch.',
        ],
        bullets: [
          'Signatur: beweist Herkunft und Integrität',
          'Verschlüsselung: Inhalte sind ohne Konsolenschlüssel unlesbar',
          'Metadaten (NPDM): deklarierte Berechtigungen, vom Kernel durchgesetzt',
          'Tickets: Rechte pro Titel, die bestimmte Inhalte freischalten',
        ],
      },
      {
        heading: 'Anti-Downgrade-Fuses',
        paragraphs: [
          'Große Firmware-Updates brennen physische Fuses im Chip durch — einen Einwegzähler. Der Bootloader vergleicht die Fuse-Anzahl mit der Firmware-Version und weigert sich, ältere Systemsoftware zu booten. Das verhindert das Zurückrollen auf eine Version mit einer bekannten, bereits behobenen Schwachstelle.',
          'Fuses sind ein gutes Beispiel für hardware-erzwungene Regeln: Keine Software-Einstellung kann sie wieder heilen.',
        ],
      },
      {
        heading: 'Wo das Modell auf die Probe gestellt wird',
        paragraphs: [
          'Keine Schicht wird isoliert untersucht. Forscher schauen auf die Nähte: Parser, die nicht vertrauenswürdige Daten verarbeiten (Webseiten, Bilder, amiibo, Bluetooth, USB, Netzwerkprotokolle), Dienste, die Anfragen von weniger privilegiertem Code annehmen, und Update-Mechanismen, die das System selbst ersetzen.',
          'PROJECT ZERO untersucht diese Oberflächen mit öffentlichen Informationen und beweisorientierten Methoden. Das Ziel ist Verständnis — ein demonstrierter, reproduzierbarer Fund ist mehr wert als hundert Spekulationen.',
        ],
      },
    ],
  },
  firmware: {
    nav: 'Firmware',
    kicker: 'GUIDE / FIRMWARE',
    title: 'Firmware-Versionen und Updates',
    intro:
      'Seit 2017 ist die Systemsoftware der Switch von Version 1.0.0 bis zur 23.x-Serie gewachsen. Jedes Update ersetzt signierte Systemkomponenten, behebt Bugs — darunter Sicherheitsbugs — und brennt manchmal Anti-Downgrade-Fuses durch. Versionen zu vergleichen ist eines der mächtigsten Forschungswerkzeuge überhaupt.',
    facts: [
      ['Erste Version', '1.0.0 (März 2017)'],
      ['Aktuelle Serie', '23.x'],
      ['Update-Quelle', 'Signierte Pakete von Nintendo-Servern oder Spielkarten'],
      ['Verifizierung', 'Signaturen werden vor der Installation geprüft'],
      ['Rollback', 'Durch Anti-Downgrade-Fuses blockiert'],
      ['Forschungswert', 'Diffs zeigen, was sich geändert hat — und was behoben wurde'],
    ],
    sections: [
      {
        heading: 'Wie ein Update funktioniert',
        paragraphs: [
          'Die Konsole lädt ein Update-Paket herunter, verifiziert seine Signaturen und installiert die neuen Systemkomponenten. Weil jede Komponente signiert ist, wird ein manipuliertes Update abgelehnt, bevor es laufen kann. Nach der Installation startet die Konsole in die neue Version neu; hat das Update die Fuse-Anzahl erhöht, booten ältere Versionen nicht mehr.',
          'Auch Spielkarten können System-Updates tragen, sodass eine Konsole, die nie online geht, trotzdem von einem neuen Spiel aktualisiert werden kann, das neuere Firmware verlangt.',
        ],
        image: { src: '/images/update-flow.svg', alt: 'Diagramm des Firmware-Update-Ablaufs von Download und Verifizierung bis Installation und Neustart', tag: 'UPDATE FLOW', caption: 'Herunterladen → verifizieren → installieren → neu starten. Signaturen bewachen jeden Schritt.' },
      },
      {
        heading: 'Was sich zwischen Versionen ändert',
        paragraphs: [
          'Die meisten Updates beschreibt Nintendo nur als „allgemeine Verbesserungen der Systemstabilität“. Unter diesem Satz kann sich alles verbergen: neue Funktionen, Performance-Arbeit, eine aktualisierte Browser-Engine, aufgefrischte Zertifikate — und Sicherheitsfixes, die nie im Detail angekündigt werden.',
          'Forscher vergleichen Versionen deshalb Komponente für Komponente: welche Systemmodule sich geändert haben, welche Funktionen neu geschrieben wurden, welche Prüfungen hinzukamen. Eine geänderte Komponente ist ein Wegweiser zu der Stelle, an der Nintendo etwas gefunden hat, das sich zu beheben lohnte.',
        ],
        image: { src: '/images/firmware-timeline.svg', alt: 'Zeitleiste der Horizon-OS-Firmware-Versionen von 1.0.0 bis 23.6.0', tag: 'HORIZON OS', caption: 'Von 1.0.0 bis zur 23.x-Serie — ein Jahrzehnt Systementwicklung.' },
      },
      {
        heading: 'Warum die Version für die Forschung zählt',
        paragraphs: [
          'Ein Fund auf einer Firmware-Version sagt automatisch nichts über eine andere aus. Eine Schwachstelle kann behoben, verschoben oder durch Änderungen anderswo unerreichbar gemacht worden sein. Deshalb hält PROJECT ZERO für jede Beobachtung das exakte Konsolenmodell und die Firmware fest und überträgt Ergebnisse nie ohne passende Belege zwischen Versionen.',
          'Deshalb ist auch die neueste Firmware das ehrliche Ziel: Ein reiner Software-Weg, der nur auf einer alten, nicht mehr erhältlichen Version funktioniert, hilft fast niemandem, der heute eine Mariko-Konsole besitzt.',
        ],
      },
      {
        heading: 'Zertifikate und Online-Dienste',
        paragraphs: [
          'Updates pflegen auch die Vertrauensinfrastruktur: TLS-Zertifikatspeicher, Blocklisten und die Zugangsdaten, mit denen die Konsole mit Nintendos Servern spricht. Der ssl-Dienst und seine Datendateien ändern sich leise zwischen Versionen, und sie aktuell zu halten ist Teil davon, das ganze System vertrauenswürdig zu halten.',
        ],
        image: { src: '/images/wireless-module.svg', alt: 'Wi-Fi- und Bluetooth-Modul mit Antennen auf einer Hauptplatine, blaues Signalleuchten', tag: 'WIRELESS', caption: 'Online-Dienste, Updates und Controller kommen alle über Funkmodule, denen das System nicht blind vertrauen darf.' },
      },
    ],
  },
  'jailbreak-history': {
    nav: 'Jailbreak-Geschichte',
    kicker: 'GUIDE / GESCHICHTE',
    title: 'Warum Mariko noch immer auf einen reinen Software-Jailbreak wartet',
    intro:
      'Auf der ursprünglichen Switch machte ein berühmter BootROM-Fehler einen reinen Software-Jailbreak möglich. Nintendo behob diesen Fehler in der Hardware — und für Mariko und jedes neuere Modell ist der einzige bekannte Jailbreak-Weg seit Jahren ein Modchip: die Konsole öffnen und zusätzliche Hardware einlöten. PROJECT ZERO existiert, um die fehlende Alternative zu suchen: einen Weg, der rein softwarebasiert ist — kein Chip, kein Löten, kein Öffnen der Konsole.',
    facts: [
      ['2018', 'Fusée Gelée: BootROM-Fehler bei den ursprünglichen Erista-Geräten'],
      ['2018–2019', 'Gepatchte Geräte, dann die Mariko-Revision (T210B01)'],
      ['Seitdem', 'Modchips sind der einzige bekannte Weg auf Mariko'],
      ['Modchip heißt', 'Konsole öffnen, löten, zusätzliche Hardware'],
      ['Nur Software heißt', 'Kein Chip, kein Löten, Konsole bleibt geschlossen'],
      ['Die Mission', 'Den reinen Software-Weg für Mariko finden'],
    ],
    sections: [
      {
        heading: 'Die Erista-Ära: Fusée Gelée',
        paragraphs: [
          '2018 legten Forscher Fusée Gelée offen, einen Fehler im USB-Recovery-Modus der Tegra-X1-BootROM. Auf den ursprünglichen „Erista“-Konsolen erlaubte er es, unsignierten Code sehr früh im Boot auszuführen, bevor die Vertrauenskette ihn stoppen konnte — und weil der Fehler in der unveränderlichen BootROM lebte, konnte Nintendo ihn bei bereits verkauften Geräten nicht per Software-Update beheben.',
          'Dieser eine Hardwarefehler definierte Switch-Homebrew für Jahre: ein Kabel, eine Payload, und die Konsole war offen. Er zeigte Nintendo zugleich genau, wo das schwächste Glied gewesen war.',
        ],
      },
      {
        heading: 'Nintendos Antwort: gepatchte Geräte und Mariko',
        paragraphs: [
          'Nintendo lieferte zuerst Geräte mit behobenem BootROM-Fehler aus und ersetzte dann den Chip selbst: Die Revision T210B01 „Mariko“ schloss das Recovery-Modus-Loch im Silizium und zog den Boot-Prozess enger. Jede Switch Lite, OLED und jedes überarbeitete Standardmodell seitdem steht auf diesem gehärteten Fundament.',
          'Mit geschlossener BootROM-Tür funktioniert die Vertrauenskette wie entworfen: Nur signierter Code läuft, Fuses blockieren Downgrades, und die Sandbox hält. Der einfache Software-Weg existiert schlicht nicht mehr.',
        ],
        image: { src: '/images/exploded-view.svg', alt: 'Explosionsansicht einer Handheld-Konsole, in Schichten zerlegt', tag: 'MARIKO HARDWARE', caption: 'Mariko schloss das BootROM-Loch im Silizium — die Korrektur ist physisch, kein Patch.' },
      },
      {
        heading: 'Die Modchip-Jahre',
        paragraphs: [
          'Für Mariko und neuere Konsolen ist der einzige bekannte Jailbreak-Weg ein Modchip: eine kleine Zusatzplatine, die in die Konsole eingelötet wird und auf Hardware-Ebene in den Boot-Prozess eingreift, typischerweise indem sie den Prozessor in einem präzisen Moment glitcht. Es funktioniert, aber es heißt: Konsole öffnen, feines Löten, Zusatzkosten, Beschädigungsrisiko und erloschene Garantie.',
          'Für die meisten Besitzer ist das ein harter Stopp. Eine Konsole, die du nicht öffnen kannst — oder nicht riskieren willst — bleibt verschlossen, egal wie viel legitime Homebrew, Erhaltung oder Forschung du auf deinem eigenen Gerät betreiben willst.',
        ],
      },
      {
        heading: 'Was „nur Software“ bedeuten würde',
        paragraphs: [
          'Ein reiner Software-Jailbreak braucht keinen Chip und kein Löten. Er würde bei etwas beginnen, das die Konsole bereits akzeptiert — einer Webseite, einem Netzwerkdienst, einer Mediendatei, einem System-Applet — und dokumentierte Schwachstellen aneinanderketten, bis unsignierter Code laufen kann. Die Konsole bleibt geschlossen; der Weg sind Daten, keine Hardware.',
          'Genau darauf arbeitet PROJECT ZERO hin. Wir untersuchen das System Schicht für Schicht, veröffentlichen unsere Belege und drücken weiter auf die Nähte — die Parser, Dienste und Applets, an denen nicht vertrauenswürdige Daten auf vertrauenswürdigen Code treffen.',
        ],
        bullets: [
          'Kein Modchip, kein Löten, kein Öffnen der Konsole',
          'Beginnt bei Inhalten, die das Stock-System bereits verarbeitet',
          'Muss Vertrauenskette, Sandbox und Updates überstehen',
          'Das Ziel, das jedes unserer Experimente antreibt',
        ],
      },
    ],
  },
  methods: {
    nav: 'Methoden',
    kicker: 'GUIDE / FORSCHUNGSMETHODEN',
    title: 'Wie die Forschung funktioniert',
    intro:
      'Sicherheitsforschung ist größtenteils systematisch gemachte Geduld: das System kartieren, eine Hypothese bilden, sie sorgfältig testen und genau aufschreiben, was passiert ist. Das sind die Methoden, mit denen PROJECT ZERO Mariko untersucht — alles aus öffentlichen Informationen und auf unseren eigenen Geräten.',
    facts: [
      ['Ansatz', 'Belege zuerst, reproduzierbare Methoden'],
      ['Quellen', 'Öffentliche Dokumentation, eigene Konsolen, eigene Analyse'],
      ['Werkzeuge', 'Statische Analyse, Versions-Diffing, sorgfältiges Testen'],
      ['Aufzeichnung', 'Modell + Firmware bei jeder Beobachtung notiert'],
      ['Teilen', 'Funde auf GitHub und Discord dokumentiert'],
    ],
    sections: [
      {
        heading: 'Kartieren vor dem Anfassen',
        paragraphs: [
          'Bevor wir irgendetwas testen, kartieren wir. Welche Systemmodule existieren, welche Dienste sie anbieten, welche Applets welche Arten von Inhalten parsen, was sich in der neuesten Firmware geändert hat. Eine gute Karte verwandelt ein riesiges System in eine Liste konkreter Fragen — und zeigt, wo nicht vertrauenswürdige Daten in vertrauenswürdigen Code hinüberkreuzen.',
        ],
        image: { src: '/images/hardware-blocks.svg', alt: 'Blockdiagramm der Konsolen-Hardwarekomponenten und ihrer Verbindungen', tag: 'HARDWARE BLOCKS', caption: 'Jede Komponente und Verbindung, kartiert vor jedem Experiment.' },
      },
      {
        heading: 'Statische Analyse und Versions-Diffing',
        paragraphs: [
          'Statische Analyse heißt, kompilierten Code zu lesen, ohne ihn auszuführen: Funktionen zu verfolgen, zu prüfen, wie Eingabelängen validiert werden, nachzuvollziehen, wohin Daten von einer Webseite oder einer Datei gelangen können. Zwei Firmware-Versionen Seite an Seite zu vergleichen hebt genau hervor, was Nintendo geändert hat — oft das informativste verfügbare Signal.',
          'KI-Werkzeuge helfen uns, schneller zu lesen und besser zu dokumentieren, aber jede Behauptung wird von einem Menschen am tatsächlichen Code verifiziert. Geschwindigkeit ist nützlich; unverifizierte Gewissheit ist es nicht.',
        ],
      },
      {
        heading: 'Sorgfältiges dynamisches Testen',
        paragraphs: [
          'Hypothesen, die das statische Lesen überstehen, testen wir auf unseren eigenen Konsolen mit kontrollierten Eingaben: präparierte Webinhalte im Browser-Applet, ungewöhnliche Netzwerkantworten, Grenzfall-Mediendateien. Wir halten Konsolenmodell, Firmware, exakte Schritte und beobachtetes Verhalten fest — einschließlich der vielen Male, in denen die Antwort schlicht „nichts ist passiert“ lautet.',
          'Ein Absturz ist ein Datenpunkt, keine Trophäe. Er sagt uns, dass ein Parser einen Zustand erreicht hat, den seine Autoren nicht beabsichtigt hatten, und die Arbeit besteht darin, genau zu verstehen, warum.',
        ],
        image: { src: '/images/display-panel.svg', alt: 'Makrodetail eines Handheld-Konsolen-LCD-Displays und seiner Pixelschichten', tag: 'DISPLAY', caption: 'Was der Bildschirm zeigt, ist der letzte Schritt einer langen Kette — wir verfolgen die ganze Kette.' },
      },
      {
        heading: 'Beweisstandards',
        paragraphs: [
          'Jede Beobachtung wird nach Stärke gekennzeichnet: bestätigt, beobachtet, abgeleitet, Hypothese, nicht getestet, widerlegt. Ergebnisse werden nie ohne passende Belege zwischen Firmware-Versionen oder Konsolenmodellen übertragen. Auch negative Ergebnisse werden festgehalten, damit niemand Sackgassen wiederholt.',
        ],
        bullets: [
          'Exaktes Modell und exakte Firmware für jedes Ergebnis',
          'Schritte, die jedes Teammitglied wiederholen kann',
          'Logs und Screenshots an den Behauptungen angehängt',
          'Hypothesen klar von Funden getrennt',
        ],
      },
      {
        heading: 'Community-Forschung',
        paragraphs: [
          'PROJECT ZERO wird von der Community getragen: Menschen mit verschiedenen Konsolen, Firmware-Versionen und Fähigkeiten testen dieselben Fragen aus unterschiedlichen Blickwinkeln. Die Koordination läuft auf Discord, die Dokumentation auf GitHub. Wenn du helfen willst zu kartieren, zu testen oder zu dokumentieren, ist genau dort der Anfang.',
        ],
      },
    ],
  },
  gallery: {
    nav: 'Galerie',
    kicker: 'GUIDE / GALERIE',
    title: 'Im Inneren von Mariko: visuelle Galerie',
    intro:
      'Originale Renderings, Diagramme und Schematiken der Hardware und des Systems, die wir untersuchen — vom Silizium-Die bis zur Boot Chain. Jedes Bild auf dieser Seite wurde für PROJECT ZERO erstellt.',
    facts: [
      ['Grafiken', 'Originale Renderings und Diagramme'],
      ['Motive', 'Chip, Platine, Controller, Systemschichten'],
      ['Diagramme', 'Boot Chain, Dienste, Sandbox, Updates'],
    ],
    sections: [
      {
        heading: 'Die Konsole',
        paragraphs: ['Die Zielplattform in ihren drei Modi und die Schichten, aus denen sie aufgebaut ist.'],
        image: { src: '/images/switch-hero.svg', alt: 'Nintendo Switch Konsole mit neonroten und blauen Joy-Con-Controllern', tag: 'MARIKO · HAC-001(-01)', caption: 'Die Mariko-Konsole — die Plattform, auf die sich diese Forschung konzentriert.' },
      },
      {
        heading: 'Strom und Anschlüsse',
        paragraphs: ['Akku, Power-Management und die USB-C-Verbindung, die lädt, dockt und mit Zubehör spricht.'],
        image: { src: '/images/battery-power.svg', alt: 'Lithium-Akku und Stromschaltungen im Inneren einer Handheld-Konsole', tag: 'BATTERY', caption: '4.310 mAh und die Schaltungen, die Strom, Wärme und Leistung verhandeln.' },
      },
      {
        heading: 'Verbindungspunkte',
        paragraphs: ['USB-C trägt Laden, Video und Daten. Jeder Anschluss ist zugleich eine Schnittstelle, die das System defensiv parsen muss.'],
        image: { src: '/images/usb-c-port.svg', alt: 'Makroansicht eines USB-C-Anschlusses und der Dock-Kontakte an einer Konsole', tag: 'USB-C', caption: 'Ein Anschluss für Strom, Video und Daten — und hinter jeder Rolle ein Parser.' },
      },
    ],
  },
  glossary: {
    nav: 'Glossar',
    kicker: 'GUIDE / GLOSSAR',
    title: 'Glossar: die Sprache des Systems',
    intro:
      'BootROM, Sysmodul, Applet, Fuse, Sandbox — das Vokabular der Switch-Forschung, in einfachen Worten erklärt.',
    facts: [
      ['Begriffe', 'Grundlagen zu Hardware, System und Sicherheit'],
      ['Publikum', 'Neugierige Leser, neue Forscher'],
    ],
    sections: [
      {
        heading: 'Hardware-Begriffe',
        paragraphs: ['Das physische Fundament, auf dem alles andere steht.'],
        bullets: [
          'SoC — System-on-Chip: CPU, GPU und Controller auf einem Stück Silizium (Tegra X1).',
          'Erista / Mariko — die ursprüngliche T210-Chiprevision und ihr gehärteter T210B01-Nachfolger.',
          'BootROM — unveränderlicher erster Code im Chip; startet die Vertrauenskette.',
          'Fuse — ein physischer Einwegzähler im Chip; blockiert Firmware-Downgrades.',
          'eMMC — der interne Flash-Speicher mit System, Spielen und Spielständen.',
          'HD Rumble — das Joy-Con-Vibrationssystem mit feinem, texturiertem Feedback.',
        ],
      },
      {
        heading: 'System-Begriffe',
        paragraphs: ['Wie Horizon OS Software organisiert.'],
        bullets: [
          'Kernel — der kleine privilegierte Kern, der Speicher, Prozesse und IPC verwaltet.',
          'Sysmodul — ein Hintergrund-Systemdienst, der eine Domäne besitzt (Dateien, Netzwerk, Eingaben…).',
          'Applet — ein Systemprogramm mit begrenzten Privilegien: Home-Menü, Einstellungen, Webansichten.',
          'IPC — Inter-Process Communication; so fragen Spiele Dienste nach Dingen.',
          'Titel — jedes installierte Programm: ein Spiel, ein Applet oder eine Systemkomponente.',
          'NPDM — Metadaten, die deklarieren, was ein Titel tun darf.',
        ],
      },
      {
        heading: 'Sicherheits-Begriffe',
        paragraphs: ['Die Konzepte hinter der verschlossenen Tür — und die Suche nach einem Software-Schlüssel.'],
        bullets: [
          'Vertrauenskette — jede Boot-Stufe verifiziert die nächste, bevor sie sie ausführt.',
          'Code-Signierung — kryptografischer Beweis, dass Software echt und unverändert ist.',
          'Sandbox — Isolation, die einen Titel innerhalb seiner deklarierten Berechtigungen hält.',
          'Modchip — zusätzliche Hardware, in die Konsole eingelötet, um in den Boot einzugreifen.',
          'Reiner Software-Jailbreak — unsignierten Code allein über Software-Schwachstellen ausführen, Konsole ungeöffnet.',
          'Payload — Code, der zur Ausführung in einer frühen, privilegierten Stufe geliefert wird (Erista-Ära).',
          'Parser — Code, der strukturierte Eingaben interpretiert; ein klassischer Ort für Bugs.',
          'Firmware-Diffing — Versionen vergleichen, um genau zu sehen, was sich geändert hat.',
        ],
      },
    ],
  },
};

export const uiDe = {
  continueGuide: 'WEITER IM GUIDE',
  backToProjectZero: 'Zurück zu PROJECT ZERO',
  footerDisclaimer:
    'PROJECT ZERO ist ein unabhängiges Forschungsprojekt, das auf einen reinen Software-Jailbreak für Nintendo Switch Mariko hinarbeitet — kein Modchip, kein Löten, kein Öffnen der Konsole.',
  independentResearch: 'Unabhängige Sicherheitsforschung',
  galleryCaptions: [
    'Die Mariko-Konsole',
    'NVIDIA Tegra X1 Chip',
    'Im Inneren des Siliziums',
    'Konsole Schicht für Schicht',
    'Hauptplatinen-Karte',
    'Hardware-Blockdiagramm',
    'Im Inneren eines Joy-Con',
    'Drei Spielweisen',
    'An einen Fernseher gedockt',
    'Heatpipes und Lüfter',
    'Display-Schichten',
    'Akku und Stromschaltungen',
    'Wi-Fi- / Bluetooth-Modul',
    'Spielkarte und microSD',
    'USB-C und Dock-Kontakte',
    'Diagramm der Vertrauenskette',
    'Betriebssystem-Schichten',
    'Karte der Systemdienste',
    'Modell der Titel-Sandbox',
    'Ablauf des Firmware-Updates',
    'Firmware-Zeitleiste',
  ],
  researchNotesKicker: 'PROJECT ZERO / FORSCHUNGSNOTIZEN',
  updatedPrefix: 'Unabhängige Forschung · Aktualisiert',
  continueReading: 'WEITERLESEN',
  readResearchNote: 'Forschungsnotiz lesen',
  home: {
    hwKicker: 'HARDWARE / IM INNEREN VON MARIKO',
    hwTitle: 'Im Inneren der Konsole: Chip, Platine, Schichten',
    hwLead:
      'Originale Visualisierungen der Hardware, die wir untersuchen — vom NVIDIA-Tegra-Chip und seinem Silizium-Inneren bis zur Konsole, Schicht für Schicht zerlegt.',
    tegraCaption: 'Das Herz der Mariko-Konsole — die Revision T210B01, auf die sich diese Forschung konzentriert.',
    siliconTitle: 'Im Inneren des Siliziums',
    siliconCaption: 'Das Prozessor-Innere: CPU-Kerne, GPU-Cluster, Cache-Arrays und Verbindungsbusse.',
    threeModesTitle: 'Drei Spielweisen',
    threeModesCaption: 'Handheld, Tisch und Dock — jeder Modus verändert, wie sich das System verhält.',
    explodedTitle: 'Die Konsole, Schicht für Schicht',
    explodedCaption: 'Display, Hauptplatine, Akku und Gehäuse — jede Schicht ist ihre eigene Forschungsoberfläche.',
    motherboardTitle: 'Hauptplatinen-Karte',
    motherboardCaption: 'Prozessor, LPDDR4-Speicher, eMMC-Datenspeicher und Funkmodule auf einer einzigen Platine.',
    timelineTitle: 'Firmware-Zeitleiste',
    timelineCaption: 'Von 1.0.0 bis 23.6.0 — Versionen zu vergleichen zeigt, was sich wirklich geändert hat.',
    switchCaption: 'Die Zielplattform der PROJECT-ZERO-Forschung.',
    guideKickerSuffix: 'DAS GANZE SYSTEM',
    guideTitle: 'Die ganze Switch verstehen: Hardware, System, Sicherheit',
    guideLead:
      'Ein vollständiger Guide dazu, wie die Konsole funktioniert — vom Silizium und der Boot Chain über Horizon OS und seine Dienste bis zur Geschichte des Jailbreaks und der Frage, warum Mariko noch immer auf einen reinen Software-Weg ohne Modchip wartet.',
    researchKicker: 'FORSCHUNGSBIBLIOTHEK / TECHNISCHE GUIDES',
    researchTitle: 'Sicherheitsforschung zur Nintendo Switch Mariko entdecken',
    researchLead:
      'Lies fokussierte Forschungsnotizen zum Mariko-Sicherheitsumfang, zur Firmware-Analyse und zu den Methoden von PROJECT ZERO. Jede Seite trennt dokumentierte Beobachtungen von offenen Hypothesen.',
    card1Title: 'Sicherheitsforschung zur Nintendo Switch Mariko',
    card1Text: 'Forschungsziele, Umfang, Methodik, Beweisstandards und der aktuelle Projektstatus.',
    card1Link: 'Forschungsüberblick lesen',
    card2Title: 'Mariko-Sicherheitsarchitektur',
    card2Text: 'Hardware-Umfang, Plattformunterschiede und die Grenzen der Übertragung älterer Switch-Funde auf Mariko.',
    card2Link: 'Mariko-Sicherheit entdecken',
    card3Title: 'Firmware- & BrowserDll-Analyse',
    card3Text: 'Komponenten-Kartierung, WebKit-Forschung, Versionsvergleiche und Belege aus statischer Analyse.',
    card3Link: 'Firmware-Analyse lesen',
    altTegra: 'NVIDIA Tegra X1 Prozessorchip auf einer Leiterplatte',
    altSilicon: 'Silizium-Die eines Prozessorchips mit CPU- und GPU-Blöcken',
    altJoycon: 'Illustration roter und blauer Joy-Con-Controller neben einer gedockten Konsole',
    altExploded: 'Explosionsansicht einer Handheld-Konsole, zerlegt in Display-, Hauptplatinen-, Akku- und Gehäuseschichten',
    altMotherboard: 'Schematische Darstellung der Konsolen-Hauptplatine mit Prozessor, Speicher und Datenspeicherchips',
    altTimeline: 'Zeitleiste der Horizon-OS-Firmware-Versionen von 1.0.0 bis 23.6.0',
    altSwitch: 'Nintendo Switch Konsole mit neonroten und blauen Joy-Con-Controllern',
  },
  supportNote:
    'Deine Beiträge finanzieren die Forschung direkt — KI-Abonnements, Tokens und Werkzeuge auf dem Weg zu einem reinen Software-Jailbreak für Mariko.',
};

export const researchDe: Record<
  'research' | 'mariko-security' | 'firmware-analysis',
  {
    metaTitle: string;
    metaDescription: string;
    ogTitle: string;
    ogDescription: string;
    title: string;
    description: string;
    sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  }
> = {
  research: {
    metaTitle: 'Sicherheitsforschung zur Nintendo Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Entdecke die unabhängige Forschung von PROJECT ZERO zur Sicherheit der Nintendo Switch Mariko, Firmware-Analyse, Browser-Komponenten, Reverse Engineering und beweisbasierter Untersuchung.',
    ogTitle: 'Sicherheitsforschung zur Nintendo Switch Mariko',
    ogDescription: 'Unabhängige, beweisorientierte Forschung zur Sicherheit der Nintendo Switch Mariko.',
    title: 'Sicherheitsforschung zur Nintendo Switch Mariko',
    description:
      'PROJECT ZERO ist ein unabhängiges, community-getragenes Vorhaben, die Sicherheitsarchitektur der serienmäßigen Nintendo Switch V2 / Mariko-Plattform zu untersuchen. Diese Seite erklärt Forschungsumfang, Methoden, Beweisstandards und aktuelle Grenzen.',
    sections: [
      {
        heading: 'Was diese Forschung feststellen will',
        paragraphs: [
          'Das Projekt arbeitet auf unsignierten nativen Code und Homebrew auf einem serienmäßigen Nintendo Switch V2 / Mariko-System über einen reinen Software-Weg hin, ohne Modchip oder Hardware-Modifikation.',
          'Die exakte Hardware-Identität des physischen Ziels wurde nicht unabhängig verifiziert. Firmware-Versionsangaben werden nach ihrer Belegquelle behandelt, statt als kryptografische Attestierung angenommen zu werden.',
        ],
      },
      {
        heading: 'Forschungsbereiche',
        paragraphs: [
          'Die Arbeit umfasste öffentliche Browser- und Applet-Metadaten, die Analyse von BrowserDll- und openWeb-Artefakten, USB/MTP-Verhalten, Werkzeuge zur Binärinspektion, öffentliche Exploit-Behauptungen und synthetisches differentielles Testen. Jeder Bereich hat unterschiedliche Beweisgrenzen.',
        ],
        bullets: [
          'Analyse von Browser- und WebKit-Komponenten, einschließlich TLS-, Zertifikat- und CRL-Verhalten.',
          'Firmware-Versionsvergleich und statische Inspektion bereitgestellter Artefakte.',
          'Prüfung der Angriffsfläche von Applets, Diensten und IPC.',
          'Host-seitige Parser, Disassembly-Werkzeuge und reproduzierbare Test-Fixtures.',
          'Prüfung öffentlicher Schwachstellen-Behauptungen gegen den exakten Hardware- und Firmware-Umfang.',
        ],
      },
      {
        heading: 'Wie Funde bewertet werden',
        paragraphs: [
          'Ein Code-Muster oder ein verdächtiges Ergebnis statischer Analyse ist nicht automatisch eine Schwachstelle. Das Team unterscheidet Quell-Metadaten, statische Beobachtungen, reproduzierbare host-seitige Tests, Beobachtungen an der physischen Konsole, Laufzeit-Erreichbarkeit und eine vollständige Exploit-Kette.',
          'Synthetische Test-Fixtures validieren nur Forschungswerkzeuge. Sie sind kein Beleg für einen Defekt in Horizon OS. Öffentliche Behauptungen, die andere Switch-Revisionen oder Firmware-Versionen betreffen, werden nicht als auf Mariko anwendbar angenommen.',
        ],
      },
      {
        heading: 'Aktueller Forschungsstand',
        paragraphs: [
          'Die neueste konsolidierte Forschungszusammenfassung vom 16. Dezember 2026 berichtet, dass PROJECT ZERO keine reproduzierbare Schwachstelle, kein Exploit-Primitiv, keine Privilegienerweiterung, keinen Kernel-Exploit und keine vollständige Kette vom Stock-System zur Homebrew auf der Zielkonfiguration Mariko / HOS 23.0.1 demonstriert hat.',
          'Ein bedingtes statisches Muster eines Allokationsfehlers, das in bereitgestelltem BrowserDll-Material identifiziert wurde, bleibt ein Ansatzpunkt: Seitenbezogene Erreichbarkeit und Laufzeit-Auswirkung sind nicht festgestellt. Auch Zertifikat-/CRL-Pfade und manches IPC-Verhalten erfordern weitere Validierung.',
        ],
      },
      {
        heading: 'Verantwortungsvolle und reproduzierbare Forschung',
        paragraphs: [
          'Das Projekt priorisiert dokumentierte Belege, begrenzte Behauptungen, wiederholbare host-seitige Tests und klare Aussagen zur Unsicherheit. Öffentliche Materialien vermeiden es, Hypothesen als bestätigte Schwachstellen darzustellen, und veröffentlichen keine privaten Konsolen-Captures oder proprietären Firmware-Artefakte.',
          'Das Forschungs-Repository pflegt die detaillierte maßgebliche Zusammenfassung, konsolidierte Berichte, Testcode und bereinigte Belege. Den neuesten Stand und Hinweise zur Mitwirkung findest du im Projekt-Repository.',
        ],
      },
    ],
  },
  'mariko-security': {
    metaTitle: 'Sicherheitsarchitektur der Nintendo Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Ein beweisorientierter Überblick über die Sicherheitsforschung zur Nintendo Switch Mariko: Hardware-Umfang, Boot-Chain-Kontext, Firmware-Komponenten und warum Erista-Funde nicht automatisch gelten.',
    ogTitle: 'Sicherheitsarchitektur der Nintendo Switch Mariko',
    ogDescription: 'Umfang und Grenzen unabhängiger Mariko-Sicherheitsforschung verstehen.',
    title: 'Sicherheitsarchitektur der Nintendo Switch Mariko',
    description:
      'Ein forschungsorientierter Überblick über den Sicherheitsumfang der Nintendo Switch Mariko, Hardware- und Firmware-Unterschiede und die Belege, die nötig sind, um einen Software-Sicherheitsfund zu untermauern.',
    sections: [
      {
        heading: 'Worauf bezieht sich Mariko?',
        paragraphs: [
          'Mariko ist der Plattformname, der üblicherweise mit späteren Hardware-Revisionen der Nintendo Switch verbunden wird, einschließlich des V2-Modells. Sicherheitsforschung muss dieses Ziel von der ursprünglichen Erista-basierten Switch V1, Switch Lite, OLED und Switch 2 unterscheiden. Ein Ergebnis auf einer Hardware-Familie ist nicht automatisch auf eine andere übertragbar.',
          'Beim physischen Ziel von PROJECT ZERO ist das Modell vom Besitzer als Switch V2 / Mariko beschrieben. Die exakte Silizium-Identität wurde nicht unabhängig attestiert, daher bewahrt das Projekt diese Einschränkung in seinen Berichten.',
        ],
      },
      {
        heading: 'Warum der Hardware-Umfang zählt',
        paragraphs: [
          'Boot Chain, Mitigations, Systemkomponenten und Schwachstellen-Voraussetzungen können sich zwischen Hardware-Revisionen unterscheiden. Historische Schwachstellen, die ungepatchte Erista-Systeme betreffen, können nicht als Beleg für einen funktionierenden Weg auf gepatchter Mariko-Hardware behandelt werden.',
          'Eine glaubwürdige Behauptung muss die exakte Gerätefamilie, den Firmware-Build, die betroffene Komponente, die Voraussetzungen und eine wiederholbare Demonstration benennen.',
        ],
      },
      {
        heading: 'Forschungsziel: nur Software',
        paragraphs: [
          'Das Projekt untersucht, ob ein serienmäßiges System unsignierten nativen Code ohne Modchip oder physische Modifikation erreichen könnte. Das erfordert mehr als einen Browser-Absturz oder einen verdächtigen Code-Pfad: Eine Kette bräuchte einen demonstrierten initialen Einstiegspunkt und die nötige Progression zum beabsichtigten Privileg- und Ausführungskontext.',
          'Diese Kette zu bauen ist die Kernmission von PROJECT ZERO: ein reiner Software-Weg für Mariko, ohne Modchip und ohne Hardware-Modifikation.',
        ],
      },
      {
        heading: 'Beweisgrenzen',
        paragraphs: [
          'USB-Enumeration, standardmäßige schreibgeschützte MTP-Metadaten, öffentliche Titel-Metadaten, statische Binärinspektion und synthetische Testergebnisse stellen jeweils nur fest, was direkt beobachtet wurde. Zum Beispiel beweist eine in Metadaten aufgeführte Dienstberechtigung nicht, dass der Dienst aufgerufen wird oder dass er ein ausnutzbares Primitiv offenlegt.',
          'Das Projekt hält Unsicherheit explizit fest und trennt Beobachtungen an der physischen Konsole von der Analyse bereitgestellter Firmware-Artefakte und Metadaten Dritter.',
        ],
      },
    ],
  },
  'firmware-analysis': {
    metaTitle: 'Analyse der Nintendo Switch Firmware & BrowserDll | PROJECT ZERO',
    metaDescription:
      'Wie PROJECT ZERO Nintendo-Switch-Firmware-Metadaten, BrowserDll, openWeb, WebKit-Komponenten, Zertifikatsbehandlung und Belege aus statischer Analyse untersucht.',
    ogTitle: 'Analyse der Nintendo Switch Firmware & BrowserDll',
    ogDescription: 'Methoden und Beweisgrenzen in unabhängiger Switch-Firmware-Forschung.',
    title: 'Analyse der Nintendo Switch Firmware und BrowserDll',
    description:
      'Eine technische Einführung in den Firmware-Forschungsablauf von PROJECT ZERO, einschließlich Komponenten-Kartierung, BrowserDll- und openWeb-Analyse, Versionsvergleichen und dem Unterschied zwischen statischen Ansatzpunkten und validierten Schwachstellen.',
    sections: [
      {
        heading: 'Die relevanten Systemkomponenten kartieren',
        paragraphs: [
          'Das Projekt unterscheidet das ausführbare Wi-Fi-Web-Auth-Applet openWeb von BrowserDll, einer separaten geteilten SystemData-Komponente. Korrekte Komponenten-Kartierung zählt, weil eine Titel-ID, eine Paket-Revision oder ein Firmware-Label sich auf unterschiedliche Schichten des Systems beziehen kann.',
          'Öffentliche Update-Metadaten sind nützlich, um Kandidaten-Komponenten zu lokalisieren und Versionsänderungen zu verstehen. Sie sind nicht gleichwertig mit der Inspektion einer authentifizierten ausführbaren Datei oder dem Beweis, dass eine Komponente auf einer bestimmten physischen Konsole vorhanden und unverändert ist.',
        ],
      },
      {
        heading: 'Statische Analyse und Versionsvergleich',
        paragraphs: [
          'Statische Analyse kann Code-Pfade, importierte Schnittstellen, Strings, Kontrollflussmuster und Änderungen zwischen bereitgestellten Artefakt-Revisionen identifizieren. Diese Beobachtungen helfen, Hypothesen zu priorisieren, aber sie stellen nicht fest, dass eine Eingabe vom Angreifer kontrolliert ist, dass ein Pfad vom Applet aus erreichbar ist oder dass ein Defekt Sicherheitsauswirkung hat.',
          'PROJECT ZERO hat bereitgestelltes BrowserDll-Material mit den Labels HOS 23.0.0 und 23.5.0 geprüft, zusammen mit begrenzten openWeb- und Systemprüfungen für HOS 23.0.1. Funde müssen ihre ursprünglichen Artefakt-Labels behalten und dürfen nicht stillschweigend einer anderen Firmware-Version zugeschrieben werden.',
        ],
      },
      {
        heading: 'WebKit, TLS und Zertifikatsbehandlung',
        paragraphs: [
          'Die browserbezogene Forschung umfasst WebCore-Verhalten, TLS- und Zertifikat-/CRL-Durchsetzungspfade und Interaktionen zwischen Browser-Komponenten. Zertifikats-Metadaten oder ein Blocklisten-Eintrag allein demonstrieren keinen Bypass; Parsing, Matching, Policy-Entscheidung und der Laufzeit-Aufrufpfad zählen alle.',
          'Manche Zertifikat- und CRL-Pfade bleiben teilweise ungelöst. Das Projekt behauptet keinen verifizierten TLS-Bypass und keine Kette vom Browser zur nativen Ausführung.',
        ],
      },
      {
        heading: 'Vom statischen Ansatzpunkt zum validierten Fund',
        paragraphs: [
          'Ein statisches Muster eines Allokationsfehlers in bereitgestelltem 23.5.0-BrowserDll-Material wird derzeit als bedingt behandelt. Seine seitenbezogene Erreichbarkeit und Laufzeit-Auswirkung sind nicht festgestellt. Es ist daher ein Ansatzpunkt für weitere Untersuchung, keine bestätigte Schwachstelle.',
          'Validierung würde eine kompatible und angemessen abgegrenzte Laufzeitumgebung, einen kontrollierten Auslöser, eine verlässliche Beobachtung des relevanten Fehlermodus, Wiederholbarkeit und eine klare Demonstration der Sicherheitsauswirkung erfordern. Ergebnisse aus synthetischen Fixtures oder einem host-seitigen Kompatibilitäts-Harness dürfen nicht als Ausführung auf der Zielkonsole dargestellt werden.',
        ],
      },
      {
        heading: 'Werkzeuge und Reproduzierbarkeit',
        paragraphs: [
          'Das Repository enthält host-seitige Artefakt-Parser, ARM64-Inspektionswerkzeuge, Tests und synthetische Fixtures. Diese Werkzeuge helfen, begrenzte Metadaten zu inspizieren und Parser-Verhalten zu validieren. Zu ihren dokumentierten Grenzen gehören unvollständige Formatunterstützung und das Fehlen eines vollständigen Horizon-Loaders oder einer Konsolen-Laufzeitumgebung.',
          'Für aktuelle Belege, geschlossene Ansatzpunkte, Artefakt-Status und Prioritäten konsultiere RESEARCH_SUMMARY.md und den konsolidierten Forschungsbericht im öffentlichen Repository.',
        ],
      },
    ],
  },
};
