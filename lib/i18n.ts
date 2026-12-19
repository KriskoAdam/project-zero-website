// Aggregated translations for guide pages, UI strings and research articles.
// English and Slovak live here / in guide.ts; es, de, fr, pt and ja live in
// their own modules. Every locale is fully translated — no English fallback.
import type { Locale } from './content';
import type { GuidePageContent } from './guide';
import { guideEs, uiEs, researchEs } from './i18n-es';
import { guideDe, uiDe, researchDe } from './i18n-de';
import { guideFr, uiFr, researchFr } from './i18n-fr';
import { guidePt, uiPt, researchPt } from './i18n-pt';
import { guideJa, uiJa, researchJa } from './i18n-ja';

export type GuideSlug =
  | 'hardware'
  | 'system'
  | 'security'
  | 'firmware'
  | 'jailbreak-history'
  | 'methods'
  | 'gallery'
  | 'glossary';

export const guideI18n: Partial<
  Record<Locale, Record<GuideSlug, { nav: string } & GuidePageContent>>
> = {
  es: guideEs,
  de: guideDe,
  fr: guideFr,
  pt: guidePt,
  ja: guideJa,
};

export type ResearchSlug = 'research' | 'mariko-security' | 'firmware-analysis';

export type ResearchContent = {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  title: string;
  description: string;
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
};

const uiEn = {
  continueGuide: 'CONTINUE THE GUIDE',
  backToProjectZero: 'Back to PROJECT ZERO',
  footerDisclaimer:
    'PROJECT ZERO is an independent research project focused on a software-only jailbreak for Nintendo Switch Mariko — no modchip, no soldering, no opening the console.',
  independentResearch: 'Independent security research',
  galleryCaptions: [
    'The Mariko console',
    'NVIDIA Tegra X1 chip',
    'Inside the silicon',
    'Console layer by layer',
    'Motherboard map',
    'Hardware block diagram',
    'Inside a Joy-Con',
    'Three ways to play',
    'Docked to a TV',
    'Heat pipes and fan',
    'Display layers',
    'Battery and power circuitry',
    'Wi-Fi / Bluetooth module',
    'Game card and microSD',
    'USB-C and dock contacts',
    'Chain of trust diagram',
    'Operating system layers',
    'System service map',
    'Title sandbox model',
    'Firmware update flow',
    'Firmware timeline',
  ],
  researchNotesKicker: 'PROJECT ZERO / RESEARCH NOTES',
  updatedPrefix: 'Independent research · Updated',
  continueReading: 'CONTINUE READING',
  readResearchNote: 'Read research note',
  home: {
    hwKicker: 'HARDWARE / INSIDE MARIKO',
    hwTitle: 'Inside the console: chip, board, layers',
    hwLead:
      'Original visualizations of the hardware we study — from the NVIDIA Tegra chip and its silicon interior to the console taken apart layer by layer.',
    tegraCaption: 'The heart of the Mariko console — the T210B01 revision this research focuses on.',
    siliconTitle: 'Inside the silicon',
    siliconCaption: 'The processor interior: CPU cores, GPU clusters, cache arrays and interconnect buses.',
    threeModesTitle: 'Three ways to play',
    threeModesCaption: 'Handheld, tabletop and docked — each mode changes how the system behaves.',
    explodedTitle: 'The console, layer by layer',
    explodedCaption: 'Display, motherboard, battery and shell — every layer is its own research surface.',
    motherboardTitle: 'Motherboard map',
    motherboardCaption: 'Processor, LPDDR4 memory, eMMC storage and wireless modules on a single board.',
    timelineTitle: 'Firmware timeline',
    timelineCaption: 'From 1.0.0 to 23.6.0 — comparing versions shows what actually changed.',
    switchCaption: 'The target platform of PROJECT ZERO research.',
    guideKickerSuffix: 'THE WHOLE SYSTEM',
    guideTitle: 'Understand the whole Switch: hardware, system, security',
    guideLead:
      'A complete guide to how the console works — from the silicon and boot chain through Horizon OS and its services to the history of the jailbreak and why Mariko still waits for a software-only path with no modchip.',
    researchKicker: 'RESEARCH LIBRARY / TECHNICAL GUIDES',
    researchTitle: 'Explore Nintendo Switch Mariko security research',
    researchLead:
      'Read focused research notes on the Mariko security scope, firmware analysis and the methods used by PROJECT ZERO. Each page separates documented observations from open hypotheses.',
    card1Title: 'Nintendo Switch Mariko Security Research',
    card1Text: 'Research goals, scope, methodology, evidence standards and the current project status.',
    card1Link: 'Read research overview',
    card2Title: 'Mariko Security Architecture',
    card2Text: 'Hardware scope, platform distinctions and the limits of applying older Switch findings to Mariko.',
    card2Link: 'Explore Mariko security',
    card3Title: 'Firmware & BrowserDll Analysis',
    card3Text: 'Component mapping, WebKit research, version comparisons and static-analysis evidence.',
    card3Link: 'Read firmware analysis',
    altTegra: 'NVIDIA Tegra X1 processor chip on a circuit board',
    altSilicon: 'Silicon die interior of a processor chip showing CPU and GPU blocks',
    altJoycon: 'Illustration of red and blue Joy-Con controllers beside a docked console',
    altExploded: 'Exploded view of a handheld console separated into screen, motherboard, battery and shell layers',
    altMotherboard: 'Schematic illustration of the console motherboard with processor, memory and storage chips',
    altTimeline: 'Timeline of Horizon OS firmware versions from 1.0.0 to 23.6.0',
    altSwitch: 'Nintendo Switch console with neon red and blue Joy-Con controllers',
  },
  supportNote:
    'Contributions directly fund the research: AI subscriptions, tokens and tools that power the work toward a software-only jailbreak for Mariko.',
};

const uiSk: typeof uiEn = {
  continueGuide: 'POKRAČUJTE V SPRIEVODCOVI',
  backToProjectZero: 'Späť na PROJECT ZERO',
  footerDisclaimer:
    'PROJECT ZERO je nezávislý výskumný projekt zameraný na čisto softvérový jailbreak pre Nintendo Switch Mariko — bez modchipu, bez spájkovania, bez otvárania konzoly.',
  independentResearch: 'Nezávislý bezpečnostný výskum',
  galleryCaptions: [
    'Mariko konzola',
    'Čip NVIDIA Tegra X1',
    'Rez čipom',
    'Konzola vrstvu po vrstve',
    'Mapa základnej dosky',
    'Bloková schéma hardvéru',
    'Vnútri Joy-Conu',
    'Tri režimy hrania',
    'Dock a TV',
    'Heatpipe a ventilátor',
    'Vrstvy displeja',
    'Batéria a napájacie obvody',
    'Wi-Fi / Bluetooth modul',
    'Herná karta a microSD',
    'USB-C a dokovacie kontakty',
    'Diagram reťaze dôvery',
    'Vrstvy operačného systému',
    'Mapa systémových služieb',
    'Model sandboxu titulu',
    'Tok aktualizácie firmvéru',
    'Časová os firmvéru',
  ],
  researchNotesKicker: 'PROJECT ZERO / VÝSKUMNÉ POZNÁMKY',
  updatedPrefix: 'Nezávislý výskum · Aktualizované',
  continueReading: 'ČÍTAJTE ĎALEJ',
  readResearchNote: 'Prečítať výskumnú poznámku',
  home: {
    hwKicker: 'HARDVÉR / VNÚTRI MARIKO',
    hwTitle: 'Vnútri konzoly: čip, doska, vrstvy',
    hwLead:
      'Originálne vizualizácie hardvéru, ktorý skúmame — od NVIDIA Tegra čipu cez jeho kremíkové vnútro až po rozloženú konzolu.',
    tegraCaption: 'Srdce Mariko konzoly — revízia T210B01, na ktorú sa výskum zameriava.',
    siliconTitle: 'Rez čipom',
    siliconCaption: 'Kremíkové vnútro procesora: jadrá CPU, GPU klastre, cache a zbernice.',
    threeModesTitle: 'Tri režimy hrania',
    threeModesCaption: 'Handheld, tabletop aj dock — každý režim mení správanie systému.',
    explodedTitle: 'Konzola rozložená na vrstvy',
    explodedCaption: 'Displej, základná doska, batéria a kryt — každá vrstva je samostatný výskumný povrch.',
    motherboardTitle: 'Mapa základnej dosky',
    motherboardCaption: 'Procesor, LPDDR4 pamäť, eMMC úložisko a bezdrôtové moduly na jednej doske.',
    timelineTitle: 'Časová os firmvéru',
    timelineCaption: 'Od 1.0.0 po 23.6.0 — porovnávanie verzií ukazuje, čo sa skutočne zmenilo.',
    switchCaption: 'Cieľová platforma výskumu PROJECT ZERO.',
    guideKickerSuffix: 'CELÝ SYSTÉM',
    guideTitle: 'Pochopte celý Switch: hardvér, systém, bezpečnosť',
    guideLead:
      'Kompletný sprievodca tým, ako konzola funguje — od kremíkového čipu a boot chain cez Horizon OS a služby až po históriu jailbreaku a dôvod, prečo Mariko dodnes čaká na čisto softvérovú cestu bez modchipu.',
    researchKicker: 'VÝSKUMNÁ KNIŽNICA / TECHNICKÍ SPRIEVODCOVIA',
    researchTitle: 'Preskúmajte výskum bezpečnosti Nintenda Switch Mariko',
    researchLead:
      'Prečítajte si zamerané výskumné poznámky o rozsahu bezpečnosti Mariko, analýze firmvéru a metódach projektu PROJECT ZERO. Každá stránka oddeľuje zdokumentované pozorovania od otvorených hypotéz.',
    card1Title: 'Výskum bezpečnosti Nintenda Switch Mariko',
    card1Text: 'Ciele výskumu, rozsah, metodológia, štandardy dôkazov a aktuálny stav projektu.',
    card1Link: 'Prečítať prehľad výskumu',
    card2Title: 'Bezpečnostná architektúra Mariko',
    card2Text: 'Rozsah hardvéru, rozdiely platforiem a hranice prenášania starších zistení o Switchi na Mariko.',
    card2Link: 'Preskúmať bezpečnosť Mariko',
    card3Title: 'Analýza firmvéru a BrowserDll',
    card3Text: 'Mapovanie komponentov, výskum WebKitu, porovnávanie verzií a dôkazy zo statickej analýzy.',
    card3Link: 'Prečítať analýzu firmvéru',
    altTegra: 'Procesorový čip NVIDIA Tegra X1 na doske plošných spojov',
    altSilicon: 'Kremíkové vnútro procesorového čipu s blokmi CPU a GPU',
    altJoycon: 'Ilustrácia červeného a modrého Joy-Con ovládača vedľa konzoly v docku',
    altExploded: 'Rozložený pohľad na handheld konzolu oddelenú na vrstvy displeja, základnej dosky, batérie a krytu',
    altMotherboard: 'Schematická ilustrácia základnej dosky konzoly s procesorom, pamäťou a úložiskom',
    altTimeline: 'Časová os verzií firmvéru Horizon OS od 1.0.0 po 23.6.0',
    altSwitch: 'Konzola Nintendo Switch s neónovo červeným a modrým Joy-Con ovládačom',
  },
  supportNote:
    'Príspevky priamo financujú výskum: AI predplatné, tokeny a nástroje, ktoré poháňajú prácu na čisto softvérovom jailbreaku pre Mariko.',
};

export type UiStrings = typeof uiEn;

export const uiByLocale: Record<Locale, UiStrings> = {
  en: uiEn,
  sk: uiSk,
  es: uiEs,
  de: uiDe,
  fr: uiFr,
  pt: uiPt,
  ja: uiJa,
};

const researchEn: Record<ResearchSlug, ResearchContent> = {
  research: {
    metaTitle: 'Nintendo Switch Mariko Security Research | PROJECT ZERO',
    metaDescription:
      'Explore PROJECT ZERO’s independent research into Nintendo Switch Mariko security, firmware analysis, browser components, reverse engineering and evidence-based investigation.',
    ogTitle: 'Nintendo Switch Mariko Security Research',
    ogDescription: 'Independent, evidence-led research into Nintendo Switch Mariko security.',
    title: 'Nintendo Switch Mariko Security Research',
    description:
      'PROJECT ZERO is an independent, community-driven effort to investigate the security architecture of the stock Nintendo Switch V2 / Mariko platform. This page explains the research scope, methods, evidence standards and current limitations.',
    sections: [
      {
        heading: 'What this research is trying to establish',
        paragraphs: [
          'The project works toward unsigned native code and homebrew on a stock Nintendo Switch V2 / Mariko system through a software-only route, without a modchip or hardware modification.',
          'The exact hardware identity of the physical target has not been independently verified. Firmware version references are treated according to their evidence source rather than assumed to be cryptographic attestation.',
        ],
      },
      {
        heading: 'Research areas',
        paragraphs: [
          'Work has covered public browser and applet metadata, BrowserDll and openWeb artifact analysis, USB/MTP behavior, binary-inspection tooling, public exploit claims, and synthetic differential testing. Each area has different evidentiary limits.',
        ],
        bullets: [
          'Browser and WebKit component analysis, including TLS, certificate and CRL behavior.',
          'Firmware-version comparison and static inspection of supplied artifacts.',
          'Applet, service and IPC attack-surface review.',
          'Host-side parsers, disassembly tooling and reproducible test fixtures.',
          'Review of public vulnerability claims against the exact hardware and firmware scope.',
        ],
      },
      {
        heading: 'How findings are evaluated',
        paragraphs: [
          'A code pattern or suspicious static-analysis result is not automatically a vulnerability. The team distinguishes source metadata, static observations, reproducible host-side tests, physical-console observations, runtime reachability and a complete exploit chain.',
          'Synthetic test fixtures validate research tooling only. They are not evidence of a defect in Horizon OS. Public claims affecting other Switch revisions or firmware versions are not assumed to apply to Mariko.',
        ],
      },
      {
        heading: 'Current research status',
        paragraphs: [
          'The latest consolidated research summary, dated 16 December 2026, reports that PROJECT ZERO has not demonstrated a reproducible vulnerability, exploit primitive, privilege escalation, kernel exploit or complete stock-to-homebrew chain on the target Mariko / HOS 23.0.1 configuration.',
          'A conditional static allocation-failure pattern identified in supplied BrowserDll material remains a lead: page-facing reachability and runtime impact have not been established. Certificate/CRL paths and some IPC behavior also require further validation.',
        ],
      },
      {
        heading: 'Responsible and reproducible research',
        paragraphs: [
          'The project prioritizes documented evidence, bounded claims, repeatable host-side tests and clear statements of uncertainty. Public materials avoid presenting hypotheses as confirmed vulnerabilities and do not publish private console captures or proprietary firmware artifacts.',
          'The research repository maintains the detailed source-of-truth summary, consolidated reports, test code and sanitized supporting evidence. See the project repository for the latest status and contribution guidance.',
        ],
      },
    ],
  },
  'mariko-security': {
    metaTitle: 'Nintendo Switch Mariko Security Architecture | PROJECT ZERO',
    metaDescription:
      'An evidence-led overview of Nintendo Switch Mariko security research: hardware scope, boot-chain context, firmware components and why Erista findings do not automatically apply.',
    ogTitle: 'Nintendo Switch Mariko Security Architecture',
    ogDescription: 'Understanding the scope and limits of independent Mariko security research.',
    title: 'Nintendo Switch Mariko Security Architecture',
    description:
      'A research-oriented overview of the Nintendo Switch Mariko security scope, hardware and firmware distinctions, and the evidence required to substantiate a software security finding.',
    sections: [
      {
        heading: 'What does Mariko refer to?',
        paragraphs: [
          'Mariko is the platform name commonly associated with later Nintendo Switch hardware revisions, including the V2 model. Security research must distinguish this target from the original Erista-based Switch V1, Switch Lite, OLED and Switch 2. A result on one hardware family is not automatically transferable to another.',
          'For PROJECT ZERO’s physical target, the model is owner-described as Switch V2 / Mariko. The exact silicon identity has not been independently attested, so the project preserves that qualification in its reports.',
        ],
      },
      {
        heading: 'Why hardware scope matters',
        paragraphs: [
          'The boot chain, mitigations, system components and vulnerability prerequisites can differ across hardware revisions. Historical vulnerabilities affecting unpatched Erista systems cannot be treated as evidence of a working route on patched Mariko hardware.',
          'A credible claim must identify the exact device family, firmware build, affected component, prerequisites, and a repeatable demonstration.',
        ],
      },
      {
        heading: 'Software-only research objective',
        paragraphs: [
          'The project investigates whether a stock system could reach unsigned native code without a modchip or physical modification. This requires more than a browser crash or a suspicious code path: a chain would need a demonstrated initial entry point and the necessary progression to the intended privilege and execution context.',
          'Building that chain is the core mission of PROJECT ZERO: a software-only path for Mariko, with no modchip and no hardware modification.',
        ],
      },
      {
        heading: 'Evidence boundaries',
        paragraphs: [
          'USB enumeration, standard read-only MTP metadata, public title metadata, static binary inspection and synthetic test results each establish only what was directly observed. For example, a service permission listed in metadata does not prove that the service is invoked or that it exposes an exploitable primitive.',
          'The project records uncertainty explicitly and separates physical-console observations from analysis of supplied firmware artifacts and third-party metadata.',
        ],
      },
    ],
  },
  'firmware-analysis': {
    metaTitle: 'Nintendo Switch Firmware & BrowserDll Analysis | PROJECT ZERO',
    metaDescription:
      'How PROJECT ZERO studies Nintendo Switch firmware metadata, BrowserDll, openWeb, WebKit components, certificate handling and static-analysis evidence.',
    ogTitle: 'Nintendo Switch Firmware & BrowserDll Analysis',
    ogDescription: 'Methods and evidence limits in independent Switch firmware research.',
    title: 'Nintendo Switch Firmware and BrowserDll Analysis',
    description:
      'A technical introduction to PROJECT ZERO’s firmware research workflow, including component mapping, BrowserDll and openWeb analysis, version comparisons, and the difference between static leads and validated vulnerabilities.',
    sections: [
      {
        heading: 'Mapping the relevant system components',
        paragraphs: [
          'The project distinguishes the Wi-Fi Web Auth applet executable openWeb from BrowserDll, a separate shared SystemData component. Correct component mapping matters because a title ID, package revision or firmware label can refer to different layers of the system.',
          'Public update metadata is useful for locating candidate components and understanding version changes. It is not equivalent to inspecting an authenticated executable or proving that a component is present and unchanged on a particular physical console.',
        ],
      },
      {
        heading: 'Static analysis and version comparison',
        paragraphs: [
          'Static analysis can identify code paths, imported interfaces, strings, control-flow patterns and changes between supplied artifact revisions. These observations help prioritize hypotheses, but they do not establish that an input is attacker-controlled, that a path is reachable from the applet, or that a defect has security impact.',
          'PROJECT ZERO has reviewed supplied BrowserDll material labelled HOS 23.0.0 and 23.5.0, alongside bounded openWeb and system reviews for HOS 23.0.1. Findings must retain their original artifact labels and must not be silently attributed to another firmware version.',
        ],
      },
      {
        heading: 'WebKit, TLS and certificate handling',
        paragraphs: [
          'The browser-related research includes WebCore behavior, TLS and certificate/CRL enforcement paths, and interactions between browser components. Certificate metadata or a blocklist entry alone does not demonstrate a bypass; the parsing, matching, policy decision and runtime call path all matter.',
          'Some certificate and CRL paths remain partly unresolved. The project does not claim a verified TLS bypass or browser-to-native execution chain.',
        ],
      },
      {
        heading: 'From a static lead to a validated finding',
        paragraphs: [
          'A static allocation-failure pattern in supplied 23.5.0 BrowserDll material is currently treated as conditional. Its page-facing reachability and runtime impact have not been established. It is therefore a lead for further investigation, not a confirmed vulnerability.',
          'Validation would require a compatible and appropriately scoped runtime, a controlled trigger, a reliable observation of the relevant failure mode, repeatability, and a clear demonstration of security impact. Results from synthetic fixtures or a host-side compatibility harness must not be presented as target-console execution.',
        ],
      },
      {
        heading: 'Tooling and reproducibility',
        paragraphs: [
          'The repository includes host-side artifact parsers, ARM64 inspection tools, tests and synthetic fixtures. These tools help inspect bounded metadata and validate parser behavior. Their documented limitations include incomplete format support and the absence of a full Horizon loader or console runtime.',
          'For current evidence, closed leads, artifact status and priorities, consult RESEARCH_SUMMARY.md and the consolidated research report in the public repository.',
        ],
      },
    ],
  },
};

const researchSk: Record<ResearchSlug, ResearchContent> = {
  research: {
    metaTitle: 'Výskum bezpečnosti Nintenda Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Preskúmajte nezávislý výskum projektu PROJECT ZERO o bezpečnosti Nintenda Switch Mariko, analýze firmvéru, komponentoch prehliadača, reverznom inžinierstve a vyšetrovaní založenom na dôkazoch.',
    ogTitle: 'Výskum bezpečnosti Nintenda Switch Mariko',
    ogDescription: 'Nezávislý výskum bezpečnosti Nintenda Switch Mariko založený na dôkazoch.',
    title: 'Výskum bezpečnosti Nintenda Switch Mariko',
    description:
      'PROJECT ZERO je nezávislá komunitná iniciatíva, ktorá skúma bezpečnostnú architektúru sériovej platformy Nintendo Switch V2 / Mariko. Táto stránka vysvetľuje rozsah výskumu, metódy, štandardy dôkazov a súčasné obmedzenia.',
    sections: [
      {
        heading: 'Čo sa tento výskum snaží zistiť',
        paragraphs: [
          'Projekt smeruje k nepodepísanému natívnemu kódu a homebrew na sériovom systéme Nintendo Switch V2 / Mariko čisto softvérovou cestou, bez modchipu a bez hardvérovej úpravy.',
          'Presná hardvérová identita fyzického cieľa nebola nezávisle overená. Odkazy na verzie firmvéru sa posudzujú podľa zdroja dôkazov, nie ako kryptografické overenie.',
        ],
      },
      {
        heading: 'Oblasti výskumu',
        paragraphs: [
          'Práca pokrýva verejné metadáta prehliadača a appletov, analýzu artefaktov BrowserDll a openWeb, správanie USB/MTP, nástroje na inšpekciu binárnych súborov, verejné tvrdenia o exploitoch a syntetické diferenčné testovanie. Každá oblasť má iné dôkazné hranice.',
        ],
        bullets: [
          'Analýza komponentov prehliadača a WebKitu vrátane správania TLS, certifikátov a CRL.',
          'Porovnávanie verzií firmvéru a statická inšpekcia dodaných artefaktov.',
          'Prehľad útočného povrchu appletov, služieb a IPC.',
          'Parsery na strane hostiteľa, nástroje na disassemblovanie a reprodukovateľné testovacie prípravky.',
          'Preverovanie verejných tvrdení o zraniteľnostiach voči presnému rozsahu hardvéru a firmvéru.',
        ],
      },
      {
        heading: 'Ako sa zistenia vyhodnocujú',
        paragraphs: [
          'Vzorec v kóde alebo podozrivý výsledok statickej analýzy nie je automaticky zraniteľnosť. Tím rozlišuje zdrojové metadáta, statické pozorovania, reprodukovateľné testy na strane hostiteľa, pozorovania na fyzickej konzole, dosiahnuteľnosť za behu a kompletný reťazec exploitu.',
          'Syntetické testovacie prípravky overujú len výskumné nástroje. Nie sú dôkazom chyby v Horizon OS. Pri verejných tvrdeniach týkajúcich sa iných revízií Switchu alebo verzií firmvéru sa nepredpokladá, že platia aj pre Mariko.',
        ],
      },
      {
        heading: 'Aktuálny stav výskumu',
        paragraphs: [
          'Najnovšie konsolidované zhrnutie výskumu zo 16. decembra 2026 uvádza, že PROJECT ZERO zatiaľ nepreukázal reprodukovateľnú zraniteľnosť, exploit primitív, eskaláciu privilégií, kernel exploit ani kompletný reťazec od sériovej konzoly po homebrew na cieľovej konfigurácii Mariko / HOS 23.0.1.',
          'Podmienený statický vzorec zlyhania alokácie zistený v dodanom materiáli BrowserDll zostáva stopou: dosiahnuteľnosť zo stránky a dopad za behu zatiaľ neboli zistené. Cesty certifikátov/CRL a časť správania IPC si tiež vyžadujú ďalšie overenie.',
        ],
      },
      {
        heading: 'Zodpovedný a reprodukovateľný výskum',
        paragraphs: [
          'Projekt uprednostňuje zdokumentované dôkazy, ohraničené tvrdenia, opakovateľné testy na strane hostiteľa a jasné vyjadrenie neistoty. Verejné materiály neprezentujú hypotézy ako potvrdené zraniteľnosti a nezverejňujú súkromné záznamy z konzoly ani proprietárne artefakty firmvéru.',
          'Výskumný repozitár obsahuje podrobné zhrnutie ako zdroj pravdy, konsolidované reporty, testovací kód a sanitizované podporné dôkazy. Aktuálny stav a pokyny na prispievanie nájdete v repozitári projektu.',
        ],
      },
    ],
  },
  'mariko-security': {
    metaTitle: 'Bezpečnostná architektúra Nintenda Switch Mariko | PROJECT ZERO',
    metaDescription:
      'Prehľad výskumu bezpečnosti Nintenda Switch Mariko založený na dôkazoch: rozsah hardvéru, kontext boot chain, komponenty firmvéru a prečo zistenia o Erista neplatia automaticky.',
    ogTitle: 'Bezpečnostná architektúra Nintenda Switch Mariko',
    ogDescription: 'Pochopenie rozsahu a hraníc nezávislého výskumu bezpečnosti Mariko.',
    title: 'Bezpečnostná architektúra Nintenda Switch Mariko',
    description:
      'Výskumne orientovaný prehľad rozsahu bezpečnosti Nintenda Switch Mariko, rozdielov hardvéru a firmvéru a dôkazov potrebných na podloženie softvérového bezpečnostného zistenia.',
    sections: [
      {
        heading: 'Čo znamená Mariko?',
        paragraphs: [
          'Mariko je názov platformy bežne spájaný s novšími hardvérovými revíziami Nintenda Switch vrátane modelu V2. Bezpečnostný výskum musí tento cieľ odlíšiť od pôvodného Switchu V1 na báze Erista, Switch Lite, OLED a Switch 2. Výsledok na jednej rodine hardvéru nie je automaticky prenosný na inú.',
          'Pri fyzickom cieli projektu PROJECT ZERO majiteľ model opisuje ako Switch V2 / Mariko. Presná identita kremíka nebola nezávisle potvrdená, preto si projekt túto kvalifikáciu vo svojich reportoch zachováva.',
        ],
      },
      {
        heading: 'Prečo záleží na rozsahu hardvéru',
        paragraphs: [
          'Boot chain, mitigácie, systémové komponenty a predpoklady zraniteľností sa môžu medzi hardvérovými revíziami líšiť. Historické zraniteľnosti neopravených systémov Erista nemožno považovať za dôkaz funkčnej cesty na opravenom hardvéri Mariko.',
          'Dôveryhodné tvrdenie musí uvádzať presnú rodinu zariadenia, build firmvéru, dotknutý komponent, predpoklady a opakovateľnú demonštráciu.',
        ],
      },
      {
        heading: 'Cieľ čisto softvérového výskumu',
        paragraphs: [
          'Projekt skúma, či by sériový systém mohol dosiahnuť nepodepísaný natívny kód bez modchipu a bez fyzickej úpravy. To si vyžaduje viac než pád prehliadača alebo podozrivú cestu v kóde: reťazec by potreboval preukázaný počiatočný vstupný bod a potrebný postup k zamýšľanému privilégiu a kontextu vykonávania.',
          'Vybudovanie tohto reťazca je jadrom misie PROJECT ZERO: čisto softvérová cesta pre Mariko, bez modchipu a bez hardvérovej úpravy.',
        ],
      },
      {
        heading: 'Hranice dôkazov',
        paragraphs: [
          'Enumerácia USB, štandardné metadáta MTP len na čítanie, verejné metadáta titulov, statická inšpekcia binárnych súborov a syntetické výsledky testov dokazujú len to, čo bolo priamo pozorované. Napríklad oprávnenie služby uvedené v metadátach nedokazuje, že sa služba volá alebo že odhaľuje využiteľný primitív.',
          'Projekt neistotu zaznamenáva explicitne a oddeľuje pozorovania na fyzickej konzole od analýzy dodaných artefaktov firmvéru a metadát tretích strán.',
        ],
      },
    ],
  },
  'firmware-analysis': {
    metaTitle: 'Analýza firmvéru Nintenda Switch a BrowserDll | PROJECT ZERO',
    metaDescription:
      'Ako PROJECT ZERO študuje metadáta firmvéru Nintenda Switch, BrowserDll, openWeb, komponenty WebKitu, prácu s certifikátmi a dôkazy zo statickej analýzy.',
    ogTitle: 'Analýza firmvéru Nintenda Switch a BrowserDll',
    ogDescription: 'Metódy a hranice dôkazov v nezávislom výskume firmvéru Switchu.',
    title: 'Analýza firmvéru Nintenda Switch a BrowserDll',
    description:
      'Technický úvod do výskumného postupu projektu PROJECT ZERO pri firmvéri vrátane mapovania komponentov, analýzy BrowserDll a openWeb, porovnávania verzií a rozdielu medzi statickými stopami a overenými zraniteľnosťami.',
    sections: [
      {
        heading: 'Mapovanie relevantných systémových komponentov',
        paragraphs: [
          'Projekt rozlišuje spustiteľný súbor appletu Wi-Fi Web Auth openWeb od BrowserDll, samostatného zdieľaného komponentu SystemData. Správne mapovanie komponentov je dôležité, pretože title ID, revízia balíka alebo označenie firmvéru môžu odkazovať na rôzne vrstvy systému.',
          'Verejné metadáta aktualizácií sú užitočné na lokalizáciu kandidátnych komponentov a pochopenie zmien verzií. Nerovnajú sa inšpekcii autentifikovaného spustiteľného súboru ani dôkazu, že komponent je na konkrétnej fyzickej konzole prítomný a nezmenený.',
        ],
      },
      {
        heading: 'Statická analýza a porovnávanie verzií',
        paragraphs: [
          'Statická analýza dokáže identifikovať cesty v kóde, importované rozhrania, reťazce, vzorce toku riadenia a zmeny medzi dodanými revíziami artefaktov. Tieto pozorovania pomáhajú prioritizovať hypotézy, ale nezisťujú, či je vstup ovládaný útočníkom, či je cesta dosiahnuteľná z appletu, alebo či má chyba bezpečnostný dopad.',
          'PROJECT ZERO preveril dodaný materiál BrowserDll označený HOS 23.0.0 a 23.5.0 spolu s ohraničenými prehľadmi openWeb a systému pre HOS 23.0.1. Zistenia si musia zachovať pôvodné označenia artefaktov a nesmú sa potichu pripisovať inej verzii firmvéru.',
        ],
      },
      {
        heading: 'WebKit, TLS a práca s certifikátmi',
        paragraphs: [
          'Výskum súvisiaci s prehliadačom zahŕňa správanie WebCore, cesty vynucovania TLS a certifikátov/CRL a interakcie medzi komponentmi prehliadača. Samotné metadáta certifikátu alebo položka v blockliste nedokazujú obídenie; záleží na parsovaní, párovaní, rozhodnutí politiky a ceste volania za behu.',
          'Niektoré cesty certifikátov a CRL zostávajú čiastočne nevyriešené. Projekt si nenárokuje overené obídenie TLS ani reťazec od prehliadača k natívnemu vykonávaniu.',
        ],
      },
      {
        heading: 'Od statickej stopy k overenému zisteniu',
        paragraphs: [
          'Statický vzorec zlyhania alokácie v dodanom materiáli BrowserDll 23.5.0 sa v súčasnosti považuje za podmienený. Jeho dosiahnuteľnosť zo stránky a dopad za behu zatiaľ neboli zistené. Je to teda stopa na ďalšie skúmanie, nie potvrdená zraniteľnosť.',
          'Overenie by si vyžadovalo kompatibilný a primerane ohraničený runtime, kontrolovaný spúšťač, spoľahlivé pozorovanie relevantného režimu zlyhania, opakovateľnosť a jasnú demonštráciu bezpečnostného dopadu. Výsledky zo syntetických prípravkov alebo kompatibilného harnessu na strane hostiteľa sa nesmú prezentovať ako vykonávanie na cieľovej konzole.',
        ],
      },
      {
        heading: 'Nástroje a reprodukovateľnosť',
        paragraphs: [
          'Repozitár obsahuje parsery artefaktov na strane hostiteľa, nástroje na inšpekciu ARM64, testy a syntetické prípravky. Tieto nástroje pomáhajú skúmať ohraničené metadáta a overovať správanie parserov. Ich zdokumentované obmedzenia zahŕňajú neúplnú podporu formátov a absenciu plného loadera Horizon alebo runtime konzoly.',
          'Aktuálne dôkazy, uzavreté stopy, stav artefaktov a priority nájdete v RESEARCH_SUMMARY.md a konsolidovanom výskumnom reporte vo verejnom repozitári.',
        ],
      },
    ],
  },
};

export const researchByLocale: Record<Locale, Record<ResearchSlug, ResearchContent>> = {
  en: researchEn,
  sk: researchSk,
  es: researchEs,
  de: researchDe,
  fr: researchFr,
  pt: researchPt,
  ja: researchJa,
};

export const marqueeByLocale: Record<Locale, string[]> = {
  en: ['Mariko security architecture', 'Firmware analysis', 'Reverse engineering', 'BrowserDll · openWeb', 'Evidence first', 'Community led', 'Reproducible methods', 'Independent research'],
  sk: ['Bezpečnostná architektúra Mariko', 'Analýza firmvéru', 'Reverzné inžinierstvo', 'BrowserDll · openWeb', 'Dôkazy na prvom mieste', 'Komunitné vedenie', 'Reprodukovateľné metódy', 'Nezávislý výskum'],
  es: ['Arquitectura de seguridad de Mariko', 'Análisis de firmware', 'Ingeniería inversa', 'BrowserDll · openWeb', 'La evidencia primero', 'Impulsado por la comunidad', 'Métodos reproducibles', 'Investigación independiente'],
  de: ['Mariko-Sicherheitsarchitektur', 'Firmware-Analyse', 'Reverse Engineering', 'BrowserDll · openWeb', 'Belege zuerst', 'Von der Community getragen', 'Reproduzierbare Methoden', 'Unabhängige Forschung'],
  fr: ['Architecture de sécurité Mariko', 'Analyse du firmware', 'Rétro-ingénierie', 'BrowserDll · openWeb', 'Les preuves d’abord', 'Porté par la communauté', 'Méthodes reproductibles', 'Recherche indépendante'],
  pt: ['Arquitetura de segurança Mariko', 'Análise de firmware', 'Engenharia reversa', 'BrowserDll · openWeb', 'Evidências primeiro', 'Impulsionado pela comunidade', 'Métodos reproduzíveis', 'Pesquisa independente'],
  ja: ['Marikoのセキュリティアーキテクチャ', 'ファームウェア解析', 'リバースエンジニアリング', 'BrowserDll · openWeb', '証拠を最優先', 'コミュニティ主導', '再現可能な手法', '独立した研究'],
};

export const aiChipsByLocale: Record<Locale, string[]> = {
  en: ['ANALYSIS', 'COMPARISON', 'DOCUMENTATION', 'VALIDATION'],
  sk: ['ANALÝZA', 'POROVNANIE', 'DOKUMENTÁCIA', 'VALIDÁCIA'],
  es: ['ANÁLISIS', 'COMPARACIÓN', 'DOCUMENTACIÓN', 'VALIDACIÓN'],
  de: ['ANALYSE', 'VERGLEICH', 'DOKUMENTATION', 'VALIDIERUNG'],
  fr: ['ANALYSE', 'COMPARAISON', 'DOCUMENTATION', 'VALIDATION'],
  pt: ['ANÁLISE', 'COMPARAÇÃO', 'DOCUMENTAÇÃO', 'VALIDAÇÃO'],
  ja: ['解析', '比較', '文書化', '検証'],
};

export const ariaByLocale: Record<
  Locale,
  { home: string; openMenu: string; closeMenu: string; mainNav: string; selectLanguage: string; aiVisual: string }
> = {
  en: { home: 'PROJECT ZERO home', openMenu: 'Open menu', closeMenu: 'Close menu', mainNav: 'Main navigation', selectLanguage: 'Select language', aiVisual: 'Abstract illustration of human-led research supported by analytical tools' },
  sk: { home: 'PROJECT ZERO domov', openMenu: 'Otvoriť menu', closeMenu: 'Zavrieť menu', mainNav: 'Hlavná navigácia', selectLanguage: 'Vybrať jazyk', aiVisual: 'Abstraktná ilustrácia výskumu vedeného ľuďmi s podporou analytických nástrojov' },
  es: { home: 'Inicio de PROJECT ZERO', openMenu: 'Abrir menú', closeMenu: 'Cerrar menú', mainNav: 'Navegación principal', selectLanguage: 'Seleccionar idioma', aiVisual: 'Ilustración abstracta de una investigación liderada por personas con apoyo de herramientas analíticas' },
  de: { home: 'PROJECT ZERO Startseite', openMenu: 'Menü öffnen', closeMenu: 'Menü schließen', mainNav: 'Hauptnavigation', selectLanguage: 'Sprache auswählen', aiVisual: 'Abstrakte Illustration menschlich geleiteter Forschung mit analytischen Werkzeugen' },
  fr: { home: 'Accueil PROJECT ZERO', openMenu: 'Ouvrir le menu', closeMenu: 'Fermer le menu', mainNav: 'Navigation principale', selectLanguage: 'Choisir la langue', aiVisual: 'Illustration abstraite d’une recherche menée par des humains avec des outils analytiques' },
  pt: { home: 'Início do PROJECT ZERO', openMenu: 'Abrir menu', closeMenu: 'Fechar menu', mainNav: 'Navegação principal', selectLanguage: 'Selecionar idioma', aiVisual: 'Ilustração abstrata de pesquisa liderada por pessoas com apoio de ferramentas analíticas' },
  ja: { home: 'PROJECT ZERO ホーム', openMenu: 'メニューを開く', closeMenu: 'メニューを閉じる', mainNav: 'メインナビゲーション', selectLanguage: '言語を選択', aiVisual: '分析ツールに支えられた人間主導の研究の抽象イラスト' },
};
