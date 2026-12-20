import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (edit this file only)
 * ============================================================
 *  How to change tasks after they are solved:
 *  - Mark a task solved:  change  status: 'active'  to  status: 'done'
 *    (also available: 'in-progress'). The card updates automatically.
 *  - Edit a task: change its title / description / checklist / output.
 *  - Add a task: copy one whole { ... } block, give it a new id and
 *    number, and fill in the texts. No component changes needed.
 *  - English text is the source for the Codex prompt; other languages
 *    only change what visitors see on the page.
 * ============================================================
 */

export type TaskStatus = 'active' | 'in-progress' | 'done';
export type TaskPriority = 'high' | 'medium';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';

export interface TaskText {
  description: string;
  checklist: string[];
}

export interface ResearchTask {
  id: string;
  number: string;
  icon: TaskIcon;
  /** Accent colour of the card (hex). */
  color: string;
  priority: TaskPriority;
  status: TaskStatus;
  /** Technical title — stays in English in every language. */
  title: string;
  /** Output report file name. */
  output: string;
  text: Record<Locale, TaskText>;
}

export const researchTasks: ResearchTask[] = [
  {
    id: 'dhcp-vulnerability',
    number: '1.0',
    icon: 'network',
    color: '#ff3b57',
    priority: 'high',
    status: 'active',
    title: 'DHCP Vulnerability',
    output: 'DHCP_FINAL_STATIC_ANALYSIS.md',
    text: {
      en: {
        description: 'Complete analysis of the confirmed one-byte out-of-bounds read in the DHCP path (HOS 23.6.0).',
        checklist: [
          'Analyze DHCP option/message-type parsing',
          'Identify controllable inputs',
          'Trace full code path and state machine',
          'Separate confirmed findings from hypotheses',
        ],
      },
      sk: {
        description: 'Kompletná analýza potvrdeného jednobajtového čítania mimo hraníc v DHCP ceste (HOS 23.6.0).',
        checklist: [
          'Analyzovať parsovanie DHCP volieb a typov správ',
          'Identifikovať ovládateľné vstupy',
          'Zmapovať celú cestu kódu a stavový automat',
          'Oddeliť potvrdené zistenia od hypotéz',
        ],
      },
      es: {
        description: 'Análisis completo de la lectura fuera de límites de un byte confirmada en la ruta DHCP (HOS 23.6.0).',
        checklist: [
          'Analizar el análisis de opciones y tipos de mensaje DHCP',
          'Identificar las entradas controlables',
          'Trazar la ruta completa del código y la máquina de estados',
          'Separar los hallazgos confirmados de las hipótesis',
        ],
      },
      de: {
        description: 'Vollständige Analyse des bestätigten Ein-Byte-Out-of-Bounds-Reads im DHCP-Pfad (HOS 23.6.0).',
        checklist: [
          'Parsing von DHCP-Optionen und Nachrichtentypen analysieren',
          'Kontrollierbare Eingaben identifizieren',
          'Gesamten Codepfad und Zustandsautomaten verfolgen',
          'Bestätigte Funde von Hypothesen trennen',
        ],
      },
      fr: {
        description: 'Analyse complète de la lecture hors limites d’un octet confirmée dans le chemin DHCP (HOS 23.6.0).',
        checklist: [
          'Analyser le parsing des options et types de messages DHCP',
          'Identifier les entrées contrôlables',
          'Tracer le chemin de code complet et la machine à états',
          'Séparer les résultats confirmés des hypothèses',
        ],
      },
      pt: {
        description: 'Análise completa da leitura fora dos limites de um byte confirmada no caminho DHCP (HOS 23.6.0).',
        checklist: [
          'Analisar o parsing de opções e tipos de mensagem DHCP',
          'Identificar as entradas controláveis',
          'Mapear todo o caminho do código e a máquina de estados',
          'Separar conclusões confirmadas de hipóteses',
        ],
      },
      ja: {
        description: 'DHCPパス（HOS 23.6.0）で確認された1バイトの範囲外読み取りの完全な分析。',
        checklist: [
          'DHCPオプションとメッセージタイプの解析を分析する',
          '制御可能な入力を特定する',
          'コードパス全体とステートマシンを追跡する',
          '確認済みの発見と仮説を分ける',
        ],
      },
    },
  },
  {
    id: 'proxy-tls-lifecycle',
    number: '2.0',
    icon: 'lock',
    color: '#f59e0b',
    priority: 'medium',
    status: 'active',
    title: 'Proxy TLS Lifecycle',
    output: 'PROXY_TLS_LIFECYCLE_ANALYSIS.md',
    text: {
      en: {
        description: 'Analyze the lifecycle of the proxy TLS configuration in BrowserDll.',
        checklist: [
          'Find all setter and getter functions',
          'Identify their callers',
          'Analyze easy-handle reuse',
          'Map state changes between requests',
          'Verify reachability from a retail browser request',
        ],
      },
      sk: {
        description: 'Analyzovať životný cyklus konfigurácie proxy TLS v BrowserDll.',
        checklist: [
          'Nájsť všetky setter a getter funkcie',
          'Identifikovať ich volajúcich',
          'Analyzovať opätovné použitie easy-handle',
          'Zmapovať zmeny stavu medzi požiadavkami',
          'Overiť dosiahnuteľnosť z retail požiadavky prehliadača',
        ],
      },
      es: {
        description: 'Analizar el ciclo de vida de la configuración TLS del proxy en BrowserDll.',
        checklist: [
          'Encontrar todas las funciones setter y getter',
          'Identificar a sus llamantes',
          'Analizar la reutilización del easy-handle',
          'Mapear los cambios de estado entre solicitudes',
          'Verificar la alcanzabilidad desde una solicitud retail del navegador',
        ],
      },
      de: {
        description: 'Den Lebenszyklus der Proxy-TLS-Konfiguration in BrowserDll analysieren.',
        checklist: [
          'Alle Setter- und Getter-Funktionen finden',
          'Ihre Aufrufer identifizieren',
          'Wiederverwendung des Easy-Handles analysieren',
          'Zustandsänderungen zwischen Anfragen kartieren',
          'Erreichbarkeit aus einer Retail-Browseranfrage verifizieren',
        ],
      },
      fr: {
        description: 'Analyser le cycle de vie de la configuration TLS du proxy dans BrowserDll.',
        checklist: [
          'Trouver toutes les fonctions setter et getter',
          'Identifier leurs appelants',
          'Analyser la réutilisation de l’easy-handle',
          'Cartographier les changements d’état entre requêtes',
          'Vérifier l’accessibilité depuis une requête retail du navigateur',
        ],
      },
      pt: {
        description: 'Analisar o ciclo de vida da configuração TLS do proxy no BrowserDll.',
        checklist: [
          'Encontrar todas as funções setter e getter',
          'Identificar quem as chama',
          'Analisar a reutilização do easy-handle',
          'Mapear mudanças de estado entre pedidos',
          'Verificar a acessibilidade a partir de um pedido retail do navegador',
        ],
      },
      ja: {
        description: 'BrowserDllにおけるプロキシTLS設定のライフサイクルを分析する。',
        checklist: [
          'すべてのsetterとgetter関数を見つける',
          'その呼び出し元を特定する',
          'easy-handleの再利用を分析する',
          'リクエスト間の状態変化をマッピングする',
          'リテールブラウザリクエストからの到達可能性を検証する',
        ],
      },
    },
  },
  {
    id: 'certificate-blocklist',
    number: '3.0',
    icon: 'certificate',
    color: '#22c55e',
    priority: 'medium',
    status: 'active',
    title: 'Certificate Blocklist',
    output: 'CERT_BLOCKLIST_MATCHING_ANALYSIS.md',
    text: {
      en: {
        description: 'Resolve certificate processing and the behavior of serial: null.',
        checklist: [
          'Analyze parsing of certBlocklistCommon.json',
          'Determine how issuer and serial are stored',
          'Examine behavior with serial: null',
          'Map certificate matching functions',
          'Verify integration with TLS verification',
        ],
      },
      sk: {
        description: 'Vyriešiť spracovanie certifikátov a správanie pri serial: null.',
        checklist: [
          'Analyzovať parsovanie certBlocklistCommon.json',
          'Zistiť, ako sa ukladajú issuer a serial',
          'Preskúmať správanie pri serial: null',
          'Zmapovať funkcie porovnávania certifikátov',
          'Overiť integráciu s TLS overovaním',
        ],
      },
      es: {
        description: 'Resolver el procesamiento de certificados y el comportamiento de serial: null.',
        checklist: [
          'Analizar el análisis de certBlocklistCommon.json',
          'Determinar cómo se almacenan issuer y serial',
          'Examinar el comportamiento con serial: null',
          'Mapear las funciones de coincidencia de certificados',
          'Verificar la integración con la verificación TLS',
        ],
      },
      de: {
        description: 'Zertifikatverarbeitung und das Verhalten bei serial: null klären.',
        checklist: [
          'Parsing von certBlocklistCommon.json analysieren',
          'Ermitteln, wie Issuer und Serial gespeichert werden',
          'Verhalten bei serial: null untersuchen',
          'Funktionen zum Zertifikatabgleich kartieren',
          'Integration mit der TLS-Verifizierung prüfen',
        ],
      },
      fr: {
        description: 'Résoudre le traitement des certificats et le comportement de serial: null.',
        checklist: [
          'Analyser le parsing de certBlocklistCommon.json',
          'Déterminer comment issuer et serial sont stockés',
          'Examiner le comportement avec serial: null',
          'Cartographier les fonctions de correspondance de certificats',
          'Vérifier l’intégration avec la vérification TLS',
        ],
      },
      pt: {
        description: 'Resolver o processamento de certificados e o comportamento de serial: null.',
        checklist: [
          'Analisar o parsing de certBlocklistCommon.json',
          'Determinar como issuer e serial são guardados',
          'Examinar o comportamento com serial: null',
          'Mapear as funções de correspondência de certificados',
          'Verificar a integração com a verificação TLS',
        ],
      },
      ja: {
        description: '証明書処理と serial: null の挙動を解明する。',
        checklist: [
          'certBlocklistCommon.json の解析を分析する',
          'issuer と serial の保存方法を特定する',
          'serial: null の場合の挙動を調べる',
          '証明書マッチング関数をマッピングする',
          'TLS検証との統合を確認する',
        ],
      },
    },
  },
  {
    id: 'peer-wkc-provider-lifecycle',
    number: '4.0',
    icon: 'layers',
    color: '#2dd4bf',
    priority: 'medium',
    status: 'active',
    title: 'Peer_WKC Provider Lifecycle',
    output: 'PEER_WKC_PROVIDER_LIFECYCLE.md',
    text: {
      en: {
        description: 'Analyze provider registration and lifecycle in peer_wkc.',
        checklist: [
          'Identify provider registration/destruction',
          'Map ownership of callback pointers',
          'Check for provider disconnection during use',
          'Verify callback validity after object teardown',
          'Do not reopen the refuted async race without new evidence',
        ],
      },
      sk: {
        description: 'Analyzovať registráciu a životný cyklus providera v peer_wkc.',
        checklist: [
          'Identifikovať registráciu a ničenie providera',
          'Zmapovať vlastníctvo callback pointerov',
          'Skontrolovať odpojenie providera počas používania',
          'Overiť platnosť callbackov po zničení objektu',
          'Neotvárať vyvrátený async race bez nových dôkazov',
        ],
      },
      es: {
        description: 'Analizar el registro y el ciclo de vida del proveedor en peer_wkc.',
        checklist: [
          'Identificar el registro y la destrucción del proveedor',
          'Mapear la propiedad de los punteros de callback',
          'Comprobar la desconexión del proveedor durante su uso',
          'Verificar la validez de los callbacks tras destruir el objeto',
          'No reabrir la condición de carrera asíncrona refutada sin nueva evidencia',
        ],
      },
      de: {
        description: 'Registrierung und Lebenszyklus des Providers in peer_wkc analysieren.',
        checklist: [
          'Registrierung und Zerstörung des Providers identifizieren',
          'Eigentümerschaft der Callback-Pointer kartieren',
          'Trennung des Providers während der Nutzung prüfen',
          'Gültigkeit der Callbacks nach Objektabbau verifizieren',
          'Die widerlegte Async-Race nicht ohne neue Belege wieder öffnen',
        ],
      },
      fr: {
        description: 'Analyser l’enregistrement et le cycle de vie du provider dans peer_wkc.',
        checklist: [
          'Identifier l’enregistrement et la destruction du provider',
          'Cartographier la propriété des pointeurs de callback',
          'Vérifier la déconnexion du provider pendant l’utilisation',
          'Vérifier la validité des callbacks après destruction de l’objet',
          'Ne pas rouvrir la race asynchrone réfutée sans nouvelles preuves',
        ],
      },
      pt: {
        description: 'Analisar o registo e o ciclo de vida do provider no peer_wkc.',
        checklist: [
          'Identificar o registo e a destruição do provider',
          'Mapear a propriedade dos ponteiros de callback',
          'Verificar a desconexão do provider durante o uso',
          'Verificar a validade dos callbacks após a destruição do objeto',
          'Não reabrir a race assíncrona refutada sem novas evidências',
        ],
      },
      ja: {
        description: 'peer_wkcにおけるプロバイダーの登録とライフサイクルを分析する。',
        checklist: [
          'プロバイダーの登録と破棄を特定する',
          'コールバックポインタの所有権をマッピングする',
          '使用中のプロバイダー切断を確認する',
          'オブジェクト破棄後のコールバック有効性を検証する',
          '新しい証拠なしに反証済みの非同期レースを再開しない',
        ],
      },
    },
  },
  {
    id: 'ipc-security-audit',
    number: '5.0',
    icon: 'ipc',
    color: '#38bdf8',
    priority: 'medium',
    status: 'active',
    title: 'IPC Security Audit',
    output: 'IPC_COMMAND_AND_AUTH_AUDIT.md',
    text: {
      en: {
        description: 'Complete the analysis of the examined IPC services.',
        checklist: [
          'Identify command IDs',
          'Document payload structures and sizes',
          'Find wrapper callers',
          'Determine the origin of arguments',
          'Analyze server-side authorization and input validation',
        ],
      },
      sk: {
        description: 'Dokončiť analýzu skúmaných IPC služieb.',
        checklist: [
          'Identifikovať command ID',
          'Zdokumentovať štruktúry a veľkosti payloadov',
          'Nájsť volajúcich wrapperov',
          'Určiť pôvod argumentov',
          'Analyzovať autorizáciu a validáciu vstupu na strane servera',
        ],
      },
      es: {
        description: 'Completar el análisis de los servicios IPC examinados.',
        checklist: [
          'Identificar los ID de comando',
          'Documentar estructuras y tamaños de payload',
          'Encontrar los llamantes de los wrappers',
          'Determinar el origen de los argumentos',
          'Analizar la autorización y validación de entrada en el servidor',
        ],
      },
      de: {
        description: 'Die Analyse der untersuchten IPC-Dienste abschließen.',
        checklist: [
          'Command-IDs identifizieren',
          'Payload-Strukturen und -Größen dokumentieren',
          'Wrapper-Aufrufer finden',
          'Herkunft der Argumente bestimmen',
          'Serverseitige Autorisierung und Eingabevalidierung analysieren',
        ],
      },
      fr: {
        description: 'Terminer l’analyse des services IPC examinés.',
        checklist: [
          'Identifier les ID de commande',
          'Documenter les structures et tailles de payload',
          'Trouver les appelants des wrappers',
          'Déterminer l’origine des arguments',
          'Analyser l’autorisation et la validation d’entrée côté serveur',
        ],
      },
      pt: {
        description: 'Concluir a análise dos serviços IPC examinados.',
        checklist: [
          'Identificar os ID de comando',
          'Documentar estruturas e tamanhos de payload',
          'Encontrar quem chama os wrappers',
          'Determinar a origem dos argumentos',
          'Analisar a autorização e a validação de entrada no servidor',
        ],
      },
      ja: {
        description: '調査済みIPCサービスの分析を完了する。',
        checklist: [
          'コマンドIDを特定する',
          'ペイロード構造とサイズを文書化する',
          'ラッパーの呼び出し元を見つける',
          '引数の出所を特定する',
          'サーバー側の認可と入力検証を分析する',
        ],
      },
    },
  },
  {
    id: 'nfc-nfp-parser-provenance',
    number: '6.0',
    icon: 'nfc',
    color: '#a78bfa',
    priority: 'medium',
    status: 'active',
    title: 'NFC/NFP Parser Provenance',
    output: 'NFC_NFP_INPUT_PROVENANCE.md',
    text: {
      en: {
        description: 'Trace the path from RF/tag input to the NFC/NFP parser.',
        checklist: [
          'Map input data structures',
          'Identify parsers and validation functions',
          'Check buffer boundaries and length validation',
          'Verify the source and version of the D5 claims',
          'Distinguish retail vs. development-unit behavior (if evidence exists)',
        ],
      },
      sk: {
        description: 'Zmapovať cestu od RF/tag vstupu po NFC/NFP parser.',
        checklist: [
          'Zmapovať vstupné dátové štruktúry',
          'Identifikovať parsere a validačné funkcie',
          'Skontrolovať hranice bufferov a validáciu dĺžky',
          'Overiť zdroj a verziu D5 tvrdení',
          'Rozlíšiť retail a development-unit správanie (ak existujú dôkazy)',
        ],
      },
      es: {
        description: 'Trazar la ruta desde la entrada RF/tag hasta el parser NFC/NFP.',
        checklist: [
          'Mapear las estructuras de datos de entrada',
          'Identificar parsers y funciones de validación',
          'Comprobar límites de búfer y validación de longitud',
          'Verificar la fuente y versión de las afirmaciones D5',
          'Distinguir comportamiento retail y de unidad de desarrollo (si hay evidencia)',
        ],
      },
      de: {
        description: 'Den Pfad vom RF-/Tag-Eingang bis zum NFC/NFP-Parser verfolgen.',
        checklist: [
          'Eingabedatenstrukturen kartieren',
          'Parser und Validierungsfunktionen identifizieren',
          'Puffergrenzen und Längenvalidierung prüfen',
          'Quelle und Version der D5-Behauptungen verifizieren',
          'Retail- vs. Development-Unit-Verhalten unterscheiden (falls Belege existieren)',
        ],
      },
      fr: {
        description: 'Tracer le chemin de l’entrée RF/tag jusqu’au parser NFC/NFP.',
        checklist: [
          'Cartographier les structures de données d’entrée',
          'Identifier les parsers et fonctions de validation',
          'Vérifier les limites de buffer et la validation de longueur',
          'Vérifier la source et la version des affirmations D5',
          'Distinguer le comportement retail et development-unit (si des preuves existent)',
        ],
      },
      pt: {
        description: 'Mapear o caminho da entrada RF/tag até ao parser NFC/NFP.',
        checklist: [
          'Mapear as estruturas de dados de entrada',
          'Identificar parsers e funções de validação',
          'Verificar limites de buffer e validação de comprimento',
          'Verificar a fonte e a versão das afirmações D5',
          'Distinguir comportamento retail e development-unit (se houver evidências)',
        ],
      },
      ja: {
        description: 'RF/タグ入力からNFC/NFPパーサーまでの経路を追跡する。',
        checklist: [
          '入力データ構造をマッピングする',
          'パーサーと検証関数を特定する',
          'バッファ境界と長さ検証を確認する',
          'D5の主張の出典とバージョンを検証する',
          'リテールと開発機の挙動を区別する（証拠がある場合）',
        ],
      },
    },
  },
  {
    id: 'i18n-encoding-decoding',
    number: '7.0',
    icon: 'i18n',
    color: '#e879f9',
    priority: 'medium',
    status: 'active',
    title: 'I18N Encoding/Decoding',
    output: 'I18N_STATE_ANALYSIS.md',
    text: {
      en: {
        description: 'Analyze the new I18N encoder save/restore mechanism in peer_wkc and its use in WebKit.',
        checklist: [
          'Identify new functions and their imports',
          'Find retail callers',
          'Analyze encoder state save and restore',
          'Check for inconsistent or unvalidated states',
          'Document what can and cannot be confirmed statically',
        ],
      },
      sk: {
        description: 'Analyzovať nový mechanizmus ukladania a obnovy I18N encodera v peer_wkc a jeho použitie vo WebKite.',
        checklist: [
          'Identifikovať nové funkcie a ich importy',
          'Nájsť retail volajúcich',
          'Analyzovať ukladanie a obnovu stavu encodera',
          'Skontrolovať nekonzistentné alebo nevalidované stavy',
          'Zdokumentovať, čo sa dá a nedá staticky potvrdiť',
        ],
      },
      es: {
        description: 'Analizar el nuevo mecanismo de guardado/restauración del codificador I18N en peer_wkc y su uso en WebKit.',
        checklist: [
          'Identificar las nuevas funciones y sus imports',
          'Encontrar llamantes retail',
          'Analizar el guardado y la restauración del estado del codificador',
          'Comprobar estados inconsistentes o sin validar',
          'Documentar qué puede y no puede confirmarse estáticamente',
        ],
      },
      de: {
        description: 'Den neuen Save-/Restore-Mechanismus des I18N-Encoders in peer_wkc und seine Nutzung in WebKit analysieren.',
        checklist: [
          'Neue Funktionen und ihre Imports identifizieren',
          'Retail-Aufrufer finden',
          'Speichern und Wiederherstellen des Encoder-Zustands analysieren',
          'Inkonsistente oder unvalidierte Zustände prüfen',
          'Dokumentieren, was statisch bestätigt werden kann und was nicht',
        ],
      },
      fr: {
        description: 'Analyser le nouveau mécanisme de sauvegarde/restauration de l’encodeur I18N dans peer_wkc et son usage dans WebKit.',
        checklist: [
          'Identifier les nouvelles fonctions et leurs imports',
          'Trouver les appelants retail',
          'Analyser la sauvegarde et la restauration de l’état de l’encodeur',
          'Vérifier les états incohérents ou non validés',
          'Documenter ce qui peut et ne peut pas être confirmé statiquement',
        ],
      },
      pt: {
        description: 'Analisar o novo mecanismo de guardar/restaurar do codificador I18N no peer_wkc e o seu uso no WebKit.',
        checklist: [
          'Identificar as novas funções e os seus imports',
          'Encontrar chamadores retail',
          'Analisar guardar e restaurar o estado do codificador',
          'Verificar estados inconsistentes ou não validados',
          'Documentar o que pode e não pode ser confirmado estaticamente',
        ],
      },
      ja: {
        description: 'peer_wkcの新しいI18Nエンコーダーの保存/復元メカニズムとWebKitでの使用を分析する。',
        checklist: [
          '新しい関数とそのインポートを特定する',
          'リテールの呼び出し元を見つける',
          'エンコーダー状態の保存と復元を分析する',
          '不整合または未検証の状態を確認する',
          '静的に確認できることとできないことを文書化する',
        ],
      },
    },
  },
];

/** Common requirements shown under the cards (English = source for prompts). */
export const commonRequirementsEn = [
  'Document confirmed observations (facts only)',
  'Provide evidence (addresses, offsets, instructions, references, hashes)',
  'Include a call graph (relevant functions and relationships)',
  'List unresolved questions',
  'Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN',
];

export const noteEn =
  'These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).';

/** Build the standalone English Codex prompt for one task. */
export function buildCodexPrompt(task: ResearchTask): string {
  const en = task.text.en;
  const checklist = en.checklist.map((item) => `- [ ] ${item}`).join('\n');
  const requirements = commonRequirementsEn.map((item) => `- ${item}`).join('\n');
  return [
    `You are working on PROJECT ZERO, an independent security-research project studying the Nintendo Switch (Mariko, T210B01) with the goal of a software-only jailbreak — no modchip, no soldering, the console stays closed. Current phase: Active Research Phase.`,
    ``,
    `## Your task: TASK ${task.number} — ${task.title} (Priority: ${task.priority === 'high' ? 'High' : 'Medium'})`,
    ``,
    en.description,
    ``,
    `## Checklist`,
    checklist,
    ``,
    `## Common requirements for all tasks`,
    requirements,
    ``,
    `## Output`,
    `Write the complete analysis to a Markdown file named exactly: ${task.output}`,
    `Separate confirmed findings from hypotheses throughout. Do not invent addresses, offsets or behavior you cannot evidence; mark anything unproven as UNKNOWN and list it under unresolved questions.`,
    ``,
    `Note: ${noteEn}`,
  ].join('\n');
}

export interface TasksUi {
  nav: string;
  heading: string;
  subheading: string;
  phase: string;
  task: string;
  priority: string;
  high: string;
  medium: string;
  output: string;
  copyPrompt: string;
  copied: string;
  status: Record<TaskStatus, string>;
  commonTitle: string;
  common: string[];
  noteTitle: string;
  note: string;
  metaTitle: string;
  metaDescription: string;
}

export const tasksUi: Record<Locale, TasksUi> = {
  en: {
    nav: 'Tasks',
    heading: 'Research Task Assignments',
    subheading: 'Nintendo Switch (Mariko) – Security Research',
    phase: 'Active Research Phase',
    task: 'TASK',
    priority: 'Priority',
    high: 'High',
    medium: 'Medium',
    output: 'Output',
    copyPrompt: 'Copy Codex prompt',
    copied: 'Copied!',
    status: { active: 'Active', 'in-progress': 'In progress', done: 'Done' },
    commonTitle: 'Common Requirements for All Tasks',
    common: commonRequirementsEn,
    noteTitle: 'Note',
    note: noteEn,
    metaTitle: 'Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research',
    metaDescription:
      'Current PROJECT ZERO research task assignments for Nintendo Switch Mariko: DHCP vulnerability, proxy TLS lifecycle, certificate blocklist, peer_wkc, IPC audit, NFC/NFP parser and I18N analysis.',
  },
  sk: {
    nav: 'Úlohy',
    heading: 'Zadania výskumných úloh',
    subheading: 'Nintendo Switch (Mariko) – bezpečnostný výskum',
    phase: 'Aktívna fáza výskumu',
    task: 'ÚLOHA',
    priority: 'Priorita',
    high: 'Vysoká',
    medium: 'Stredná',
    output: 'Výstup',
    copyPrompt: 'Kopírovať Codex prompt',
    copied: 'Skopírované!',
    status: { active: 'Aktívna', 'in-progress': 'Prebieha', done: 'Hotová' },
    commonTitle: 'Spoločné požiadavky pre všetky úlohy',
    common: [
      'Zdokumentovať potvrdené pozorovania (len fakty)',
      'Poskytnúť dôkazy (adresy, offsety, inštrukcie, referencie, hashe)',
      'Priložiť call graph (relevantné funkcie a vzťahy)',
      'Uviesť nevyriešené otázky',
      'Poskytnúť jasný záver: CONFIRMED, REFUTED alebo UNKNOWN',
    ],
    noteTitle: 'Poznámka',
    note: 'Tieto úlohy bežia paralelne s WC-01, ktorá zostáva samostatným vyšetrovaním s vysokou prioritou (XPath virtual dispatch).',
    metaTitle: 'Výskumné úlohy — PROJECT ZERO | Bezpečnostný výskum Nintendo Switch Mariko',
    metaDescription:
      'Aktuálne výskumné úlohy PROJECT ZERO pre Nintendo Switch Mariko: DHCP zraniteľnosť, proxy TLS lifecycle, certificate blocklist, peer_wkc, IPC audit, NFC/NFP parser a I18N analýza.',
  },
  es: {
    nav: 'Tareas',
    heading: 'Asignaciones de tareas de investigación',
    subheading: 'Nintendo Switch (Mariko) – Investigación de seguridad',
    phase: 'Fase de investigación activa',
    task: 'TAREA',
    priority: 'Prioridad',
    high: 'Alta',
    medium: 'Media',
    output: 'Salida',
    copyPrompt: 'Copiar prompt para Codex',
    copied: '¡Copiado!',
    status: { active: 'Activa', 'in-progress': 'En curso', done: 'Hecha' },
    commonTitle: 'Requisitos comunes para todas las tareas',
    common: [
      'Documentar observaciones confirmadas (solo hechos)',
      'Aportar evidencia (direcciones, offsets, instrucciones, referencias, hashes)',
      'Incluir un call graph (funciones y relaciones relevantes)',
      'Listar las preguntas sin resolver',
      'Dar una conclusión clara: CONFIRMED, REFUTED o UNKNOWN',
    ],
    noteTitle: 'Nota',
    note: 'Estas tareas se ejecutan en paralelo con WC-01, que sigue siendo una investigación separada de alta prioridad (XPath virtual dispatch).',
    metaTitle: 'Tareas de investigación — PROJECT ZERO | Seguridad de Nintendo Switch Mariko',
    metaDescription:
      'Tareas actuales de investigación de PROJECT ZERO para Nintendo Switch Mariko: vulnerabilidad DHCP, ciclo de vida TLS del proxy, lista de bloqueo de certificados, peer_wkc, auditoría IPC, parser NFC/NFP y análisis I18N.',
  },
  de: {
    nav: 'Aufgaben',
    heading: 'Forschungsaufgaben',
    subheading: 'Nintendo Switch (Mariko) – Sicherheitsforschung',
    phase: 'Aktive Forschungsphase',
    task: 'AUFGABE',
    priority: 'Priorität',
    high: 'Hoch',
    medium: 'Mittel',
    output: 'Ergebnis',
    copyPrompt: 'Codex-Prompt kopieren',
    copied: 'Kopiert!',
    status: { active: 'Aktiv', 'in-progress': 'In Arbeit', done: 'Erledigt' },
    commonTitle: 'Gemeinsame Anforderungen für alle Aufgaben',
    common: [
      'Bestätigte Beobachtungen dokumentieren (nur Fakten)',
      'Belege liefern (Adressen, Offsets, Instruktionen, Referenzen, Hashes)',
      'Einen Call Graph beifügen (relevante Funktionen und Beziehungen)',
      'Ungeklärte Fragen auflisten',
      'Eine klare Schlussfolgerung liefern: CONFIRMED, REFUTED oder UNKNOWN',
    ],
    noteTitle: 'Hinweis',
    note: 'Diese Aufgaben laufen parallel zu WC-01, die eine separate Untersuchung mit hoher Priorität bleibt (XPath Virtual Dispatch).',
    metaTitle: 'Forschungsaufgaben — PROJECT ZERO | Nintendo Switch Mariko Sicherheitsforschung',
    metaDescription:
      'Aktuelle Forschungsaufgaben von PROJECT ZERO für Nintendo Switch Mariko: DHCP-Schwachstelle, Proxy-TLS-Lebenszyklus, Zertifikat-Blocklist, peer_wkc, IPC-Audit, NFC/NFP-Parser und I18N-Analyse.',
  },
  fr: {
    nav: 'Tâches',
    heading: 'Attributions des tâches de recherche',
    subheading: 'Nintendo Switch (Mariko) – Recherche en sécurité',
    phase: 'Phase de recherche active',
    task: 'TÂCHE',
    priority: 'Priorité',
    high: 'Élevée',
    medium: 'Moyenne',
    output: 'Sortie',
    copyPrompt: 'Copier le prompt Codex',
    copied: 'Copié !',
    status: { active: 'Active', 'in-progress': 'En cours', done: 'Terminée' },
    commonTitle: 'Exigences communes à toutes les tâches',
    common: [
      'Documenter les observations confirmées (faits uniquement)',
      'Fournir des preuves (adresses, offsets, instructions, références, hashes)',
      'Inclure un call graph (fonctions et relations pertinentes)',
      'Lister les questions non résolues',
      'Donner une conclusion claire : CONFIRMED, REFUTED ou UNKNOWN',
    ],
    noteTitle: 'Note',
    note: 'Ces tâches se déroulent en parallèle de WC-01, qui reste une investigation séparée à haute priorité (XPath virtual dispatch).',
    metaTitle: 'Tâches de recherche — PROJECT ZERO | Sécurité Nintendo Switch Mariko',
    metaDescription:
      'Tâches de recherche actuelles de PROJECT ZERO pour Nintendo Switch Mariko : vulnérabilité DHCP, cycle de vie TLS du proxy, liste de blocage de certificats, peer_wkc, audit IPC, parser NFC/NFP et analyse I18N.',
  },
  pt: {
    nav: 'Tarefas',
    heading: 'Atribuições de tarefas de investigação',
    subheading: 'Nintendo Switch (Mariko) – Investigação de segurança',
    phase: 'Fase de investigação ativa',
    task: 'TAREFA',
    priority: 'Prioridade',
    high: 'Alta',
    medium: 'Média',
    output: 'Saída',
    copyPrompt: 'Copiar prompt do Codex',
    copied: 'Copiado!',
    status: { active: 'Ativa', 'in-progress': 'Em curso', done: 'Concluída' },
    commonTitle: 'Requisitos comuns a todas as tarefas',
    common: [
      'Documentar observações confirmadas (apenas factos)',
      'Fornecer evidências (endereços, offsets, instruções, referências, hashes)',
      'Incluir um call graph (funções e relações relevantes)',
      'Listar questões por resolver',
      'Dar uma conclusão clara: CONFIRMED, REFUTED ou UNKNOWN',
    ],
    noteTitle: 'Nota',
    note: 'Estas tarefas correm em paralelo com a WC-01, que continua a ser uma investigação separada de alta prioridade (XPath virtual dispatch).',
    metaTitle: 'Tarefas de investigação — PROJECT ZERO | Segurança Nintendo Switch Mariko',
    metaDescription:
      'Tarefas atuais de investigação do PROJECT ZERO para a Nintendo Switch Mariko: vulnerabilidade DHCP, ciclo de vida TLS do proxy, lista de bloqueio de certificados, peer_wkc, auditoria IPC, parser NFC/NFP e análise I18N.',
  },
  ja: {
    nav: 'タスク',
    heading: '研究タスクの割り当て',
    subheading: 'Nintendo Switch (Mariko) – セキュリティ研究',
    phase: 'アクティブな研究フェーズ',
    task: 'タスク',
    priority: '優先度',
    high: '高',
    medium: '中',
    output: '出力',
    copyPrompt: 'Codexプロンプトをコピー',
    copied: 'コピーしました！',
    status: { active: 'アクティブ', 'in-progress': '進行中', done: '完了' },
    commonTitle: 'すべてのタスクに共通する要件',
    common: [
      '確認済みの観察を文書化する（事実のみ）',
      '証拠を提供する（アドレス、オフセット、命令、参照、ハッシュ）',
      'コールグラフを含める（関連する関数と関係）',
      '未解決の質問をリストする',
      '明確な結論を示す：CONFIRMED、REFUTED、UNKNOWN',
    ],
    noteTitle: '注記',
    note: 'これらのタスクはWC-01と並行して進みます。WC-01は引き続き別途の高優先度調査です（XPath仮想ディスパッチ）。',
    metaTitle: '研究タスク — PROJECT ZERO | Nintendo Switch Mariko セキュリティ研究',
    metaDescription:
      'Nintendo Switch Mariko向けPROJECT ZEROの現在の研究タスク：DHCP脆弱性、プロキシTLSライフサイクル、証明書ブロックリスト、peer_wkc、IPC監査、NFC/NFPパーサー、I18N分析。',
  },
};
