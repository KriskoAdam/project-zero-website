import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (seed data)
 *  Day-to-day editing happens in the /admin panel (password in
 *  the ADMIN_PASSWORD env var in Vercel); edits are stored in KV
 *  and apply immediately. This file is the seed / fallback and
 *  the reset target in the admin panel.
 * ============================================================
 *  Phase 7 tasks 1.0-7.0. On 2026-12-28 Task 1.0 was replaced
 *  again with a new bsdsocket task for Valtranx; all other
 *  current tasks are unchanged.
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
    id: "bsdsocket-three-handler-input-audit", number: "1.0", icon: "network", color: "#38c8f0",
    priority: "medium", status: 'active', assignee: null,
    title: "bsdsocket: Three Handler Input Audit", output: "BSDSOCKET_THREE_HANDLER_INPUT_AUDIT.md",
    prompt: "AI TASK 1.0 - BSDSOCKET: THREE HANDLER INPUT AUDIT (NEW TASK FOR VALTRANX)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a new Task 1.0 replacing the previous settings task in the same slot; all other current tasks stay unchanged. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; the exact input path is given below. If that file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 6 decoded bsdsocket dispatch (9 ProcessMessage functions, 114 handlers, no defect found), but the handlers themselves were not input-audited. Audit only THREE handlers, no more: from the dispatch table pick three handlers that take a client buffer, length, address or socket option, and name why you picked those three.\nInput: reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md in KriskoAdam/project-zero-website, plus the exact bsdsocket binary named in that report (state name, size, SHA-256 and firmware; if the binary is unavailable, stop at UNKNOWN and list exactly what is missing).\nSteps: 1) For each of the 3 handlers: command ID, service name, handler address. 2) List every client-controlled field (buffer, length, offset, option, address) and every check on it, with instruction addresses; separate client-data checks from reply-buffer checks. 3) Trace where each length/offset is used (copy, allocation, index) and whether the check happens before that use. 4) State retail caller reachability evidence or UNKNOWN. Do not claim a bug or jailbreak without the full chain.\nOUTPUT FILE (REQUIRED): Create the main report file named exactly BSDSOCKET_THREE_HANDLER_INPUT_AUDIT.md. Do not only answer in chat. Upload BSDSOCKET_THREE_HANDLER_INPUT_AUDIT.md together with all other generated files when you submit the task.\nVerdict exactly one: INPUT_CHECKS_VERIFIED, PARTIAL, CHECK_MISSING, UNKNOWN.",
    text: {
      en: { description: "Audit only three bsdsocket handlers that take client buffers or options.", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
      sk: { description: "Skontroluj len tri bsdsocket handlery s klientskými buffermi alebo voľbami.", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
      es: { description: "Audita solo tres handlers bsdsocket con buffers u opciones del cliente.", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
      de: { description: "Nur drei bsdsocket-Handler mit Client-Buffern oder Optionen prüfen.", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
      fr: { description: "Auditer seulement trois handlers bsdsocket avec buffers ou options client.", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
      pt: { description: "Auditar apenas três handlers bsdsocket com buffers ou opções do cliente.", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
      ja: { description: "クライアントのバッファやオプションを受けるbsdsocket handlerを3つだけ監査する。", checklist: ["3 handlers named with command IDs", "Client fields and checks listed", "Length/offset use traced", "Reachability or UNKNOWN"] },
    },
  },
  {
    id: "i18n-codec-runtime-236-identity", number: "2.0", icon: "i18n", color: "#a78bfa",
    priority: "high", status: 'active', assignee: null,
    title: "I18N Codec Runtime Selection and 23.6.0 Identity", output: "I18N_CODEC_RUNTIME_236_IDENTITY.md",
    prompt: "AI TASK 2.0 - I18N CODEC RUNTIME SELECTION AND 23.6.0 IDENTITY (PHASE 7 REPLACEMENT)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 7 Tasks 1, 2, 4, 5 and 6 are done and reviewed; Tasks 3 (fsp-srv) and 7 (WC-01) are unchanged and still active. This is a new replacement task in the same slot. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 7 Task 2.0 proved ALL_CODECS_COHERENT_PROVEN only for the analysed 23.5.0 binary; only codec ID 0x21 held a state pointer, and runtime selection plus 23.6.0 identity stayed UNKNOWN. Question: is the 23.6.0 peer_wkc binary the same in the relevant functions, and which codec IDs can retail runtime actually select?\nInputs: reports/i18n-internal-codec-function/ (read the uploaded report there) and reports/i18n-codec-proof-recheck/I18N_CODEC_PROOF_RECHECK.md in KriskoAdam/project-zero-website; state exact artifact names, sizes and SHA-256 for both firmware versions, or name the missing artifact.\nSteps: 1) Compare function 0x15c40 (state your address convention; note NRO/ELF offset difference) and its callers between 23.5.0 and 23.6.0, instruction-level where possible. 2) Trace runtime codec selection: who supplies the codec ID, what values are reachable, with callsites. 3) Confirm or refute that only 0x21 holds state in 23.6.0. 4) If either binary is missing, stop at UNKNOWN and list exactly what is needed.\nVerdict exactly one: IDENTITY_AND_SELECTION_PROVEN, DIFFERENCE_FOUND, UNKNOWN.",
    text: {
      en: { description: "Verify 23.6.0 codec identity and which codec IDs runtime can select.", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] },
      sk: { description: "Over identitu codecu v 23.6.0 a ktoré ID runtime vyberá.", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] },
      es: { description: "Verifica la identidad 23.6.0 y los códecs seleccionables.", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] },
      de: { description: "23.6.0-Identität und wählbare Codec-IDs prüfen.", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] },
      fr: { description: "Vérifier l’identité 23.6.0 et les codecs sélectionnables.", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] },
      pt: { description: "Verificar identidade 23.6.0 e codecs selecionáveis.", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] },
      ja: { description: "23.6.0の同一性と選択可能なcodec IDを確認する。", checklist: ["23.5.0 vs 23.6.0 compared", "Runtime selection traced", "0x21 state rechecked", "Missing artifacts named"] }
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
    id: "csrng-handler-output-audit", number: "4.0", icon: "lock", color: "#34d399",
    priority: "medium", status: 'active', assignee: null,
    title: "csrng Command 0 Handler and Output Audit", output: "CSRNG_HANDLER_OUTPUT_AUDIT.md",
    prompt: "AI TASK 4.0 - CSRNG COMMAND 0 HANDLER AND OUTPUT AUDIT (PHASE 7 REPLACEMENT)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 7 Tasks 1, 2, 4, 5 and 6 are done and reviewed; Tasks 3 (fsp-srv) and 7 (WC-01) are unchanged and still active. This is a new replacement task in the same slot. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 7 Task 4.0 decoded csrng: only command 0 exists, handler 0x1ef0, other IDs are rejected. Question: does that one handler check the client output buffer size correctly, and what exactly does it write?\nInputs: reports/ipc-csrng-dispatch_v2/IPC_CSRNG_DISPATCH.md in KriskoAdam/project-zero-website (use the latest version folder if a newer one exists) and the exact spl.kip1 artifact named there.\nSteps: 1) Decode handler 0x1ef0 fully (state address convention): inputs, size fields, every comparison with addresses. 2) Trace the output write: destination, length source, maximum bytes written. 3) Check error paths and the rejection of other command IDs. 4) List any retail caller evidence or UNKNOWN; do not invent key material claims.\nVerdict exactly one: OUTPUT_GUARDED, CHECK_MISSING, UNKNOWN.",
    text: {
      en: { description: "Audit the single csrng handler: output size checks and writes.", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] },
      sk: { description: "Audit jediného csrng handlera: kontroly veľkosti výstupu.", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] },
      es: { description: "Audita el único handler csrng: tamaño de salida.", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] },
      de: { description: "Den einzigen csrng-Handler und seine Ausgabe prüfen.", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] },
      fr: { description: "Auditer l’unique handler csrng et sa sortie.", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] },
      pt: { description: "Auditar o único handler csrng e a sua saída.", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] },
      ja: { description: "唯一のcsrng handlerと出力サイズを監査する。", checklist: ["Handler fully decoded", "Size comparisons listed", "Write length traced", "Error paths checked"] }
    },
  },
  {
    id: "nifm-client-artifact-acquisition", number: "5.0", icon: "network", color: "#38c8f0",
    priority: "medium", status: 'active', assignee: null,
    title: "nifm Client Artifact Acquisition (systemWeb/openWeb)", output: "NIFM_CLIENT_ARTIFACT_ACQUISITION.md",
    prompt: "AI TASK 5.0 - NIFM CLIENT ARTIFACT ACQUISITION (SYSTEMWEB/OPENWEB) (PHASE 7 REPLACEMENT)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 7 Tasks 1, 2, 4, 5 and 6 are done and reviewed; Tasks 3 (fsp-srv) and 7 (WC-01) are unchanged and still active. This is a new replacement task in the same slot. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Phase 7 Task 5.0 verdict UNKNOWN because the 23.6.0 systemWeb/openWeb client binaries were missing and 0 nifm client builders were extracted. This task is only to locate and identify the right client artifacts, not to redo the comparison.\nInputs: reports/ipc-nifm-client-comparison/IPC_NIFM_CLIENT_COMPARISON.md and reports/artifact-acquisition-236/ in KriskoAdam/project-zero-website; read what was already searched so you do not repeat it blindly.\nSteps: 1) List every artifact source checked (exact paths/names) and what was found or missing. 2) For each candidate client binary: name, size, SHA-256, title/firmware origin, and evidence it contains nifm client code (service name strings or builder callsites with addresses). 3) Upload only hashes/manifests and analysis files, no copyrighted binaries. 4) State clearly whether the client-vs-server comparison can now be done, and by whom.\nVerdict exactly one: CLIENT_ARTIFACTS_FOUND, STILL_MISSING, UNKNOWN.",
    text: {
      en: { description: "Locate the missing nifm client binaries and prove what they are.", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] },
      sk: { description: "Nájdi chýbajúce nifm klientské binárky a dokáž ich pôvod.", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] },
      es: { description: "Localiza los binarios cliente nifm que faltan.", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] },
      de: { description: "Fehlende nifm-Client-Binaries finden und belegen.", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] },
      fr: { description: "Localiser les binaires client nifm manquants.", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] },
      pt: { description: "Localizar os binários cliente nifm em falta.", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] },
      ja: { description: "不足しているnifmクライアントを探し、証拠を示す。", checklist: ["Sources checked listed", "Hashes and origin given", "nifm evidence shown", "Next step stated"] }
    },
  },
  {
    id: "lp2p-remaining-commands-wireless", number: "6.0", icon: "network", color: "#fbbf24",
    priority: "high", status: 'active', assignee: null,
    title: "lp2p Remaining Commands and Wireless Packet Path", output: "LP2P_REMAINING_COMMANDS_WIRELESS.md",
    prompt: "AI TASK 6.0 - LP2P REMAINING COMMANDS AND WIRELESS PACKET PATH (PHASE 7 REPLACEMENT)\nYou are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 7 Tasks 1, 2, 4, 5 and 6 are done and reviewed; Tasks 3 (fsp-srv) and 7 (WC-01) are unchanged and still active. This is a new replacement task in the same slot. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on. State your address convention (ELF VA vs NRO) for every address.\nCommon rules: exact artifact name, size and SHA-256; firmware version and file origin; function addresses, callsites and instructions as evidence; separate VERIFIED / INFERRED / UNKNOWN; list counter-evidence and missing artifacts; never invent addresses, callgraph edges, test results or runtime behaviour; upload ALL files your AI generated into this task on the website, not only the main report. End with the exact verdict set given and a 5-sentence simple summary everyone understands.\nObjective: Alfredo corrected Phase 7 Task 6.0: INPUT_CHECKS_VERIFIED was too strong. Only 11 of 28 lp2p commands were listed, several quoted checks were reply-buffer checks rather than client-data checks, and wireless packets were not covered, so the honest verdict is PARTIAL. This task finishes the missing part.\nInputs: reports/ipc-ldn-handler-input-audit/ (read the uploaded report there) and reports/ipc-ldn-dispatch/IPC_LDN_DISPATCH.md in KriskoAdam/project-zero-website, and the exact ldn binary named there.\nSteps: 1) List all 28 lp2p commands and mark the 17 not covered before. 2) For each, give handler address and separate client-data checks from reply-buffer checks, with instruction addresses. 3) Trace whether wireless/network packet data can reach these handlers, with evidence or UNKNOWN; do not call a handler network-facing without that chain. 4) Re-state the combined verdict honestly, including what remains UNKNOWN.\nVerdict exactly one: INPUT_CHECKS_VERIFIED, PARTIAL, CHECK_MISSING, UNKNOWN.",
    text: {
      en: { description: "Finish lp2p: remaining commands, client vs reply checks, wireless path.", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] },
      sk: { description: "Dokonči lp2p: zvyšné príkazy a wireless cesta.", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] },
      es: { description: "Completa lp2p: comandos restantes y ruta wireless.", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] },
      de: { description: "lp2p vervollständigen: restliche Kommandos, Wireless-Pfad.", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] },
      fr: { description: "Terminer lp2p : commandes restantes, chemin wireless.", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] },
      pt: { description: "Completar lp2p: comandos restantes, caminho wireless.", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] },
      ja: { description: "lp2pの残りコマンドと無線経路を完成させる。", checklist: ["All 28 commands listed", "17 missing covered", "Client vs reply checks split", "Wireless reachability proven or UNKNOWN"] }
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

export const noteEn = "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.";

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
    note: "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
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
    note: "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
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
    note: "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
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
    note: "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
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
    note: "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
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
    note: "Tasks 3 and 7 are unchanged; the other slots are new. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 7: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, WC-01 shutdown.",
  },
};
