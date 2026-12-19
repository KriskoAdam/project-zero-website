// Educational guide content for PROJECT ZERO subpages.
// English and Slovak live here; es, de, fr, pt and ja live in lib/i18n-*.ts
// and are aggregated in lib/i18n.ts. Every locale is fully translated.
import type { Locale } from '@/lib/content';
import { guideI18n, type GuideSlug } from '@/lib/i18n';

export type GuideImage = { src: string; alt: string; caption: string; tag: string };
export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  image?: GuideImage;
};
export type GuidePageContent = {
  kicker: string;
  title: string;
  intro: string;
  facts: [string, string][];
  sections: GuideSection[];
};
export type GuidePage = {
  slug: string;
  nav: { en: string; sk: string };
  en: GuidePageContent;
  sk: GuidePageContent;
};

export const guidePages: GuidePage[] = [
  {
    slug: 'hardware',
    nav: { en: 'Hardware', sk: 'Hardvér' },
    en: {
      kicker: 'GUIDE / HARDWARE',
      title: 'Nintendo Switch hardware, explained',
      intro:
        'The Switch is a handheld console built around a mobile system-on-chip. Understanding the hardware — the Tegra processor, memory, storage, controllers and cooling — is the first step to understanding everything the system software does on top of it.',
      facts: [
        ['SoC', 'NVIDIA Tegra X1 (T210 / T210B01 “Mariko”)'],
        ['CPU', '4× ARM Cortex-A57 @ up to ~1.02 GHz in games'],
        ['GPU', 'Maxwell, 256 CUDA cores'],
        ['RAM', '4 GB LPDDR4'],
        ['Storage', '32 GB eMMC (64 GB on OLED) + microSD'],
        ['Display', '6.2″ 720p LCD (7″ OLED on the OLED model)'],
        ['Battery', '4,310 mAh'],
        ['Wireless', 'Wi-Fi 802.11ac, Bluetooth 4.1, NFC in right Joy-Con'],
      ],
      sections: [
        {
          heading: 'The Tegra X1 heart',
          paragraphs: [
            'Every Switch model is powered by NVIDIA’s Tegra X1 system-on-chip. The original 2017 console uses the T210 revision; the revised “Mariko” hardware (HAC-001(-01), Switch Lite and OLED) uses the T210B01, manufactured on a smaller 16 nm process. Mariko runs cooler and sips less power, which is why the revised model lasts noticeably longer on a charge.',
            'Inside the chip sit four ARM Cortex-A57 CPU cores that run games and the system, plus a Maxwell-architecture GPU with 256 CUDA cores. In handheld mode the GPU clocks lower to save battery; in the dock it clocks higher and outputs up to 1080p to a TV. The same silicon therefore behaves like two different consoles depending on where it sits.',
          ],
          image: { src: '/images/tegra-chip.svg', alt: 'NVIDIA Tegra X1 processor chip on a circuit board', tag: 'SOC · T210B01', caption: 'The Tegra X1 — CPU, GPU, memory controllers and security hardware on one piece of silicon.' },
        },
        {
          heading: 'Inside the silicon',
          paragraphs: [
            'A processor die is a city plan in miniature: CPU core clusters, GPU blocks, cache memory, display and video engines, and the interconnect buses that move data between them. On the Tegra X1 there is also dedicated security hardware — a separate security engine that handles cryptographic operations and holds keys the main CPU can use but never read directly.',
            'That separation matters for research: even fully controlling the main processor would not automatically reveal the keys locked inside the security engine. Modern console security is built in layers, and the silicon itself is the first one.',
          ],
          image: { src: '/images/chip-die.svg', alt: 'Silicon die interior of a processor showing CPU and GPU blocks', tag: 'SILICON DIE', caption: 'CPU cores, GPU clusters, cache arrays and buses — the floor plan of a modern SoC.' },
        },
        {
          heading: 'Memory and storage',
          paragraphs: [
            'The console has 4 GB of LPDDR4 RAM shared between CPU and GPU. Games, the operating system and background services all live in that space, which is why the system software is engineered to be small and why background applets have strict memory budgets.',
            'Internal storage is 32 GB of eMMC flash (64 GB on OLED), expandable with a microSD card. The eMMC holds the operating system partitions, installed games and save data — all encrypted. A game card slot on top reads physical cartridges, which contain read-only game data and a small writable area for update information.',
          ],
          image: { src: '/images/cartridge-microsd.svg', alt: 'Macro view of a game card slot and microSD card beside a handheld console', tag: 'GAME CARD · microSD', caption: 'Physical media and expandable storage — every byte the system reads from them is verified.' },
        },
        {
          heading: 'The motherboard',
          paragraphs: [
            'One main board carries almost everything: the Tegra SoC under a metal shield, LPDDR4 memory chips beside it, the eMMC storage, power-management chips, the Wi-Fi/Bluetooth module and connectors for the display, battery, speakers and Joy-Con rails.',
            'Reading a motherboard map is like reading a city map of the console. Each chip has a job, each bus a protocol, and researchers use these maps to understand which component talks to which — and where trust boundaries between them lie.',
          ],
          image: { src: '/images/motherboard.svg', alt: 'Schematic illustration of the console motherboard with processor, memory and storage chips', tag: 'MOTHERBOARD MAP', caption: 'Processor, memory, storage and wireless modules on a single board.' },
        },
        {
          heading: 'Joy-Con controllers',
          paragraphs: [
            'Each Joy-Con is a small computer of its own: a microcontroller, Bluetooth radio, accelerometer, gyroscope, HD Rumble vibration motor and its own battery. The right Joy-Con additionally contains an NFC reader for amiibo and an infrared camera.',
            'Controllers talk to the console over Bluetooth when detached and over a wired connection through the rails when attached. Because controllers are separate devices with their own firmware, the console treats their input as untrusted data that must be parsed carefully.',
          ],
          image: { src: '/images/joycon-internals.svg', alt: 'Disassembled game controller showing circuit board, analog stick, battery and rumble motor', tag: 'JOY-CON INSIDE', caption: 'Board, stick, battery and HD Rumble motor — a controller is a device in its own right.' },
        },
        {
          heading: 'Display, cooling and battery',
          paragraphs: [
            'The standard model uses a 6.2-inch 720p LCD; the OLED model a larger 7-inch OLED panel. A copper heat pipe and a small fan move heat away from the Tegra chip — in a body this thin, thermals decide how fast the processor is allowed to run.',
            'The 4,310 mAh battery powers everything. Power management is a system-wide negotiation between performance, heat and battery life, coordinated by dedicated power chips and the operating system together.',
          ],
          image: { src: '/images/cooling-system.svg', alt: 'Inside a handheld console showing copper heat pipes, fan and heatsink over the processor', tag: 'COOLING', caption: 'Heat pipes and a fan keep the Tegra within its thermal budget.' },
        },
        {
          heading: 'Three ways to play',
          paragraphs: [
            'Handheld, tabletop and docked modes are not just ergonomic choices — the system behaves differently in each. Docking raises GPU clocks, switches video output to HDMI through a USB-C DisplayPort connection, and changes charging behaviour. The dock itself is mostly a USB-C hub with a video converter; the console does the work.',
          ],
          image: { src: '/images/dock-tv.svg', alt: 'Game console in a dock connected to a large TV with red and blue glow', tag: 'DOCKED MODE', caption: 'In the dock the same chip clocks higher and drives a TV at up to 1080p.' },
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / HARDVÉR',
      title: 'Hardvér Nintenda Switch, vysvetlený',
      intro:
        'Switch je handheld konzola postavená okolo mobilného systému na čipe. Pochopiť hardvér — procesor Tegra, pamäť, úložisko, ovládače a chladenie — je prvý krok k pochopeniu všetkého, čo na ňom robí systémový softvér.',
      facts: [
        ['SoC', 'NVIDIA Tegra X1 (T210 / T210B01 „Mariko“)'],
        ['CPU', '4× ARM Cortex-A57, v hrách do ~1,02 GHz'],
        ['GPU', 'Maxwell, 256 CUDA jadier'],
        ['RAM', '4 GB LPDDR4'],
        ['Úložisko', '32 GB eMMC (64 GB na OLED) + microSD'],
        ['Displej', '6,2″ 720p LCD (7″ OLED na OLED modeli)'],
        ['Batéria', '4 310 mAh'],
        ['Bezdrôtové', 'Wi-Fi 802.11ac, Bluetooth 4.1, NFC v pravom Joy-Cone'],
      ],
      sections: [
        {
          heading: 'Srdce menom Tegra X1',
          paragraphs: [
            'Každý model Switchu poháňa systém na čipe NVIDIA Tegra X1. Pôvodná konzola z roku 2017 používa revíziu T210; revidovaný hardvér „Mariko“ (HAC-001(-01), Switch Lite a OLED) používa T210B01 vyrobený menším 16 nm procesom. Mariko menej hreje a menej spotrebúva, preto revidovaný model vydrží na jedno nabitie citeľne dlhšie.',
            'Vnútri čipu sú štyri jadrá ARM Cortex-A57, ktoré spúšťajú hry aj systém, a GPU architektúry Maxwell s 256 CUDA jadrami. V handhelde GPU beží pomalšie kvôli batérii; v docku rýchlejšie a posiela do TV až 1080p. Ten istý kremík sa teda správa ako dve rôzne konzoly podľa toho, kde práve je.',
          ],
          image: { src: '/images/tegra-chip.svg', alt: 'Procesor NVIDIA Tegra X1 na základnej doske', tag: 'SOC · T210B01', caption: 'Tegra X1 — CPU, GPU, radiče pamäte a bezpečnostný hardvér na jednom kuse kremíka.' },
        },
        {
          heading: 'Vnútri kremíka',
          paragraphs: [
            'Kremíkový čip je plán mesta v miniatúre: klastre CPU jadier, bloky GPU, cache pamäť, zobrazovacie a video jednotky a zbernice, ktoré medzi nimi prenášajú dáta. V Tegre X1 je aj vyhradený bezpečnostný hardvér — samostatný bezpečnostný engine, ktorý vykonáva kryptografické operácie a drží kľúče, ktoré hlavný procesor môže používať, ale nikdy priamo prečítať.',
            'Toto oddelenie je pre výskum dôležité: ani úplná kontrola nad hlavným procesorom by automaticky neodhalila kľúče zamknuté v bezpečnostnom engine. Bezpečnosť moderných konzol je postavená vo vrstvách a samotný kremík je prvá z nich.',
          ],
          image: { src: '/images/chip-die.svg', alt: 'Kremíkové vnútro procesora s blokmi CPU a GPU', tag: 'REZ ČIPOM', caption: 'Jadrá CPU, GPU klastre, cache a zbernice — pôdorys moderného SoC.' },
        },
        {
          heading: 'Pamäť a úložisko',
          paragraphs: [
            'Konzola má 4 GB RAM LPDDR4 zdieľanej medzi CPU a GPU. Hry, operačný systém aj služby na pozadí žijú v tomto priestore, preto je systémový softvér navrhnutý ako malý a applety na pozadí majú prísne pamäťové limity.',
            'Interné úložisko tvorí 32 GB eMMC flash pamäte (64 GB na OLED), rozšíriteľné microSD kartou. eMMC drží oddiely operačného systému, nainštalované hry a uložené pozície — všetko šifrované. Slot na hernú kartu hore číta fyzické cartridge s dátami hry len na čítanie a malou zapisovateľnou časťou pre informácie o aktualizáciách.',
          ],
          image: { src: '/images/cartridge-microsd.svg', alt: 'Makro záber slotu na hernú kartu a microSD karty pri handheld konzole', tag: 'HERNÁ KARTA · microSD', caption: 'Fyzické médiá a rozšíriteľné úložisko — každý bajt, ktorý z nich systém číta, sa overuje.' },
        },
        {
          heading: 'Základná doska',
          paragraphs: [
            'Jedna hlavná doska nesie takmer všetko: Tegra SoC pod kovovým krytom, vedľa neho čipy LPDDR4 pamäte, eMMC úložisko, čipy správy napájania, Wi-Fi/Bluetooth modul a konektory pre displej, batériu, reproduktory a koľajničky Joy-Conov.',
            'Čítať mapu základnej dosky je ako čítať mapu mesta konzoly. Každý čip má svoju úlohu, každá zbernica svoj protokol a výskumníci tieto mapy používajú na pochopenie, ktorý komponent s ktorým komunikuje — a kde medzi nimi ležia hranice dôvery.',
          ],
          image: { src: '/images/motherboard.svg', alt: 'Schéma základnej dosky konzoly s procesorom, pamäťou a úložiskom', tag: 'MAPA DOSKY', caption: 'Procesor, pamäť, úložisko a bezdrôtové moduly na jednej doske.' },
        },
        {
          heading: 'Ovládače Joy-Con',
          paragraphs: [
            'Každý Joy-Con je malý počítač sám o sebe: mikrokontrolér, Bluetooth rádio, akcelerometer, gyroskop, vibračný motor HD Rumble a vlastná batéria. Pravý Joy-Con má navyše NFC čítačku pre amiibo a infračervenú kameru.',
            'Ovládače komunikujú s konzolou cez Bluetooth, keď sú odpojené, a káblovo cez koľajničky, keď sú pripojené. Keďže sú to samostatné zariadenia s vlastným firmvérom, konzola ich vstupy považuje za nedôveryhodné dáta, ktoré treba spracúvať opatrne.',
          ],
          image: { src: '/images/joycon-internals.svg', alt: 'Rozobratý ovládač s doskou, analógovou páčkou, batériou a vibračným motorom', tag: 'VNÚTRI JOY-CONU', caption: 'Doska, páčka, batéria a HD Rumble motor — ovládač je samostatné zariadenie.' },
        },
        {
          heading: 'Displej, chladenie a batéria',
          paragraphs: [
            'Štandardný model používa 6,2-palcový 720p LCD displej; OLED model väčší 7-palcový OLED panel. Medená heatpipe a malý ventilátor odvádzajú teplo z čipu Tegra — v takom tenkom tele rozhoduje teplota o tom, ako rýchlo môže procesor bežať.',
            'Batéria s kapacitou 4 310 mAh napája všetko. Správa napájania je celosystémové vyjednávanie medzi výkonom, teplom a výdržou, ktoré koordinujú vyhradené napájacie čipy spolu s operačným systémom.',
          ],
          image: { src: '/images/cooling-system.svg', alt: 'Vnútro handheld konzoly s medenými heatpipe, ventilátorom a chladičom nad procesorom', tag: 'CHLADENIE', caption: 'Heatpipe a ventilátor držia Tegru v jej tepelnom rozpočte.' },
        },
        {
          heading: 'Tri režimy hrania',
          paragraphs: [
            'Handheld, tabletop a docked režim nie sú len ergonomické voľby — systém sa v každom správa inak. Dockovanie zvyšuje takty GPU, prepne video výstup na HDMI cez USB-C DisplayPort a mení správanie nabíjania. Samotný dock je zväčša USB-C hub s video prevodníkom; prácu robí konzola.',
          ],
          image: { src: '/images/dock-tv.svg', alt: 'Herná konzola v docku pripojená k veľkej TV s červenou a modrou žiarou', tag: 'DOCKED REŽIM', caption: 'V docku ten istý čip beží rýchlejšie a poháňa TV až v 1080p.' },
        },
      ],
    },
  },
  {
    slug: 'system',
    nav: { en: 'System', sk: 'Systém' },
    en: {
      kicker: 'GUIDE / HORIZON OS',
      title: 'Horizon OS: the system software',
      intro:
        'Horizon OS is the Switch operating system: a small kernel, dozens of system services, and applets that draw everything you see. It is designed so that games never touch hardware directly — every request goes through a service that checks who is asking.',
      facts: [
        ['Kernel', 'Microkernel-style, capability-based'],
        ['Services', 'Dozens of sysmodules (fs, nifm, ssl, hid…)'],
        ['Home menu', 'An applet called qlaunch'],
        ['Games', 'Isolated processes, no direct hardware access'],
        ['Communication', 'IPC between processes'],
        ['Web content', 'WebKit-based applets (systemWeb, openWeb)'],
      ],
      sections: [
        {
          heading: 'Layers of the system',
          paragraphs: [
            'Think of Horizon OS as a stack. At the bottom is the hardware. Above it, the kernel manages memory, processes and communication. Above the kernel run system services — small privileged programs, each responsible for one thing: files, networking, input, audio, accounts. At the top sit applets and games, which can only use what the services below choose to offer them.',
            'This layering is the core security idea: a bug in a game should stay inside the game. To affect the system, it would have to pass through a service boundary — and every boundary is a place where input can be checked.',
          ],
          image: { src: '/images/os-layers.svg', alt: 'Diagram of Horizon OS layers from hardware and kernel to services, applets and games', tag: 'OS LAYERS', caption: 'Hardware, kernel, services, applets, games — each layer only talks to the next.' },
        },
        {
          heading: 'The kernel',
          paragraphs: [
            'The kernel is the smallest, most privileged part of the system. It schedules processes across the four CPU cores, gives each process its own virtual memory, and moves messages between processes through IPC (inter-process communication). It deliberately knows as little as possible about files, networks or graphics — those live in services.',
            'A small kernel is a security strategy: less code running with full privilege means fewer places where a single bug compromises everything.',
          ],
        },
        {
          heading: 'System services (sysmodules)',
          paragraphs: [
            'Dozens of sysmodules run in the background, each owning one domain. The filesystem service (fs) mediates all storage access. The network service (nifm) manages Wi-Fi. The ssl service handles TLS connections and certificates. The hid service turns controller input into data games can read. Account, audio, Bluetooth, NFC, USB and display services do the same for their areas.',
            'Games never open files or sockets directly; they ask a service, and the service decides whether the request is allowed for that title. Researchers map these services because they are the doors between untrusted content and the trusted system.',
          ],
          bullets: [
            'fs — files, save data, content storage',
            'nifm / bsdsockets — networking and Wi-Fi',
            'ssl — TLS, certificates, secure connections',
            'hid — controllers, touch, sensors',
            'account — users and Nintendo Account',
            'nfc / bluetooth / usb — amiibo, controllers, peripherals',
          ],
          image: { src: '/images/service-map.svg', alt: 'Map of Horizon OS system services around the kernel', tag: 'SERVICE MAP', caption: 'Each sysmodule owns one domain and checks every request that crosses into it.' },
        },
        {
          heading: 'Applets: the visible system',
          paragraphs: [
            'Everything you see outside a game is an applet: the home menu (qlaunch), system settings, the eShop front-end, the album, the controller pairing screen, the on-screen keyboard. Applets are separate programs with limited privileges, launched by the system on demand.',
            'Web content runs in special WebKit-based applets. When the console shows a captive-portal login page or a web view inside a game, that is the openWeb or systemWeb applet rendering HTML with the NetFront browser engine (BrowserDll). Because web content is attacker-controlled by nature, these applets are among the most studied parts of the system.',
          ],
        },
        {
          heading: 'How a game runs',
          paragraphs: [
            'When you launch a game, the loader verifies its signatures, decrypts its content and starts it as an isolated process with a fixed set of permissions declared in its metadata. The game gets memory, CPU time and access to specific services — nothing else. It cannot read another game’s saves, the system partitions, or the keys that decrypted it.',
            'Suspending a game freezes its process while applets run on top; the memory budget rules decide what may run at the same time. This is why some features are unavailable while a demanding game is suspended.',
          ],
          image: { src: '/images/sandbox.svg', alt: 'Diagram of a game sandbox with allowed service access and blocked hardware access', tag: 'SANDBOX', caption: 'A game lives in a sandbox: approved services in, everything else out.' },
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / HORIZON OS',
      title: 'Horizon OS: systémový softvér',
      intro:
        'Horizon OS je operačný systém Switchu: malý kernel, desiatky systémových služieb a applety, ktoré kreslia všetko, čo vidíte. Je navrhnutý tak, aby sa hry nikdy nedotýkali hardvéru priamo — každá požiadavka ide cez službu, ktorá kontroluje, kto sa pýta.',
      facts: [
        ['Kernel', 'Štýl mikrokernelu, založený na oprávneniach'],
        ['Služby', 'Desiatky sysmodulov (fs, nifm, ssl, hid…)'],
        ['Domovské menu', 'Applet menom qlaunch'],
        ['Hry', 'Izolované procesy, bez priameho prístupu k hardvéru'],
        ['Komunikácia', 'IPC medzi procesmi'],
        ['Webový obsah', 'Applety na WebKite (systemWeb, openWeb)'],
      ],
      sections: [
        {
          heading: 'Vrstvy systému',
          paragraphs: [
            'Predstavte si Horizon OS ako stoh vrstiev. Dole je hardvér. Nad ním kernel spravuje pamäť, procesy a komunikáciu. Nad kernelom bežia systémové služby — malé privilegované programy, každý zodpovedný za jednu vec: súbory, sieť, vstupy, zvuk, účty. Navrchu sedia applety a hry, ktoré môžu používať len to, čo im služby pod nimi ponúknu.',
            'Toto vrstvenie je základná bezpečnostná myšlienka: chyba v hre má zostať vnútri hry. Aby ovplyvnila systém, musela by prejsť cez hranicu služby — a každá hranica je miesto, kde sa vstup dá skontrolovať.',
          ],
          image: { src: '/images/os-layers.svg', alt: 'Diagram vrstiev Horizon OS od hardvéru a kernelu po služby, applety a hry', tag: 'VRSTVY OS', caption: 'Hardvér, kernel, služby, applety, hry — každá vrstva komunikuje len s ďalšou.' },
        },
        {
          heading: 'Kernel',
          paragraphs: [
            'Kernel je najmenšia a najviac privilegovaná časť systému. Plánuje procesy na štyroch jadrách CPU, každému procesu dáva vlastnú virtuálnu pamäť a prenáša správy medzi procesmi cez IPC. Zámerne vie čo najmenej o súboroch, sieťach či grafike — tie žijú v službách.',
            'Malý kernel je bezpečnostná stratégia: menej kódu bežiaceho s plnými privilégiami znamená menej miest, kde jedna chyba ohrozí všetko.',
          ],
        },
        {
          heading: 'Systémové služby (sysmoduly)',
          paragraphs: [
            'Na pozadí bežia desiatky sysmodulov a každý vlastní jednu oblasť. Služba súborového systému (fs) sprostredkúva všetok prístup k úložisku. Sieťová služba (nifm) spravuje Wi-Fi. Služba ssl rieši TLS spojenia a certifikáty. Služba hid mení vstupy ovládačov na dáta, ktoré hry čítajú. Účtová, zvuková, Bluetooth, NFC, USB a zobrazovacia služba robia to isté pre svoje oblasti.',
            'Hry nikdy neotvárajú súbory ani sockety priamo; požiadajú službu a tá rozhodne, či je požiadavka pre daný titul povolená. Výskumníci tieto služby mapujú, pretože sú dverami medzi nedôveryhodným obsahom a dôveryhodným systémom.',
          ],
          bullets: [
            'fs — súbory, uložené pozície, úložisko obsahu',
            'nifm / bsdsockets — sieť a Wi-Fi',
            'ssl — TLS, certifikáty, bezpečné spojenia',
            'hid — ovládače, dotyk, senzory',
            'account — používatelia a Nintendo Account',
            'nfc / bluetooth / usb — amiibo, ovládače, periférie',
          ],
          image: { src: '/images/service-map.svg', alt: 'Mapa systémových služieb Horizon OS okolo kernelu', tag: 'MAPA SLUŽIEB', caption: 'Každý sysmodul vlastní jednu oblasť a kontroluje každú požiadavku, ktorá doň vstupuje.' },
        },
        {
          heading: 'Applety: viditeľný systém',
          paragraphs: [
            'Všetko, čo vidíte mimo hry, je applet: domovské menu (qlaunch), systémové nastavenia, rozhranie eShopu, album, obrazovka párovania ovládačov, klávesnica na obrazovke. Applety sú samostatné programy s obmedzenými privilégiami, ktoré systém spúšťa na požiadanie.',
            'Webový obsah beží v špeciálnych appletoch na WebKite. Keď konzola zobrazí prihlasovaciu stránku captive portálu alebo webové zobrazenie vnútri hry, je to applet openWeb alebo systemWeb, ktorý vykresľuje HTML cez prehliadačový engine NetFront (BrowserDll). Keďže webový obsah je z povahy veci ovládaný útočníkom, tieto applety patria k najskúmanejším častiam systému.',
          ],
        },
        {
          heading: 'Ako beží hra',
          paragraphs: [
            'Keď spustíte hru, loader overí jej podpisy, dešifruje jej obsah a spustí ju ako izolovaný proces s pevnou sadou oprávnení deklarovaných v jej metadátach. Hra dostane pamäť, čas CPU a prístup ku konkrétnym službám — nič viac. Nemôže čítať uložené pozície inej hry, systémové oddiely ani kľúče, ktoré ju dešifrovali.',
            'Pozastavenie hry zmrazí jej proces, kým navrchu bežia applety; pravidlá pamäťového rozpočtu rozhodujú, čo môže bežať súčasne. Preto sú niektoré funkcie nedostupné, kým je náročná hra pozastavená.',
          ],
          image: { src: '/images/sandbox.svg', alt: 'Diagram sandboxu hry s povoleným prístupom k službám a zakázaným prístupom k hardvéru', tag: 'SANDBOX', caption: 'Hra žije v sandboxe: schválené služby dnu, všetko ostatné von.' },
        },
      ],
    },
  },
  {
    slug: 'security',
    nav: { en: 'Security & boot', sk: 'Bezpečnosť a boot' },
    en: {
      kicker: 'GUIDE / SECURITY',
      title: 'Boot chain and the security model',
      intro:
        'From the moment you press power, the console runs a relay of verification: each stage checks the next before handing over control. This chain of trust — plus encryption, signatures and sandboxing — is what a software-only jailbreak would have to understand and somehow pass, without opening the console.',
      facts: [
        ['First code', 'BootROM inside the Tegra SoC'],
        ['Trust anchor', 'Keys fused into the silicon'],
        ['Code signing', 'Every title and module is signed'],
        ['Encryption', 'Content and storage encrypted per console'],
        ['Anti-downgrade', 'Fuses burn with major updates'],
        ['Isolation', 'Per-title sandbox and permissions'],
      ],
      sections: [
        {
          heading: 'The chain of trust',
          paragraphs: [
            'The very first code that runs is the BootROM, burned into the Tegra chip at the factory. It cannot be changed. The BootROM loads the first bootloader stage from storage, verifies its signature against keys fused into the silicon, and only then runs it. That stage verifies the next, which sets up the secure monitor and kernel, which in turn verify every system module and game.',
            'If any link fails verification, the chain stops. This is why simply modifying system files does not work: the console refuses to run code that Nintendo did not sign.',
          ],
          image: { src: '/images/boot-chain.svg', alt: 'Diagram of the Switch boot chain from BootROM through bootloader and kernel to applets', tag: 'BOOT CHAIN', caption: 'BootROM → bootloader → secure monitor → kernel → services → applets. Every arrow is a signature check.' },
        },
        {
          heading: 'Keys in silicon',
          paragraphs: [
            'Each console has unique keys fused into its chip during manufacturing. Storage encryption, content decryption and identity all derive from these. The security engine inside the Tegra performs cryptographic operations so that the main CPU handles encrypted data and results, but not the raw keys themselves.',
            'This design means that copying encrypted files from one console to another is useless, and that learning one console’s keys teaches nothing about another’s.',
          ],
        },
        {
          heading: 'Signed and encrypted content',
          paragraphs: [
            'Games and system components are distributed as signed, encrypted packages. Before anything runs, the system checks the signature (is this really from Nintendo, unmodified?) and decrypts it with keys it controls. Metadata declares what the title is allowed to do — which services it may talk to, how much memory it gets — and the kernel enforces that declaration.',
          ],
          bullets: [
            'Signature: proves origin and integrity',
            'Encryption: content is unreadable without console keys',
            'Metadata (NPDM): declared permissions, enforced by the kernel',
            'Tickets: per-title rights that unlock specific content',
          ],
        },
        {
          heading: 'Anti-downgrade fuses',
          paragraphs: [
            'Major firmware updates burn physical fuses inside the chip — a one-way counter. The bootloader compares the fuse count with the firmware version and refuses to boot older system software. This prevents rolling back to a version with a known, already-fixed weakness.',
            'Fuses are a good example of hardware-enforced policy: no software setting can un-burn them.',
          ],
        },
        {
          heading: 'Where the model is tested',
          paragraphs: [
            'No layer is studied in isolation. Researchers look at the seams: parsers that handle untrusted data (web pages, images, amiibo, Bluetooth, USB, network protocols), services that accept requests from less privileged code, and update mechanisms that replace the system itself.',
            'PROJECT ZERO studies these surfaces with public information and evidence-first methods. The goal is understanding — a demonstrated, reproducible finding is worth more than a hundred speculations.',
          ],
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / BEZPEČNOSŤ',
      title: 'Boot chain a bezpečnostný model',
      intro:
        'Od okamihu stlačenia napájania beží konzola štafetu overovania: každá fáza skontroluje ďalšiu, kým jej odovzdá kontrolu. Táto reťaz dôvery — plus šifrovanie, podpisy a sandboxing — je to, čo by čisto softvérový jailbreak musel pochopiť a nejako prejsť, bez otvorenia konzoly.',
      facts: [
        ['Prvý kód', 'BootROM vnútri čipu Tegra'],
        ['Kotva dôvery', 'Kľúče vypálené do kremíka'],
        ['Podpisovanie kódu', 'Každý titul a modul je podpísaný'],
        ['Šifrovanie', 'Obsah a úložisko šifrované pre každú konzolu'],
        ['Anti-downgrade', 'Poistky sa pália s veľkými aktualizáciami'],
        ['Izolácia', 'Sandbox a oprávnenia pre každý titul'],
      ],
      sections: [
        {
          heading: 'Reťaz dôvery',
          paragraphs: [
            'Úplne prvý kód, ktorý beží, je BootROM vypálená do čipu Tegra vo výrobe. Nedá sa zmeniť. BootROM načíta prvú fázu bootloadera z úložiska, overí jej podpis voči kľúčom vypáleným do kremíka a až potom ju spustí. Táto fáza overí ďalšiu, ktorá nastaví secure monitor a kernel, a tie zase overujú každý systémový modul a hru.',
            'Ak niektorý článok overením neprejde, reťaz sa zastaví. Preto jednoduchá úprava systémových súborov nefunguje: konzola odmietne spustiť kód, ktorý Nintendo nepodpísalo.',
          ],
          image: { src: '/images/boot-chain.svg', alt: 'Diagram boot chain Switchu od BootROM cez bootloader a kernel po applety', tag: 'BOOT CHAIN', caption: 'BootROM → bootloader → secure monitor → kernel → služby → applety. Každá šípka je kontrola podpisu.' },
        },
        {
          heading: 'Kľúče v kremíku',
          paragraphs: [
            'Každá konzola má jedinečné kľúče vypálené do čipu počas výroby. Od nich sa odvodzuje šifrovanie úložiska, dešifrovanie obsahu aj identita. Bezpečnostný engine vnútri Tegry vykonáva kryptografické operácie tak, že hlavný procesor pracuje so šifrovanými dátami a výsledkami, ale nie so samotnými kľúčmi.',
            'Tento návrh znamená, že kopírovanie šifrovaných súborov z jednej konzoly na druhú je zbytočné a poznanie kľúčov jednej konzoly neprezradí nič o inej.',
          ],
        },
        {
          heading: 'Podpísaný a šifrovaný obsah',
          paragraphs: [
            'Hry a systémové komponenty sa distribuujú ako podpísané, šifrované balíky. Pred spustením čohokoľvek systém skontroluje podpis (je to naozaj od Nintenda, nezmenené?) a dešifruje obsah kľúčmi, ktoré ovláda. Metadáta deklarujú, čo titul smie robiť — s ktorými službami môže komunikovať, koľko pamäte dostane — a kernel túto deklaráciu vynucuje.',
          ],
          bullets: [
            'Podpis: dokazuje pôvod a integritu',
            'Šifrovanie: obsah je bez kľúčov konzoly nečitateľný',
            'Metadáta (NPDM): deklarované oprávnenia, vynucuje kernel',
            'Tickety: práva pre konkrétny titul, odomykajú obsah',
          ],
        },
        {
          heading: 'Anti-downgrade poistky',
          paragraphs: [
            'Veľké aktualizácie firmvéru pália fyzické poistky vnútri čipu — jednosmerné počítadlo. Bootloader porovná počet poistiek s verziou firmvéru a odmietne nabootovať starší systémový softvér. Tým sa bráni návratu na verziu so známou, už opravenou slabinou.',
            'Poistky sú dobrým príkladom politiky vynútenej hardvérom: žiadne softvérové nastavenie ich neodpáli späť.',
          ],
        },
        {
          heading: 'Kde sa model testuje',
          paragraphs: [
            'Žiadna vrstva sa neskúma izolovane. Výskumníci sa pozerajú na švy: parsery spracúvajúce nedôveryhodné dáta (webové stránky, obrázky, amiibo, Bluetooth, USB, sieťové protokoly), služby prijímajúce požiadavky od menej privilegovaného kódu a aktualizačné mechanizmy, ktoré nahrádzajú samotný systém.',
            'PROJECT ZERO tieto povrchy skúma s verejnými informáciami a metódami založenými na dôkazoch. Cieľom je porozumenie — preukázaný, reprodukovateľný nález má väčšiu cenu než sto špekulácií.',
          ],
        },
      ],
    },
  },
  {
    slug: 'firmware',
    nav: { en: 'Firmware', sk: 'Firmvér' },
    en: {
      kicker: 'GUIDE / FIRMWARE',
      title: 'Firmware versions and updates',
      intro:
        'Since 2017 the Switch system software has grown from version 1.0.0 to the 23.x series. Each update replaces signed system components, fixes bugs — including security bugs — and sometimes burns anti-downgrade fuses. Comparing versions is one of the most powerful research tools there is.',
      facts: [
        ['First version', '1.0.0 (March 2017)'],
        ['Current series', '23.x'],
        ['Update source', 'Signed packages from Nintendo servers or game cards'],
        ['Verification', 'Signatures checked before installation'],
        ['Rollback', 'Blocked by anti-downgrade fuses'],
        ['Research value', 'Diffs reveal what changed — and what was fixed'],
      ],
      sections: [
        {
          heading: 'How an update works',
          paragraphs: [
            'The console downloads an update package, verifies its signatures, and installs the new system components. Because every component is signed, a tampered update is rejected before it can run. After installation the console reboots into the new version; if the update raised the fuse count, older versions will no longer boot.',
            'Game cards can also carry system updates, so a console that never goes online can still be updated by a new game that requires newer firmware.',
          ],
          image: { src: '/images/update-flow.svg', alt: 'Diagram of the firmware update flow from download and verification to installation and reboot', tag: 'UPDATE FLOW', caption: 'Download → verify → install → reboot. Signatures guard every step.' },
        },
        {
          heading: 'What changes between versions',
          paragraphs: [
            'Most updates are described by Nintendo only as “general system stability improvements”. Under that sentence can hide anything: new features, performance work, updated browser engine, refreshed certificates — and security fixes that are never announced in detail.',
            'Researchers therefore compare versions component by component: which system modules changed, which functions were rewritten, which checks were added. A changed component is a signpost pointing at where Nintendo found something worth fixing.',
          ],
          image: { src: '/images/firmware-timeline.svg', alt: 'Timeline of Horizon OS firmware versions from 1.0.0 to 23.6.0', tag: 'HORIZON OS', caption: 'From 1.0.0 to the 23.x series — a decade of system evolution.' },
        },
        {
          heading: 'Why version matters for research',
          paragraphs: [
            'A finding on one firmware version says nothing automatic about another. A weakness may be fixed, moved or made unreachable by changes elsewhere. That is why PROJECT ZERO records the exact console model and firmware for every observation, and never transfers results between versions without matching evidence.',
            'It is also why the newest firmware is the honest target: a software-only path that only works on an old, unobtainable version helps almost nobody who owns a Mariko console today.',
          ],
        },
        {
          heading: 'Certificates and online services',
          paragraphs: [
            'Updates also maintain the trust infrastructure: TLS certificate stores, blocklists and the credentials the console uses to talk to Nintendo’s servers. The ssl service and its data files change quietly between versions, and keeping them current is part of keeping the whole system trustworthy.',
          ],
          image: { src: '/images/wireless-module.svg', alt: 'Wi-Fi and Bluetooth module with antennas on a motherboard, blue signal glow', tag: 'WIRELESS', caption: 'Online services, updates and controllers all arrive through radios the system must not blindly trust.' },
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / FIRMVÉR',
      title: 'Verzie firmvéru a aktualizácie',
      intro:
        'Od roku 2017 narástol systémový softvér Switchu z verzie 1.0.0 na sériu 23.x. Každá aktualizácia nahrádza podpísané systémové komponenty, opravuje chyby — vrátane bezpečnostných — a niekedy páli anti-downgrade poistky. Porovnávanie verzií je jeden z najsilnejších výskumných nástrojov.',
      facts: [
        ['Prvá verzia', '1.0.0 (marec 2017)'],
        ['Aktuálna séria', '23.x'],
        ['Zdroj aktualizácií', 'Podpísané balíky zo serverov Nintenda alebo herných kariet'],
        ['Overovanie', 'Podpisy sa kontrolujú pred inštaláciou'],
        ['Návrat späť', 'Blokovaný anti-downgrade poistkami'],
        ['Výskumná hodnota', 'Rozdiely ukazujú, čo sa zmenilo — a čo sa opravilo'],
      ],
      sections: [
        {
          heading: 'Ako aktualizácia funguje',
          paragraphs: [
            'Konzola stiahne aktualizačný balík, overí jeho podpisy a nainštaluje nové systémové komponenty. Keďže každý komponent je podpísaný, upravená aktualizácia sa odmietne skôr, než by mohla bežať. Po inštalácii sa konzola reštartuje do novej verzie; ak aktualizácia zvýšila počet poistiek, staršie verzie už nenabootujú.',
            'Aktualizácie systému môžu niesť aj herné karty, takže konzolu, ktorá nikdy nejde online, môže aktualizovať nová hra vyžadujúca novší firmvér.',
          ],
          image: { src: '/images/update-flow.svg', alt: 'Diagram toku aktualizácie firmvéru od stiahnutia a overenia po inštaláciu a reštart', tag: 'TOK AKTUALIZÁCIE', caption: 'Stiahnuť → overiť → nainštalovať → reštart. Podpisy strážia každý krok.' },
        },
        {
          heading: 'Čo sa medzi verziami mení',
          paragraphs: [
            'Väčšinu aktualizácií Nintendo opisuje len ako „všeobecné vylepšenia stability systému“. Pod touto vetou sa môže skrývať čokoľvek: nové funkcie, výkonnostné úpravy, aktualizovaný prehliadačový engine, obnovené certifikáty — a bezpečnostné opravy, ktoré sa nikdy neoznamujú podrobne.',
            'Výskumníci preto porovnávajú verzie komponent po komponente: ktoré systémové moduly sa zmenili, ktoré funkcie sa prepísali, aké kontroly pribudli. Zmenený komponent je smerovník ukazujúci tam, kde Nintendo našlo niečo hodné opravy.',
          ],
          image: { src: '/images/firmware-timeline.svg', alt: 'Časová os verzií firmvéru Horizon OS od 1.0.0 po 23.6.0', tag: 'HORIZON OS', caption: 'Od 1.0.0 po sériu 23.x — desaťročie vývoja systému.' },
        },
        {
          heading: 'Prečo na verzii záleží',
          paragraphs: [
            'Nález na jednej verzii firmvéru automaticky nehovorí nič o inej. Slabina môže byť opravená, presunutá alebo zmenami inde zneprístupnená. Preto PROJECT ZERO zaznamenáva presný model konzoly a firmvér pri každom pozorovaní a nikdy neprenáša výsledky medzi verziami bez zodpovedajúcich dôkazov.',
            'Preto je aj najnovší firmvér čestným cieľom: čisto softvérová cesta, ktorá funguje len na starej, nedostupnej verzii, nepomôže takmer nikomu, kto dnes vlastní Mariko konzolu.',
          ],
        },
        {
          heading: 'Certifikáty a online služby',
          paragraphs: [
            'Aktualizácie udržiavajú aj infraštruktúru dôvery: úložiská TLS certifikátov, blocklisty a prihlasovacie údaje, ktorými konzola komunikuje so servermi Nintenda. Služba ssl a jej dátové súbory sa medzi verziami potichu menia a ich aktuálnosť je súčasťou dôveryhodnosti celého systému.',
          ],
          image: { src: '/images/wireless-module.svg', alt: 'Wi-Fi a Bluetooth modul s anténami na základnej doske, modrá žiara signálu', tag: 'BEZDRÔTOVÉ', caption: 'Online služby, aktualizácie aj ovládače prichádzajú cez rádiá, ktorým systém nesmie slepo dôverovať.' },
        },
      ],
    },
  },
  {
    slug: 'jailbreak-history',
    nav: { en: 'Jailbreak history', sk: 'História jailbreaku' },
    en: {
      kicker: 'GUIDE / HISTORY',
      title: 'Why Mariko still waits for a software-only jailbreak',
      intro:
        'On the original Switch, a famous bootrom flaw made a software-only jailbreak possible. Nintendo fixed that flaw in hardware — and for Mariko and every newer model, the only known jailbreak path for years has been a modchip: opening the console and soldering in extra hardware. PROJECT ZERO exists to look for the missing alternative: a path that is purely software, no chip, no soldering, no opening the console.',
      facts: [
        ['2018', 'Fusée Gelée: bootrom flaw on original Erista units'],
        ['2018–2019', 'Patched units, then Mariko (T210B01) revision'],
        ['Since then', 'Modchips are the only known path on Mariko'],
        ['Modchip means', 'Opening the console, soldering, added hardware'],
        ['Software-only means', 'No chip, no soldering, console stays closed'],
        ['The mission', 'Find the software-only path for Mariko'],
      ],
      sections: [
        {
          heading: 'The Erista era: Fusée Gelée',
          paragraphs: [
            'In 2018 researchers disclosed Fusée Gelée, a flaw in the Tegra X1 bootrom’s USB recovery mode. On the original “Erista” consoles it allowed unsigned code to run very early in boot, before the chain of trust could stop it — and because the flaw lived in immutable bootrom, Nintendo could not fix it with a software update on units already sold.',
            'That single hardware flaw defined Switch homebrew for years: a cable, a payload, and the console was open. It also taught Nintendo exactly where the weakest link had been.',
          ],
        },
        {
          heading: 'Nintendo’s answer: patched units and Mariko',
          paragraphs: [
            'Nintendo first shipped units with the bootrom flaw patched, then replaced the chip itself: the T210B01 “Mariko” revision closed the recovery-mode hole in silicon and tightened the boot process. Every Switch Lite, OLED and revised standard model since then is built on this hardened foundation.',
            'With the bootrom door closed, the chain of trust works as designed: only signed code runs, fuses block downgrades, and the sandbox holds. The easy software path simply no longer exists.',
          ],
          image: { src: '/images/exploded-view.svg', alt: 'Exploded view of a handheld console separated into layers', tag: 'MARIKO HARDWARE', caption: 'Mariko closed the bootrom hole in silicon — the fix is physical, not a patch.' },
        },
        {
          heading: 'The modchip years',
          paragraphs: [
            'For Mariko and newer consoles, the only known jailbreak route has been a modchip: a small extra board soldered inside the console that interferes with the boot process at the hardware level, typically by glitching the processor at a precise moment. It works, but it means opening the console, fine soldering, added cost, risk of damage, and voided warranty.',
            'For most owners that is a hard stop. A console you cannot open — or do not want to risk — stays locked, no matter how much legitimate homebrew, preservation or research you want to do on your own device.',
          ],
        },
        {
          heading: 'What “software-only” would mean',
          paragraphs: [
            'A software-only jailbreak needs no chip and no soldering. It would start from something the console already accepts — a web page, a network service, a media file, a system applet — and chain documented weaknesses until unsigned code can run. The console stays closed; the path is data, not hardware.',
            'That is exactly what PROJECT ZERO is building toward. We study the system layer by layer, publish our evidence, and keep pressing on the seams — the parsers, services and applets where untrusted data meets trusted code.',
          ],
          bullets: [
            'No modchip, no soldering, no opening the console',
            'Starts from content the stock system already processes',
            'Must survive the chain of trust, sandbox and updates',
            'The goal that drives every experiment we run',
          ],
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / HISTÓRIA',
      title: 'Prečo Mariko stále čaká na čisto softvérový jailbreak',
      intro:
        'Na pôvodnom Switchi umožnila slávna chyba v bootrom čisto softvérový jailbreak. Nintendo túto chybu opravilo v hardvéri — a pre Mariko a všetky novšie modely je už roky jedinou známou cestou k jailbreaku modchip: otvorenie konzoly a napájkovanie ďalšieho hardvéru. PROJECT ZERO existuje preto, aby hľadal chýbajúcu alternatívu: cestu čisto softvérovú, bez čipu, bez spájkovania, bez otvárania konzoly.',
      facts: [
        ['2018', 'Fusée Gelée: chyba bootrom na pôvodných Erista konzolách'],
        ['2018–2019', 'Opravené kusy, potom revízia Mariko (T210B01)'],
        ['Odvtedy', 'Modchipy sú jediná známa cesta na Mariko'],
        ['Modchip znamená', 'Otvorenie konzoly, spájkovanie, pridaný hardvér'],
        ['Software-only znamená', 'Bez čipu, bez spájkovania, konzola zostáva zatvorená'],
        ['Misia', 'Nájsť čisto softvérovú cestu pre Mariko'],
      ],
      sections: [
        {
          heading: 'Éra Erista: Fusée Gelée',
          paragraphs: [
            'V roku 2018 výskumníci zverejnili Fusée Gelée, chybu v USB recovery režime bootrom čipu Tegra X1. Na pôvodných konzolách „Erista“ umožnila spustiť nepodpísaný kód veľmi skoro pri boote, skôr než ho reťaz dôvery mohla zastaviť — a keďže chyba žila v nemennej bootrom, Nintendo ju na už predaných kusoch nemohlo opraviť softvérovou aktualizáciou.',
            'Táto jediná hardvérová chyba definovala Switch homebrew na roky: kábel, payload a konzola bola otvorená. Nintendu zároveň ukázala presne to, kde bol najslabší článok.',
          ],
        },
        {
          heading: 'Odpoveď Nintenda: opravené kusy a Mariko',
          paragraphs: [
            'Nintendo najprv dodávalo kusy s opravenou chybou bootrom a potom vymenilo samotný čip: revízia T210B01 „Mariko“ zatvorila dieru v recovery režime priamo v kremíku a sprísnila boot proces. Každý Switch Lite, OLED aj revidovaný štandardný model odvtedy stojí na tomto spevnenom základe.',
            'So zatvorenými dverami bootrom funguje reťaz dôvery tak, ako bola navrhnutá: beží len podpísaný kód, poistky blokujú downgrade a sandbox drží. Jednoduchá softvérová cesta jednoducho prestala existovať.',
          ],
          image: { src: '/images/exploded-view.svg', alt: 'Rozložená handheld konzola na vrstvy', tag: 'HARDVÉR MARIKO', caption: 'Mariko zatvorilo dieru v bootrom priamo v kremíku — oprava je fyzická, nie patch.' },
        },
        {
          heading: 'Roky modchipov',
          paragraphs: [
            'Pre Mariko a novšie konzoly je jedinou známou cestou k jailbreaku modchip: malá pridaná doska napájkovaná vnútri konzoly, ktorá zasahuje do boot procesu na hardvérovej úrovni, typicky glitchovaním procesora v presnom okamihu. Funguje to, ale znamená to otvorenie konzoly, jemné spájkovanie, ďalšie náklady, riziko poškodenia a stratu záruky.',
            'Pre väčšinu majiteľov je to tvrdá stopka. Konzola, ktorú nemôžete otvoriť — alebo nechcete riskovať — zostáva zamknutá, nech chcete na vlastnom zariadení robiť akýkoľvek legitímny homebrew, zachovávanie hier či výskum.',
          ],
        },
        {
          heading: 'Čo by znamenalo „čisto softvérovo“',
          paragraphs: [
            'Čisto softvérový jailbreak nepotrebuje čip ani spájkovanie. Začínal by od niečoho, čo konzola už prijíma — webovej stránky, sieťovej služby, mediálneho súboru, systémového appletu — a reťazil by zdokumentované slabiny, kým by mohol bežať nepodpísaný kód. Konzola zostáva zatvorená; cestou sú dáta, nie hardvér.',
            'Presne k tomu PROJECT ZERO smeruje. Študujeme systém vrstvu po vrstve, publikujeme dôkazy a ďalej tlačíme na švy — parsery, služby a applety, kde sa nedôveryhodné dáta stretávajú s dôveryhodným kódom.',
          ],
          bullets: [
            'Bez modchipu, bez spájkovania, bez otvárania konzoly',
            'Začína od obsahu, ktorý sériový systém už spracúva',
            'Musí prežiť reťaz dôvery, sandbox aj aktualizácie',
            'Cieľ, ktorý poháňa každý náš experiment',
          ],
        },
      ],
    },
  },
  {
    slug: 'methods',
    nav: { en: 'Methods', sk: 'Metódy' },
    en: {
      kicker: 'GUIDE / RESEARCH METHODS',
      title: 'How the research works',
      intro:
        'Security research is mostly patience made systematic: map the system, form a hypothesis, test it carefully, and write down exactly what happened. These are the methods PROJECT ZERO uses to study Mariko — all from public information and our own devices.',
      facts: [
        ['Approach', 'Evidence first, reproducible methods'],
        ['Sources', 'Public documentation, own consoles, own analysis'],
        ['Tools', 'Static analysis, version diffing, careful testing'],
        ['Recording', 'Model + firmware noted for every observation'],
        ['Sharing', 'Findings documented on GitHub and Discord'],
      ],
      sections: [
        {
          heading: 'Mapping before touching',
          paragraphs: [
            'Before testing anything, we map. Which system modules exist, which services they expose, which applets parse which kinds of content, what changed in the latest firmware. A good map turns a huge system into a list of concrete questions — and shows where untrusted data crosses into trusted code.',
          ],
          image: { src: '/images/hardware-blocks.svg', alt: 'Block diagram of console hardware components and their connections', tag: 'HARDWARE BLOCKS', caption: 'Every component and connection, mapped before any experiment.' },
        },
        {
          heading: 'Static analysis and version diffing',
          paragraphs: [
            'Static analysis means reading compiled code without running it: following functions, checking how input lengths are validated, tracing where data from a web page or a file can reach. Comparing two firmware versions side by side highlights exactly what Nintendo changed — often the most informative signal available.',
            'AI tools help us read faster and document better, but every claim is verified by a human against the actual code. Speed is useful; unverified confidence is not.',
          ],
        },
        {
          heading: 'Careful dynamic testing',
          paragraphs: [
            'Hypotheses that survive static reading are tested on our own consoles with controlled inputs: crafted web content in the browser applet, unusual network responses, edge-case media files. We record the console model, firmware, exact steps and observed behaviour — including the many times the answer is simply “nothing happened”.',
            'A crash is data, not a trophy. It tells us a parser reached a state its authors did not intend, and the work is understanding precisely why.',
          ],
          image: { src: '/images/display-panel.svg', alt: 'Macro detail of a handheld console LCD display and its pixel layers', tag: 'DISPLAY', caption: 'What the screen shows is the last step of a long chain — we trace the whole chain.' },
        },
        {
          heading: 'Evidence standards',
          paragraphs: [
            'Every observation is labelled by strength: confirmed, observed, inferred, hypothesis, not tested, refuted. Results are never transferred between firmware versions or console models without matching evidence. Negative results are recorded too, so nobody repeats dead ends.',
          ],
          bullets: [
            'Exact model and firmware for every result',
            'Steps anyone on the team can repeat',
            'Logs and screenshots attached to claims',
            'Hypotheses clearly separated from findings',
          ],
        },
        {
          heading: 'Community research',
          paragraphs: [
            'PROJECT ZERO is community-led: people with different consoles, firmware versions and skills test the same questions from different angles. Coordination happens on Discord, documentation on GitHub. If you want to help map, test or document, that is exactly where to start.',
          ],
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / VÝSKUMNÉ METÓDY',
      title: 'Ako výskum funguje',
      intro:
        'Bezpečnostný výskum je zväčša trpezlivosť urobená systematicky: zmapovať systém, vytvoriť hypotézu, opatrne ju otestovať a zapísať presne to, čo sa stalo. Toto sú metódy, ktorými PROJECT ZERO skúma Mariko — všetko z verejných informácií a na vlastných zariadeniach.',
      facts: [
        ['Prístup', 'Dôkazy na prvom mieste, reprodukovateľné metódy'],
        ['Zdroje', 'Verejná dokumentácia, vlastné konzoly, vlastná analýza'],
        ['Nástroje', 'Statická analýza, porovnávanie verzií, opatrné testovanie'],
        ['Záznamy', 'Model + firmvér pri každom pozorovaní'],
        ['Zdieľanie', 'Nálezy dokumentované na GitHube a Discorde'],
      ],
      sections: [
        {
          heading: 'Mapovanie pred dotýkaním',
          paragraphs: [
            'Pred testovaním čohokoľvek mapujeme. Ktoré systémové moduly existujú, ktoré služby vystavujú, ktoré applety spracúvajú aké druhy obsahu, čo sa zmenilo v najnovšom firmvéri. Dobrá mapa mení obrovský systém na zoznam konkrétnych otázok — a ukazuje, kde nedôveryhodné dáta prechádzajú do dôveryhodného kódu.',
          ],
          image: { src: '/images/hardware-blocks.svg', alt: 'Bloková schéma komponentov konzoly a ich prepojení', tag: 'BLOKY HARDVÉRU', caption: 'Každý komponent a prepojenie, zmapované pred akýmkoľvek experimentom.' },
        },
        {
          heading: 'Statická analýza a porovnávanie verzií',
          paragraphs: [
            'Statická analýza znamená čítať skompilovaný kód bez jeho spúšťania: sledovať funkcie, kontrolovať, ako sa overujú dĺžky vstupov, stopovať, kam sa dáta z webovej stránky alebo súboru môžu dostať. Porovnanie dvoch verzií firmvéru vedľa seba zvýrazní presne to, čo Nintendo zmenilo — často najinformatívnejší dostupný signál.',
            'AI nástroje nám pomáhajú čítať rýchlejšie a lepšie dokumentovať, ale každé tvrdenie overuje človek voči skutočnému kódu. Rýchlosť je užitočná; neoverená istota nie.',
          ],
        },
        {
          heading: 'Opatrné dynamické testovanie',
          paragraphs: [
            'Hypotézy, ktoré prežijú statické čítanie, testujeme na vlastných konzolách s kontrolovanými vstupmi: upravený webový obsah v prehliadačovom applete, nezvyčajné sieťové odpovede, hraničné mediálne súbory. Zaznamenávame model konzoly, firmvér, presné kroky a pozorované správanie — vrátane mnohých prípadov, keď je odpoveď jednoducho „nič sa nestalo“.',
            'Pád je dáta, nie trofej. Hovorí nám, že parser dosiahol stav, ktorý jeho autori nezamýšľali, a prácou je pochopiť presne prečo.',
          ],
          image: { src: '/images/display-panel.svg', alt: 'Makro detail LCD displeja handheld konzoly a jeho pixelových vrstiev', tag: 'DISPLEJ', caption: 'To, čo obrazovka ukazuje, je posledný krok dlhej reťaze — my stopujeme celú reťaz.' },
        },
        {
          heading: 'Štandardy dôkazov',
          paragraphs: [
            'Každé pozorovanie je označené podľa sily: potvrdené, pozorované, odvodené, hypotéza, netestované, vyvrátené. Výsledky sa nikdy neprenášajú medzi verziami firmvéru ani modelmi konzol bez zodpovedajúcich dôkazov. Zaznamenávajú sa aj negatívne výsledky, aby nikto neopakoval slepé uličky.',
          ],
          bullets: [
            'Presný model a firmvér pri každom výsledku',
            'Kroky, ktoré môže zopakovať ktokoľvek z tímu',
            'Logy a snímky obrazovky priložené k tvrdeniam',
            'Hypotézy jasne oddelené od nálezov',
          ],
        },
        {
          heading: 'Komunitný výskum',
          paragraphs: [
            'PROJECT ZERO vedie komunita: ľudia s rôznymi konzolami, verziami firmvéru a zručnosťami testujú tie isté otázky z rôznych uhlov. Koordinácia prebieha na Discorde, dokumentácia na GitHube. Ak chcete pomôcť mapovať, testovať alebo dokumentovať, presne tam treba začať.',
          ],
        },
      ],
    },
  },
  {
    slug: 'gallery',
    nav: { en: 'Gallery', sk: 'Galéria' },
    en: {
      kicker: 'GUIDE / GALLERY',
      title: 'Inside Mariko: visual gallery',
      intro:
        'Original renders, diagrams and schematics of the hardware and system we study — from the silicon die to the boot chain. Every image on this site was created for PROJECT ZERO.',
      facts: [
        ['Artwork', 'Original renders and diagrams'],
        ['Subjects', 'Chip, board, controllers, system layers'],
        ['Diagrams', 'Boot chain, services, sandbox, updates'],
      ],
      sections: [
        {
          heading: 'The console',
          paragraphs: ['The target platform in its three modes, and the layers it is built from.'],
          image: { src: '/images/switch-hero.svg', alt: 'Nintendo Switch console with neon red and blue Joy-Con controllers', tag: 'MARIKO · HAC-001(-01)', caption: 'The Mariko console — the platform this research focuses on.' },
        },
        {
          heading: 'Power and ports',
          paragraphs: ['Battery, power management and the USB-C connection that charges, docks and talks to accessories.'],
          image: { src: '/images/battery-power.svg', alt: 'Lithium battery and power circuitry inside a handheld console', tag: 'BATTERY', caption: '4,310 mAh and the circuitry that negotiates power, heat and performance.' },
        },
        {
          heading: 'Connection points',
          paragraphs: ['USB-C carries charging, video and data. Every connector is also an interface the system must parse defensively.'],
          image: { src: '/images/usb-c-port.svg', alt: 'Macro view of a USB-C port and docking contacts on a console', tag: 'USB-C', caption: 'One port for power, video and data — and a parser behind each role.' },
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / GALÉRIA',
      title: 'Vnútri Mariko: vizuálna galéria',
      intro:
        'Originálne rendery, diagramy a schémy hardvéru a systému, ktorý skúmame — od kremíkového čipu po boot chain. Každý obrázok na tomto webe vznikol pre PROJECT ZERO.',
      facts: [
        ['Grafika', 'Originálne rendery a diagramy'],
        ['Témy', 'Čip, doska, ovládače, vrstvy systému'],
        ['Diagramy', 'Boot chain, služby, sandbox, aktualizácie'],
      ],
      sections: [
        {
          heading: 'Konzola',
          paragraphs: ['Cieľová platforma v troch režimoch a vrstvy, z ktorých je postavená.'],
          image: { src: '/images/switch-hero.svg', alt: 'Konzola Nintendo Switch s neonovo červeným a modrým Joy-Conom', tag: 'MARIKO · HAC-001(-01)', caption: 'Mariko konzola — platforma, na ktorú sa výskum zameriava.' },
        },
        {
          heading: 'Napájanie a porty',
          paragraphs: ['Batéria, správa napájania a USB-C spojenie, ktoré nabíja, dockuje a komunikuje s príslušenstvom.'],
          image: { src: '/images/battery-power.svg', alt: 'Lítiová batéria a napájacie obvody vnútri handheld konzoly', tag: 'BATÉRIA', caption: '4 310 mAh a obvody, ktoré vyjednávajú výkon, teplo a výdrž.' },
        },
        {
          heading: 'Prípojné body',
          paragraphs: ['USB-C nesie nabíjanie, video aj dáta. Každý konektor je zároveň rozhranie, ktoré systém musí spracúvať defenzívne.'],
          image: { src: '/images/usb-c-port.svg', alt: 'Makro záber USB-C portu a dokovacích kontaktov konzoly', tag: 'USB-C', caption: 'Jeden port pre napájanie, video a dáta — a parser za každou rolou.' },
        },
      ],
    },
  },
  {
    slug: 'glossary',
    nav: { en: 'Glossary', sk: 'Slovník' },
    en: {
      kicker: 'GUIDE / GLOSSARY',
      title: 'Glossary: the language of the system',
      intro:
        'Bootrom, sysmodule, applet, fuse, sandbox — the vocabulary of Switch research, explained in plain words.',
      facts: [
        ['Terms', 'Hardware, system and security basics'],
        ['Audience', 'Curious readers, new researchers'],
      ],
      sections: [
        {
          heading: 'Hardware terms',
          paragraphs: ['The physical foundation everything else stands on.'],
          bullets: [
            'SoC — system-on-chip: CPU, GPU and controllers on one piece of silicon (Tegra X1).',
            'Erista / Mariko — the original T210 chip revision and its hardened T210B01 successor.',
            'BootROM — immutable first code inside the chip; starts the chain of trust.',
            'Fuse — a one-way physical counter in the chip; used to block firmware downgrades.',
            'eMMC — the internal flash storage holding system, games and saves.',
            'HD Rumble — the Joy-Con vibration system with fine, textured feedback.',
          ],
        },
        {
          heading: 'System terms',
          paragraphs: ['How Horizon OS organises software.'],
          bullets: [
            'Kernel — the small privileged core managing memory, processes and IPC.',
            'Sysmodule — a background system service owning one domain (files, network, input…).',
            'Applet — a system program with limited privileges: home menu, settings, web views.',
            'IPC — inter-process communication; how games ask services for things.',
            'Title — any installed program: a game, an applet or a system component.',
            'NPDM — metadata declaring what a title is allowed to do.',
          ],
        },
        {
          heading: 'Security terms',
          paragraphs: ['The concepts behind the locked door — and the search for a software key.'],
          bullets: [
            'Chain of trust — each boot stage verifies the next before running it.',
            'Code signing — cryptographic proof that software is genuine and unmodified.',
            'Sandbox — isolation that keeps a title inside its declared permissions.',
            'Modchip — added hardware soldered inside the console to interfere with boot.',
            'Software-only jailbreak — running unsigned code through software weaknesses alone, console unopened.',
            'Payload — code delivered to run at an early, privileged stage (Erista era).',
            'Parser — code that interprets structured input; a classic place for bugs.',
            'Firmware diffing — comparing versions to see exactly what changed.',
          ],
        },
      ],
    },
    sk: {
      kicker: 'SPRIEVODCA / SLOVNÍK',
      title: 'Slovník: jazyk systému',
      intro:
        'Bootrom, sysmodul, applet, poistka, sandbox — slovná zásoba výskumu Switchu, vysvetlená jednoduchými slovami.',
      facts: [
        ['Pojmy', 'Základy hardvéru, systému a bezpečnosti'],
        ['Pre koho', 'Zvedaví čitatelia, noví výskumníci'],
      ],
      sections: [
        {
          heading: 'Hardvérové pojmy',
          paragraphs: ['Fyzický základ, na ktorom stojí všetko ostatné.'],
          bullets: [
            'SoC — systém na čipe: CPU, GPU a radiče na jednom kuse kremíka (Tegra X1).',
            'Erista / Mariko — pôvodná revízia čipu T210 a jej spevnený nástupca T210B01.',
            'BootROM — nemenný prvý kód vnútri čipu; začína reťaz dôvery.',
            'Poistka (fuse) — jednosmerné fyzické počítadlo v čipe; blokuje downgrade firmvéru.',
            'eMMC — interné flash úložisko so systémom, hrami a uloženými pozíciami.',
            'HD Rumble — vibračný systém Joy-Conu s jemnou, textúrovanou odozvou.',
          ],
        },
        {
          heading: 'Systémové pojmy',
          paragraphs: ['Ako Horizon OS organizuje softvér.'],
          bullets: [
            'Kernel — malé privilegované jadro spravujúce pamäť, procesy a IPC.',
            'Sysmodul — systémová služba na pozadí vlastniaca jednu oblasť (súbory, sieť, vstupy…).',
            'Applet — systémový program s obmedzenými privilégiami: domovské menu, nastavenia, webové zobrazenia.',
            'IPC — komunikácia medzi procesmi; tak hry žiadajú služby o veci.',
            'Titul — akýkoľvek nainštalovaný program: hra, applet alebo systémový komponent.',
            'NPDM — metadáta deklarujúce, čo titul smie robiť.',
          ],
        },
        {
          heading: 'Bezpečnostné pojmy',
          paragraphs: ['Koncepty za zamknutými dverami — a hľadanie softvérového kľúča.'],
          bullets: [
            'Reťaz dôvery — každá boot fáza overí ďalšiu, kým ju spustí.',
            'Podpisovanie kódu — kryptografický dôkaz, že softvér je pravý a nezmenený.',
            'Sandbox — izolácia držaca titul vnútri jeho deklarovaných oprávnení.',
            'Modchip — pridaný hardvér napájkovaný vnútri konzoly, zasahujúci do bootu.',
            'Čisto softvérový jailbreak — spustenie nepodpísaného kódu len cez softvérové slabiny, konzola neotvorená.',
            'Payload — kód doručený na spustenie vo skorej, privilegovanej fáze (éra Erista).',
            'Parser — kód interpretujúci štruktúrovaný vstup; klasické miesto chýb.',
            'Porovnávanie firmvéru — porovnávanie verzií, aby bolo vidieť presne to, čo sa zmenilo.',
          ],
        },
      ],
    },
  },
];

export function getGuidePage(slug: string): GuidePage | undefined {
  return guidePages.find((page) => page.slug === slug);
}

export function guideContent(page: GuidePage, locale: Locale): GuidePageContent {
  if (locale === 'en') return page.en;
  if (locale === 'sk') return page.sk;
  return guideI18n[locale]?.[page.slug as GuideSlug] ?? page.en;
}

export function guideNavLabel(page: GuidePage, locale: Locale): string {
  if (locale === 'en') return page.nav.en;
  if (locale === 'sk') return page.nav.sk;
  return guideI18n[locale]?.[page.slug as GuideSlug]?.nav ?? page.nav.en;
}
