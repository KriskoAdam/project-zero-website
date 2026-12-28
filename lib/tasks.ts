import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (seed data)
 *  Day-to-day editing happens in the /admin panel (password in
 *  the ADMIN_PASSWORD env var in Vercel); edits are stored in KV
 *  and apply immediately. This file is the seed / fallback and
 *  the reset target in the admin panel.
 * ============================================================
 *  Phase 7 tasks 1.0-7.0, replacing the completed Phase 6 set
 *  (7/7 reviewed 2026-12-28, no jailbreak). Phase 7 tasks are
 *  smaller: one service, one question per task.
 *  Mark solved: status: 'active' -> 'done' (or 'in-progress').
 *  Claim: assignee: 'Name' (null = free); with KV connected,
 *  members claim/release on the page and everyone sees it.
 *  Output upload on the page commits to reports/<task-id>/.
 *  Each task carries its own full AI prompt in `prompt`,
 *  copied verbatim; it is NOT generated from the checklist.
 * ============================================================
 */

export type TaskStatus = 'active' | 'in-progress' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';

export interface TaskText {
  description: string;
  checklist: string[];
}

export interface ResearchTask {
  id: string;
  number: string;
  icon: TaskIcon;
  color: string;
  priority: TaskPriority;
  status: TaskStatus;
  /** Green check + Reviewed replaces the priority label, only after Muse/Adam reviewed and accepted the report. */
  reviewed?: boolean;
  assignee: string | null;
  title: string;
  output: string;
  prompt: string;
  text: Record<Locale, TaskText>;
}

export const researchTasks: ResearchTask[] = [
  {
    id: "settings-value-range-internal", number: "1.0", icon: "ipc", color: "#f472b6",
    priority: "high", status: 'active', assignee: null,
    title: "Settings Value Range: Internal Getter/Setter Check", output: "SETTINGS_VALUE_RANGE_INTERNAL.md",
    prompt: "AI TASK 1.0 - SETTINGS VALUE RANGE: INTERNAL GETTER/SETTER CHECK (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 6 Task 5.0 found settings IPC handlers check buffer bounds but pass setting values to internal getters/setters without range-checking the value at IPC level. Question: do the internal functions range-check the value, and what happens with an out-of-range value?\nInputs: reports/ipc-settings-dispatch/IPC_SETTINGS_DISPATCH.md in KriskoAdam/project-zero-website, and the exact settings binary named there (state name/size/SHA-256).\nSteps: 1) Take the 3 handlers audited in Phase 6 and follow each value into its internal getter/setter (vtable offset, target address). 2) For each, list every comparison/branch on the value with instruction addresses. 3) State the accepted range or UNKNOWN. 4) Check array indexing with the value: is the index bounded before use? Evidence per claim.\nVerdict exactly one: VALUE_RANGE_CHECKED, VALUE_NOT_CHECKED, UNKNOWN.",
    text: {
      en: { description: "Follow settings values into internal getters/setters: is the value range-checked there?", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] },
      sk: { description: "Sleduj hodnoty settings do interných funkcií: kontroluje sa tam rozsah?", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] },
      es: { description: "Sigue los valores de settings hasta las funciones internas: ¿se valida el rango?", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] },
      de: { description: "Settings-Werte in interne Funktionen verfolgen: wird der Bereich geprüft?", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] },
      fr: { description: "Suivre les valeurs settings dans les fonctions internes : la plage est-elle vérifiée ?", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] },
      pt: { description: "Seguir valores settings nas funções internas: o intervalo é verificado?", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] },
      ja: { description: "settings値を内部関数まで追跡し、範囲チェックがあるか確認する。", checklist: ["3 handlers followed inside", "Comparisons with addresses", "Accepted range or UNKNOWN", "Index bounds evidence"] }
    },
  },
  {
    id: "i18n-internal-codec-function", number: "2.0", icon: "i18n", color: "#a78bfa",
    priority: "high", status: 'active', assignee: null,
    title: "I18N Internal Codec Function 0x15c40 Per-Codec Audit", output: "I18N_INTERNAL_CODEC_FUNCTION.md",
    prompt: "AI TASK 2.0 - I18N INTERNAL CODEC FUNCTION 0X15C40 PER-CODEC AUDIT (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 6 Task 1.0 verdict NOT_PROVEN: save/restore copy looks structurally safe, but internal function 0x15c40 was not analysed per codec. Question: for each reachable codec id, does 0x15c40 stay inside the state buffer?\nInputs: reports/i18n-codec-proof-recheck/I18N_CODEC_PROOF_RECHECK.md and reports/i18n-codec-footprint-sweep_v2/I18N_CODEC_FOOTPRINT_SWEEP.md in KriskoAdam/project-zero-website, and the exact peer_wkc binary named there.\nSteps: 1) Decode 0x15c40 fully: frame, state pointer, every state offset read/written with addresses. 2) Per codec id reachable, give max state offset evidence or UNKNOWN. 3) Check length/offset arithmetic for overflow. 4) Compare against the 64-byte save/restore window from Phase 5/6.\nVerdict exactly one: ALL_CODECS_COHERENT_PROVEN, NOT_PROVEN, BUG_FOUND, UNKNOWN.",
    text: {
      en: { description: "Audit internal codec function 0x15c40 per codec id: max state offset evidence.", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] },
      sk: { description: "Audit internej funkcie 0x15c40 pre každý codec: dôkaz max offsetu.", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] },
      es: { description: "Audita la función interna 0x15c40 por códec: offset máximo con evidencia.", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] },
      de: { description: "Interne Funktion 0x15c40 je Codec prüfen: maximaler State-Offset mit Belegen.", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] },
      fr: { description: "Auditer la fonction interne 0x15c40 par codec : offset max avec preuves.", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] },
      pt: { description: "Auditar a função interna 0x15c40 por codec: offset máximo com evidência.", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] },
      ja: { description: "内部関数0x15c40をcodecごとに監査し、最大offsetの証拠を示す。", checklist: ["0x15c40 fully decoded", "Per-codec max offset", "Overflow arithmetic checked", "Save/restore window compared"] }
    },
  },
  {
    id: "ipc-fsp-srv-dispatch", number: "3.0", icon: "ipc", color: "#38c8f0",
    priority: "medium", status: 'active', assignee: null,
    title: "IPC One Service: fsp-srv (FS.kip1) Dispatch Decode", output: "IPC_FSP_SRV_DISPATCH.md",
    prompt: "AI TASK 3.0 - IPC ONE SERVICE: FSP-SRV (FS.KIP1) DISPATCH DECODE (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: FS.kip1 was extracted in Phase 6 Task 7.0. Decode only fsp-srv: bind its ProcessMessage functions to service names and list command ID to handler.\nInputs: reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md in KriskoAdam/project-zero-website for the extraction chain and hashes; use the extracted FS.kip1 from that chain (state name/size/SHA-256, do not invent a substitute).\nSteps: 1) Registration per service name with evidence. 2) Command ID to handler table. 3) Check 3 handlers for length/offset/handle checks. 4) Note which commands take paths/buffers from the client.\nVerdict exactly one: DISPATCH_DECODED, PARTIAL_MAP, UNKNOWN.",
    text: {
      en: { description: "Decode only fsp-srv from FS.kip1: command ID to handler table.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] },
      sk: { description: "Dekóduj len fsp-srv z FS.kip1: tabuľka command ID na handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] },
      es: { description: "Decodifica solo fsp-srv de FS.kip1: tabla comando a handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] },
      de: { description: "Nur fsp-srv aus FS.kip1 dekodieren: Command-ID zu Handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] },
      fr: { description: "Décoder uniquement fsp-srv de FS.kip1 : commande vers handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] },
      pt: { description: "Decodificar apenas fsp-srv do FS.kip1: comando para handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] },
      ja: { description: "FS.kip1のfsp-srvのみを解読し、コマンドとhandlerの表を作る。", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Path/buffer commands noted"] }
    },
  },
  {
    id: "ipc-csrng-dispatch", number: "4.0", icon: "lock", color: "#34d399",
    priority: "medium", status: 'active', assignee: null,
    title: "IPC One Service: csrng (spl.kip1) Dispatch Decode", output: "IPC_CSRNG_DISPATCH.md",
    prompt: "AI TASK 4.0 - IPC ONE SERVICE: CSRNG (SPL.KIP1) DISPATCH DECODE (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: spl.kip1 was extracted in Phase 6 Task 7.0. Decode only csrng: bind its ProcessMessage functions to service names and list command ID to handler.\nInputs: reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md in KriskoAdam/project-zero-website for the extraction chain and hashes; use the extracted spl.kip1 from that chain (state name/size/SHA-256).\nSteps: 1) Registration per service name with evidence. 2) Command ID to handler table. 3) Check 3 handlers for length/offset/handle checks, especially output buffer sizes. 4) Note any command returning randomness/key material sizes.\nVerdict exactly one: DISPATCH_DECODED, PARTIAL_MAP, UNKNOWN.",
    text: {
      en: { description: "Decode only csrng from spl.kip1: command ID to handler table.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] },
      sk: { description: "Dekóduj len csrng zo spl.kip1: tabuľka command ID na handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] },
      es: { description: "Decodifica solo csrng de spl.kip1: tabla comando a handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] },
      de: { description: "Nur csrng aus spl.kip1 dekodieren: Command-ID zu Handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] },
      fr: { description: "Décoder uniquement csrng de spl.kip1 : commande vers handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] },
      pt: { description: "Decodificar apenas csrng do spl.kip1: comando para handler.", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] },
      ja: { description: "spl.kip1のcsrngのみを解読し、コマンドとhandlerの表を作る。", checklist: ["Registration per service name", "Command ID to handler table", "Check 3 handlers", "Output sizes noted"] }
    },
  },
  {
    id: "ipc-nifm-client-comparison", number: "5.0", icon: "network", color: "#38c8f0",
    priority: "medium", status: 'active', assignee: null,
    title: "nifm Client vs Server Command Comparison", output: "IPC_NIFM_CLIENT_COMPARISON.md",
    prompt: "AI TASK 5.0 - NIFM CLIENT VS SERVER COMMAND COMPARISON (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 6 Task 3.0 decoded nifm server (98 commands) but client comparison was UNKNOWN: per-service client builders were not extracted. Question: which nifm commands do retail clients actually send, and do client/server command sets match?\nInputs: reports/ipc-nifm-dispatch/IPC_NIFM_DISPATCH.md in KriskoAdam/project-zero-website, plus the client artifacts named there or in reports/artifact-acquisition-236/ (state exact names/hashes; if a client binary is missing, say so).\nSteps: 1) Extract nifm client command builders from retail artifacts. 2) Table: command ID | client evidence | server handler. 3) List server commands with no retail client and client commands with no server handler. 4) Flag any mismatch with addresses.\nVerdict exactly one: CLIENT_SERVER_MATCH, MISMATCH_FOUND, UNKNOWN.",
    text: {
      en: { description: "Compare nifm client commands with the decoded server table.", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] },
      sk: { description: "Porovnaj nifm klientské príkazy s dekódovanou serverovou tabuľkou.", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] },
      es: { description: "Compara los comandos cliente nifm con la tabla del servidor.", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] },
      de: { description: "nifm-Client-Kommandos mit der Server-Tabelle vergleichen.", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] },
      fr: { description: "Comparer les commandes client nifm avec la table serveur.", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] },
      pt: { description: "Comparar comandos cliente nifm com a tabela do servidor.", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] },
      ja: { description: "nifmクライアントのコマンドとサーバー表を比較する。", checklist: ["Client builders extracted", "Command comparison table", "Orphan commands listed", "Mismatches with addresses"] }
    },
  },
  {
    id: "ipc-ldn-handler-input-audit", number: "6.0", icon: "network", color: "#fbbf24",
    priority: "medium", status: 'active', assignee: null,
    title: "ldn/lp2p Handler Input Audit (Network-Facing)", output: "IPC_LDN_HANDLER_INPUT_AUDIT.md",
    prompt: "AI TASK 6.0 - LDN/LP2P HANDLER INPUT AUDIT (NETWORK-FACING) (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 6 Task 4.0 decoded ldn/lp2p dispatch (13 ProcessMessage, 50 commands). Audit only the network-facing handlers: length, offset and count checks on data that can come from another console/network.\nInputs: reports/ipc-ldn-dispatch/IPC_LDN_DISPATCH.md in KriskoAdam/project-zero-website and the exact ldn binary named there. Background: DHCP one-byte over-read was NO_IMPACT (lp2p only) in Phase 4; do not revive it without new evidence.\nSteps: 1) Pick handlers reachable with network-supplied data, justify reachability. 2) Per handler: every length/offset/count check with instruction addresses. 3) Check copy destinations and sizes. 4) Separate VERIFIED checks from UNKNOWN.\nVerdict exactly one: INPUT_CHECKS_VERIFIED, CHECK_MISSING, UNKNOWN.",
    text: {
      en: { description: "Audit network-facing ldn/lp2p handlers for input checks.", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] },
      sk: { description: "Audit sieťových ldn/lp2p handlerov: kontroly vstupov.", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] },
      es: { description: "Audita handlers ldn/lp2p de red: controles de entrada.", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] },
      de: { description: "Netzwerk-Handler von ldn/lp2p auf Eingabeprüfungen auditieren.", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] },
      fr: { description: "Auditer les handlers réseau ldn/lp2p : contrôles d’entrée.", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] },
      pt: { description: "Auditar handlers de rede ldn/lp2p: controlos de entrada.", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] },
      ja: { description: "ネットワーク向けldn/lp2p handlerの入力チェックを監査する。", checklist: ["Network reachability justified", "Checks with addresses", "Copy sizes verified", "VERIFIED vs UNKNOWN split"] }
    },
  },
  {
    id: "wc01-shutdown-open-console", number: "7.0", icon: "lock", color: "#f472b6",
    priority: "medium", status: 'active', assignee: null,
    title: "WC-01 Shutdown Test on a Console Where the Page Opens", output: "WC01_SHUTDOWN_OPEN_CONSOLE.md",
    prompt: "AI TASK 7.0 - WC-01 SHUTDOWN TEST ON A CONSOLE WHERE THE PAGE OPENS (PHASE 7)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 6 is complete (7/7 reviewed, no jailbreak). Phase 7 tasks are deliberately smaller: one service or one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 6 Task 6.0 was UNKNOWN: on 23.0.0 the browser never opened (update demanded, correctly cancelled). This task is only for a console owner whose probe page actually opens (probes survived on consoles listed as 23.6.0 and 23.5.0). Test only the shutdown moment.\nInputs: reports/wc01-shutdown-phase/WC01_SHUTDOWN_PHASE.md and reports/wc01-console-probe-completion/ in KriskoAdam/project-zero-website. NEVER update firmware for this task. If an update is demanded, stop, choose Cancel, and report that.\nSteps: 1) Note firmware (as listed) and model. 2) Open probe page, confirm it loaded (photo/log). 3) Close applet, record result. 4) Sleep and wake, record result. 5) HOME exit, record result. Attach all photos/logs. Say \"the probes survived\", do not claim WC-01 code was reached unless logs prove it.\nVerdict exactly one: SHUTDOWN_SURVIVED, CRASH_OBSERVED, UNKNOWN.",
    text: {
      en: { description: "Shutdown test only where the probe page opens. Never update firmware.", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] },
      sk: { description: "Shutdown test len tam, kde sa stránka otvorí. Nikdy neaktualizuj firmware.", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] },
      es: { description: "Prueba de cierre solo donde la página abre. Nunca actualices el firmware.", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] },
      de: { description: "Shutdown-Test nur, wo die Seite öffnet. Firmware nie aktualisieren.", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] },
      fr: { description: "Test de fermeture uniquement où la page s’ouvre. Ne jamais mettre à jour.", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] },
      pt: { description: "Teste de fecho apenas onde a página abre. Nunca atualizar firmware.", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] },
      ja: { description: "ページが開く本体でのみ終了テスト。ファームウェアは更新しない。", checklist: ["Firmware and model noted", "Page load proven", "Close/sleep/HOME recorded", "All photos/logs attached"] }
    },
  }
];

export const noteEn = "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.";

export interface TasksUi {
  nav: string; heading: string; subheading: string; phase: string;
  task: string; priority: string; reviewed: string; high: string; medium: string; low: string;
  output: string; copyPrompt: string; copied: string; free: string;
  taken: string; claim: string; release: string; yourName: string;
  uploadTitle: string; uploadHint: string; dropHere: string;
  chooseFile: string; chooseFolder: string; selectedFiles: string;
  clearFiles: string; submitReport: string; uploading: string;
  thankYou: string; uploadError: string; uploadNotConfigured: string;
  fileTooLarge: string; badFileType: string; submitted: string;
  viewReport: string; status: Record<TaskStatus, string>;
  commonTitle: string; common: string[]; noteTitle: string; note: string;
  metaTitle: string; metaDescription: string;
}

export const tasksUi: Record<Locale, TasksUi> = {
  en: {
    nav: "Tasks",
    heading: "Research Task Assignments",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Active Research Phase",
    task: "TASK",
    priority: "Priority",
    reviewed: "Reviewed",
    high: "High",
    medium: "Medium",
    low: "Low",
    output: "Output",
    copyPrompt: "Copy AI prompt",
    copied: "Copied!",
    free: "Free",
    taken: "Taken",
    claim: "Take this task",
    release: "Release",
    yourName: "Discord username",
    uploadTitle: "Submit report",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Drag & drop files or a folder here",
    chooseFile: "Choose files",
    chooseFolder: "Choose folder",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Clear",
    submitReport: "Upload report",
    uploading: "Uploading…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (executables and scripts are blocked).",
    submitted: "Submitted",
    viewReport: "View report",
    status: { active: "Active", 'in-progress': "In progress", done: "Done" },
    commonTitle: "Common Requirements for All Tasks",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Note",
    note: "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
  sk: {
    nav: "Úlohy",
    heading: "Zadania výskumných úloh",
    subheading: "Nintendo Switch (Mariko) – bezpečnostný výskum",
    phase: "Aktívna fáza výskumu",
    task: "ÚLOHA",
    priority: "Priorita",
    reviewed: "Skontrolované",
    high: "Vysoká",
    medium: "Stredná",
    low: "Nízka",
    output: "Výstup",
    copyPrompt: "Kopírovať AI prompt",
    copied: "Skopírované!",
    free: "Voľná",
    taken: "Obsadená",
    claim: "Prevziať úlohu",
    release: "Uvoľniť",
    yourName: "Discord username",
    uploadTitle: "Odovzdať report",
    uploadHint: "Súbory, zložka alebo .zip — max. 50 súborov, spolu 4 MB. Uloží sa do reports/ na GitHube a úloha sa označí ako hotová.",
    dropHere: "Pretiahni sem súbory alebo zložku",
    chooseFile: "Vybrať súbory",
    chooseFolder: "Vybrať zložku",
    selectedFiles: "Vybraných súborov: {count} · {size}",
    clearFiles: "Zrušiť výber",
    submitReport: "Nahrať report",
    uploading: "Nahrávam…",
    thankYou: "Ďakujeme, {name}! Tvoj output bol nahraný na GitHub a úloha je označená ako hotová.",
    uploadError: "Nahranie zlyhalo. Skús to znova.",
    uploadNotConfigured: "Nahrávanie ešte nie je nastavené (chýba GitHub token).",
    fileTooLarge: "Príliš veľa dát (max. 50 súborov, spolu 4 MB).",
    badFileType: "Tento typ súboru nie je povolený (spustiteľné súbory a skripty sú blokované).",
    submitted: "Odovzdané",
    viewReport: "Zobraziť report",
    status: { active: "Aktívna", 'in-progress': "Prebieha", done: "Hotová" },
    commonTitle: "Spoločné požiadavky pre všetky úlohy",
    common: ["Zdokumentovať potvrdené pozorovania (len fakty)", "Poskytnúť dôkazy (adresy, offsety, inštrukcie, referencie, hashe)", "Priložiť call graph (relevantné funkcie a vzťahy)", "Uviesť nevyriešené otázky", "Poskytnúť jasný záver: CONFIRMED, REFUTED alebo UNKNOWN"],
    noteTitle: "Poznámka",
    note: "Tieto úlohy bežia paralelne s WC-01, ktorá zostáva samostatným vyšetrovaním s vysokou prioritou (XPath virtual dispatch).",
    metaTitle: "Výskumné úlohy — PROJECT ZERO | Bezpečnostný výskum Nintendo Switch Mariko",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
  es: {
    nav: "Tareas",
    heading: "Asignaciones de tareas de investigación",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Fase de investigación activa",
    task: "TAREA",
    priority: "Prioridad",
    reviewed: "Revisado",
    high: "Alta",
    medium: "Media",
    low: "Baja",
    output: "Salida",
    copyPrompt: "Copiar prompt de IA",
    copied: "¡Copiado!",
    free: "Libre",
    taken: "Ocupada",
    claim: "Tomar esta tarea",
    release: "Liberar",
    yourName: "Discord username",
    uploadTitle: "Enviar informe",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Arrastra archivos o una carpeta aquí",
    chooseFile: "Elegir archivos",
    chooseFolder: "Elegir carpeta",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Limpiar",
    submitReport: "Subir informe",
    uploading: "Subiendo…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (executables and scripts are blocked).",
    submitted: "Enviado",
    viewReport: "Ver informe",
    status: { active: "Activa", 'in-progress': "En curso", done: "Hecha" },
    commonTitle: "Requisitos comunes para todas las tareas",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Nota",
    note: "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
  de: {
    nav: "Aufgaben",
    heading: "Forschungsaufgaben",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Aktive Forschungsphase",
    task: "AUFGABE",
    priority: "Priorität",
    reviewed: "Geprüft",
    high: "Hoch",
    medium: "Mittel",
    low: "Niedrig",
    output: "Ausgabe",
    copyPrompt: "KI-Prompt kopieren",
    copied: "Kopiert!",
    free: "Frei",
    taken: "Vergeben",
    claim: "Aufgabe übernehmen",
    release: "Freigeben",
    yourName: "Discord username",
    uploadTitle: "Bericht einreichen",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Dateien oder Ordner hierher ziehen",
    chooseFile: "Dateien wählen",
    chooseFolder: "Ordner wählen",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Leeren",
    submitReport: "Bericht hochladen",
    uploading: "Lädt hoch…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (executables and scripts are blocked).",
    submitted: "Eingereicht",
    viewReport: "Bericht ansehen",
    status: { active: "Aktiv", 'in-progress': "Läuft", done: "Fertig" },
    commonTitle: "Gemeinsame Anforderungen für alle Aufgaben",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Hinweis",
    note: "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
  fr: {
    nav: "Tâches",
    heading: "Tâches de recherche",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Phase de recherche active",
    task: "TÂCHE",
    priority: "Priorité",
    reviewed: "Vérifié",
    high: "Haute",
    medium: "Moyenne",
    low: "Basse",
    output: "Sortie",
    copyPrompt: "Copier le prompt IA",
    copied: "Copié !",
    free: "Libre",
    taken: "Prise",
    claim: "Prendre cette tâche",
    release: "Libérer",
    yourName: "Discord username",
    uploadTitle: "Soumettre le rapport",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Glissez des fichiers ou un dossier ici",
    chooseFile: "Choisir des fichiers",
    chooseFolder: "Choisir un dossier",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Effacer",
    submitReport: "Téléverser le rapport",
    uploading: "Téléversement…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (executables and scripts are blocked).",
    submitted: "Soumis",
    viewReport: "Voir le rapport",
    status: { active: "Active", 'in-progress': "En cours", done: "Terminée" },
    commonTitle: "Exigences communes à toutes les tâches",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Note",
    note: "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
  pt: {
    nav: "Tarefas",
    heading: "Tarefas de investigação",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Fase de investigação ativa",
    task: "TAREFA",
    priority: "Prioridade",
    reviewed: "Revisto",
    high: "Alta",
    medium: "Média",
    low: "Baixa",
    output: "Saída",
    copyPrompt: "Copiar prompt Codex",
    copied: "Copiado!",
    free: "Livre",
    taken: "Ocupada",
    claim: "Assumir esta tarefa",
    release: "Libertar",
    yourName: "Discord username",
    uploadTitle: "Enviar relatório",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "Arraste ficheiros ou uma pasta para aqui",
    chooseFile: "Escolher ficheiros",
    chooseFolder: "Escolher pasta",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "Limpar",
    submitReport: "Carregar relatório",
    uploading: "A carregar…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (executables and scripts are blocked).",
    submitted: "Enviado",
    viewReport: "Ver relatório",
    status: { active: "Ativa", 'in-progress': "Em curso", done: "Concluída" },
    commonTitle: "Requisitos comuns a todas as tarefas",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Nota",
    note: "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
  ja: {
    nav: "タスク",
    heading: "研究タスク割り当て",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "進行中の研究フェーズ",
    task: "タスク",
    priority: "優先度",
    reviewed: "確認済み",
    high: "高",
    medium: "中",
    low: "低",
    output: "出力",
    copyPrompt: "Codexプロンプトをコピー",
    copied: "コピーしました！",
    free: "空き",
    taken: "担当中",
    claim: "このタスクを担当",
    release: "解放",
    yourName: "Discord username",
    uploadTitle: "レポート提出",
    uploadHint: "Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.",
    dropHere: "ファイルまたはフォルダをここにドロップ",
    chooseFile: "ファイルを選択",
    chooseFolder: "フォルダを選択",
    selectedFiles: "{count} file(s) selected · {size}",
    clearFiles: "クリア",
    submitReport: "レポートをアップロード",
    uploading: "アップロード中…",
    thankYou: "Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.",
    uploadError: "Upload failed. Please try again.",
    uploadNotConfigured: "Upload is not configured yet (missing GitHub token).",
    fileTooLarge: "Too much data (max 50 files, 4 MB in total).",
    badFileType: "That file type is not accepted (executables and scripts are blocked).",
    submitted: "提出済み",
    viewReport: "レポートを見る",
    status: { active: "進行可能", 'in-progress': "進行中", done: "完了" },
    commonTitle: "全タスク共通要件",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "注記",
    note: "Phase 7 tasks are smaller: one service or one question per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: settings value range, I18N internal codec function, fsp-srv/csrng dispatch, nifm client comparison, ldn input audit, WC-01 shutdown.",
  },
};
