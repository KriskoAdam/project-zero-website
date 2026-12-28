import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (seed data)
 *  Day-to-day editing happens in the /admin panel (password in
 *  the ADMIN_PASSWORD env var in Vercel); edits are stored in KV
 *  and apply immediately. This file is the seed / fallback and
 *  the reset target in the admin panel.
 * ============================================================
 *  Phase 6 tasks 1.0-7.0, replacing the completed Phase 5 set
 *  (7/7 reviewed 2026-12-28, no jailbreak). Phase 6 tasks are
 *  smaller: one service, one question per task.
 *  Mark solved: status: 'active' -> 'done' (or 'in-progress').
 *  Claim: assignee: 'Name' (null = free); with KV connected,
 *  members claim/release on the page and everyone sees it.
 *  Output upload on the page commits to reports/<task-id>/.
 *  Each task carries its own full Codex prompt in `prompt`,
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
    id: "nfc-nfp-variant-binding",
    number: "1.0",
    icon: "nfc",
    color: "#a78bfa",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "NFC: Which Service Variant Reaches the Debug Read-All?",
    output: "NFC_NFP_VARIANT_BINDING.md",
    prompt: `CODEX TASK 1.0 - NFC NFP VARIANT BINDING (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 5.0 found a debug read-all function (work function 0x5fb00, wrapper 0x58330) that copies the whole 0x298-byte NFC tag record without the access-ID gate [ctx+0x353]&1 that normal paths check. Verdict was UNKNOWN because nobody proved which service variant reaches it: nfp:user (bad), nfp:sys (medium) or nfp:dbg only (expected, debug-only). Answer only that question.

Inputs (use only these)
- reports/nfc-debug-dispatch-audit/NFC_DEBUG_DISPATCH_AUDIT.md (Phase 5, Johnny)
- The nfp server binary from switch.zip / the 23.6.0 artifact set named in reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md. State the exact file name, size and SHA-256 you used.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. Find where the strings nfp:user, nfp:sys, nfp:dbg are registered; record each registration callsite and the object/vtable passed.
2. For each variant, list its vtable entries (command ID -> handler address) with evidence.
3. Trace the computed dispatch that reaches wrapper 0x58330: find the switch/jump table, its base, index range and the entry that lands on 0x58330.
4. State for each variant: can it reach 0x58330 -> 0x5fb00? YES / NO / UNKNOWN, with the chain of addresses.
5. Re-check the three gates (mounted, mount-type, access-ID) on that path only.

Required output
One table: variant | registration address | vtable address | command count | reaches debug read-all YES/NO/UNKNOWN | evidence addresses. Then the dispatch chain in order.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): DBG_ONLY_BOUNDED, USER_REACHABLE, SYS_REACHABLE, UNKNOWN
`,
    text: {
      en: {
        description: "Prove which NFC service variant (nfp:user, nfp:sys or nfp:dbg) can reach the debug read-all that skips the access-ID gate.",
        checklist: [
          "Register nfp:user/sys/dbg callsites",
          "Vtable per variant with evidence",
          "Trace computed dispatch to 0x58330",
          "YES/NO/UNKNOWN per variant",
        ],
      },
      sk: {
        description: "Dokáž, ktorý variant NFC služby (nfp:user, nfp:sys alebo nfp:dbg) dosiahne debug read-all bez access-ID kontroly.",
        checklist: [
          "Registrácie nfp:user/sys/dbg",
          "Vtable pre každý variant s dôkazom",
          "Stopa dispatchu na 0x58330",
          "ÁNO/NIE/UNKNOWN pre každý variant",
        ],
      },
      es: {
        description: "Demuestra qué variante NFC (nfp:user, nfp:sys o nfp:dbg) alcanza el debug read-all sin control de access-ID.",
        checklist: [
          "Registros nfp:user/sys/dbg",
          "Vtable por variante con evidencia",
          "Rastrear dispatch hasta 0x58330",
          "SÍ/NO/UNKNOWN por variante",
        ],
      },
      de: {
        description: "Beweise, welche NFC-Variante (nfp:user, nfp:sys oder nfp:dbg) das Debug-Read-All ohne Access-ID-Prüfung erreicht.",
        checklist: [
          "Registrierungen nfp:user/sys/dbg",
          "Vtable je Variante mit Belegen",
          "Dispatch bis 0x58330 verfolgen",
          "JA/NEIN/UNKNOWN je Variante",
        ],
      },
      fr: {
        description: "Prouver quelle variante NFC (nfp:user, nfp:sys ou nfp:dbg) atteint le debug read-all sans contrôle access-ID.",
        checklist: [
          "Enregistrements nfp:user/sys/dbg",
          "Vtable par variante avec preuves",
          "Tracer le dispatch vers 0x58330",
          "OUI/NON/UNKNOWN par variante",
        ],
      },
      pt: {
        description: "Provar qual variante NFC (nfp:user, nfp:sys ou nfp:dbg) alcança o debug read-all sem controlo access-ID.",
        checklist: [
          "Registos nfp:user/sys/dbg",
          "Vtable por variante com evidência",
          "Rastrear dispatch até 0x58330",
          "SIM/NÃO/UNKNOWN por variante",
        ],
      },
      ja: {
        description: "どのNFCサービスvariant（nfp:user/sys/dbg）がaccess-ID検査なしのdebug read-allに到達するか証明する。",
        checklist: [
          "nfp:user/sys/dbg登録箇所",
          "variantごとのvtableと証拠",
          "0x58330へのdispatch追跡",
          "variantごとにYES/NO/UNKNOWN",
        ],
      },
    },
  },
  {
    id: "ipc-bsdsocket-dispatch",
    number: "2.0",
    icon: "network",
    color: "#fb7185",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC One Service: bsdsocket Dispatch Decode",
    output: "IPC_BSDSOCKET_DISPATCH.md",
    prompt: `CODEX TASK 2.0 - IPC BSDSOCKET DISPATCH DECODE (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 3.0 (Johnny, PARTIAL_MAP) decoded ns:web and ns:vm, and found 9 SFCI-validating ProcessMessage functions in the bsdsocket server, but could not bind them to service names (bsd:a, sfdnsres, nsd:u). Decode ONLY the bsdsocket server: bind each ProcessMessage to its service name and list its commands. DNS names and socket data come from page traffic, so this server matters.

Inputs (use only these)
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md (Phase 5, Johnny)
- The bsdsocket server binary from switch.zip / the 23.6.0 artifact set in reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md. State exact file name, size, SHA-256.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. Find registration of each name (bsd:a, sfdnsres, nsd:u): string address, referencing instruction, object/vtable passed.
2. For each ProcessMessage, follow its switch: list every command ID and handler address; mark the default/error slot.
3. For 3 handlers only (pick the ones taking a length, offset or handle from the client), check: is the value range-checked before use? Quote the check instruction or write NO CHECK FOUND IN THIS HANDLER.
4. Compare with the applet client builders for these names if present; list command IDs the client sends that the server does not implement, and vice versa.

Required output
Table 1: service name | registration address | ProcessMessage address | command count. Table 2: command ID | handler address | evidence. Table 3: handler | client value | check instruction address | VERIFIED/UNKNOWN.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): DISPATCH_DECODED, PARTIAL_MAP, UNKNOWN
`,
    text: {
      en: {
        description: "Decode only the bsdsocket server: bind its ProcessMessage functions to bsd:a, sfdnsres, nsd:u and list command ID to handler.",
        checklist: [
          "Registration per service name",
          "Command ID to handler table",
          "Check 3 handlers for length/offset/handle checks",
          "Client vs server command comparison",
        ],
      },
      sk: {
        description: "Dekóduj len server bsdsocket: priraď ProcessMessage funkcie k bsd:a, sfdnsres, nsd:u a vypíš command ID na handler.",
        checklist: [
          "Registrácia každého mena služby",
          "Tabuľka command ID na handler",
          "Skontroluj 3 handlery (dĺžka/offset/handle)",
          "Porovnanie klient vs server príkazov",
        ],
      },
      es: {
        description: "Decodifica solo el servidor bsdsocket: vincula ProcessMessage a bsd:a, sfdnsres, nsd:u y lista command ID a handler.",
        checklist: [
          "Registro por nombre de servicio",
          "Tabla command ID a handler",
          "Revisar 3 handlers (longitud/offset/handle)",
          "Comparación cliente vs servidor",
        ],
      },
      de: {
        description: "Nur den bsdsocket-Server dekodieren: ProcessMessage an bsd:a, sfdnsres, nsd:u binden und Command-ID zu Handler listen.",
        checklist: [
          "Registrierung je Servicename",
          "Tabelle Command-ID zu Handler",
          "3 Handler auf Längen/Offset/Handle-Prüfung prüfen",
          "Client- vs Server-Befehle vergleichen",
        ],
      },
      fr: {
        description: "Décoder uniquement le serveur bsdsocket : lier ProcessMessage à bsd:a, sfdnsres, nsd:u et lister command ID vers handler.",
        checklist: [
          "Enregistrement par nom de service",
          "Table command ID vers handler",
          "Vérifier 3 handlers (longueur/offset/handle)",
          "Comparaison client vs serveur",
        ],
      },
      pt: {
        description: "Descodificar apenas o servidor bsdsocket: ligar ProcessMessage a bsd:a, sfdnsres, nsd:u e listar command ID para handler.",
        checklist: [
          "Registo por nome de serviço",
          "Tabela command ID para handler",
          "Verificar 3 handlers (comprimento/offset/handle)",
          "Comparação cliente vs servidor",
        ],
      },
      ja: {
        description: "bsdsocketサーバーのみ解読：ProcessMessageをbsd:a, sfdnsres, nsd:uに結び付け、command IDからhandlerを一覧化。",
        checklist: [
          "サービス名ごとの登録",
          "command IDからhandlerの表",
          "3 handlerの長さ/offset/handle検査",
          "クライアントとサーバーの比較",
        ],
      },
    },
  },
  {
    id: "ipc-nifm-dispatch",
    number: "3.0",
    icon: "ipc",
    color: "#60a5fa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC One Service: nifm Dispatch Decode",
    output: "IPC_NIFM_DISPATCH.md",
    prompt: `CODEX TASK 3.0 - IPC NIFM DISPATCH DECODE (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 3.0 (Johnny, PARTIAL_MAP) decoded ns:web and ns:vm, and found 6 SFCI-validating ProcessMessage functions in the nifm server, but could not bind them to service names (nifm:s and related nifm names). Decode ONLY the nifm server: bind each ProcessMessage to its service name and list its commands. Network configuration answers go back to the browser applet.

Inputs (use only these)
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md (Phase 5, Johnny)
- The nifm server binary from switch.zip / the 23.6.0 artifact set in reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md. State exact file name, size, SHA-256.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. Find registration of each name (nifm:s and related nifm names): string address, referencing instruction, object/vtable passed.
2. For each ProcessMessage, follow its switch: list every command ID and handler address; mark the default/error slot.
3. For 3 handlers only (pick the ones taking a length, offset or handle from the client), check: is the value range-checked before use? Quote the check instruction or write NO CHECK FOUND IN THIS HANDLER.
4. Compare with the applet client builders for these names if present; list command IDs the client sends that the server does not implement, and vice versa.

Required output
Table 1: service name | registration address | ProcessMessage address | command count. Table 2: command ID | handler address | evidence. Table 3: handler | client value | check instruction address | VERIFIED/UNKNOWN.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): DISPATCH_DECODED, PARTIAL_MAP, UNKNOWN
`,
    text: {
      en: {
        description: "Decode only the nifm server: bind its ProcessMessage functions to nifm:s and related nifm names and list command ID to handler.",
        checklist: [
          "Registration per service name",
          "Command ID to handler table",
          "Check 3 handlers for length/offset/handle checks",
          "Client vs server command comparison",
        ],
      },
      sk: {
        description: "Dekóduj len server nifm: priraď ProcessMessage funkcie k nifm:s and related nifm names a vypíš command ID na handler.",
        checklist: [
          "Registrácia každého mena služby",
          "Tabuľka command ID na handler",
          "Skontroluj 3 handlery (dĺžka/offset/handle)",
          "Porovnanie klient vs server príkazov",
        ],
      },
      es: {
        description: "Decodifica solo el servidor nifm: vincula ProcessMessage a nifm:s and related nifm names y lista command ID a handler.",
        checklist: [
          "Registro por nombre de servicio",
          "Tabla command ID a handler",
          "Revisar 3 handlers (longitud/offset/handle)",
          "Comparación cliente vs servidor",
        ],
      },
      de: {
        description: "Nur den nifm-Server dekodieren: ProcessMessage an nifm:s and related nifm names binden und Command-ID zu Handler listen.",
        checklist: [
          "Registrierung je Servicename",
          "Tabelle Command-ID zu Handler",
          "3 Handler auf Längen/Offset/Handle-Prüfung prüfen",
          "Client- vs Server-Befehle vergleichen",
        ],
      },
      fr: {
        description: "Décoder uniquement le serveur nifm : lier ProcessMessage à nifm:s and related nifm names et lister command ID vers handler.",
        checklist: [
          "Enregistrement par nom de service",
          "Table command ID vers handler",
          "Vérifier 3 handlers (longueur/offset/handle)",
          "Comparaison client vs serveur",
        ],
      },
      pt: {
        description: "Descodificar apenas o servidor nifm: ligar ProcessMessage a nifm:s and related nifm names e listar command ID para handler.",
        checklist: [
          "Registo por nome de serviço",
          "Tabela command ID para handler",
          "Verificar 3 handlers (comprimento/offset/handle)",
          "Comparação cliente vs servidor",
        ],
      },
      ja: {
        description: "nifmサーバーのみ解読：ProcessMessageをnifm:s and related nifm namesに結び付け、command IDからhandlerを一覧化。",
        checklist: [
          "サービス名ごとの登録",
          "command IDからhandlerの表",
          "3 handlerの長さ/offset/handle検査",
          "クライアントとサーバーの比較",
        ],
      },
    },
  },
  {
    id: "ipc-ldn-dispatch",
    number: "4.0",
    icon: "layers",
    color: "#2dd4bf",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC One Service: ldn Dispatch Decode",
    output: "IPC_LDN_DISPATCH.md",
    prompt: `CODEX TASK 4.0 - IPC LDN DISPATCH DECODE (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 3.0 (Johnny, PARTIAL_MAP) decoded ns:web and ns:vm, and found 13 SFCI-validating ProcessMessage functions in the ldn server, but could not bind them to service names (ldn:m, lp2p:m). Decode ONLY the ldn server: bind each ProcessMessage to its service name and list its commands. Local-network state is reachable from applets; keep scope to ldn only, lp2p is a different binary if separate - say so if it is.

Inputs (use only these)
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md (Phase 5, Johnny)
- The ldn server binary from switch.zip / the 23.6.0 artifact set in reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md. State exact file name, size, SHA-256.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. Find registration of each name (ldn:m, lp2p:m): string address, referencing instruction, object/vtable passed.
2. For each ProcessMessage, follow its switch: list every command ID and handler address; mark the default/error slot.
3. For 3 handlers only (pick the ones taking a length, offset or handle from the client), check: is the value range-checked before use? Quote the check instruction or write NO CHECK FOUND IN THIS HANDLER.
4. Compare with the applet client builders for these names if present; list command IDs the client sends that the server does not implement, and vice versa.

Required output
Table 1: service name | registration address | ProcessMessage address | command count. Table 2: command ID | handler address | evidence. Table 3: handler | client value | check instruction address | VERIFIED/UNKNOWN.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): DISPATCH_DECODED, PARTIAL_MAP, UNKNOWN
`,
    text: {
      en: {
        description: "Decode only the ldn server: bind its ProcessMessage functions to ldn:m, lp2p:m and list command ID to handler.",
        checklist: [
          "Registration per service name",
          "Command ID to handler table",
          "Check 3 handlers for length/offset/handle checks",
          "Client vs server command comparison",
        ],
      },
      sk: {
        description: "Dekóduj len server ldn: priraď ProcessMessage funkcie k ldn:m, lp2p:m a vypíš command ID na handler.",
        checklist: [
          "Registrácia každého mena služby",
          "Tabuľka command ID na handler",
          "Skontroluj 3 handlery (dĺžka/offset/handle)",
          "Porovnanie klient vs server príkazov",
        ],
      },
      es: {
        description: "Decodifica solo el servidor ldn: vincula ProcessMessage a ldn:m, lp2p:m y lista command ID a handler.",
        checklist: [
          "Registro por nombre de servicio",
          "Tabla command ID a handler",
          "Revisar 3 handlers (longitud/offset/handle)",
          "Comparación cliente vs servidor",
        ],
      },
      de: {
        description: "Nur den ldn-Server dekodieren: ProcessMessage an ldn:m, lp2p:m binden und Command-ID zu Handler listen.",
        checklist: [
          "Registrierung je Servicename",
          "Tabelle Command-ID zu Handler",
          "3 Handler auf Längen/Offset/Handle-Prüfung prüfen",
          "Client- vs Server-Befehle vergleichen",
        ],
      },
      fr: {
        description: "Décoder uniquement le serveur ldn : lier ProcessMessage à ldn:m, lp2p:m et lister command ID vers handler.",
        checklist: [
          "Enregistrement par nom de service",
          "Table command ID vers handler",
          "Vérifier 3 handlers (longueur/offset/handle)",
          "Comparaison client vs serveur",
        ],
      },
      pt: {
        description: "Descodificar apenas o servidor ldn: ligar ProcessMessage a ldn:m, lp2p:m e listar command ID para handler.",
        checklist: [
          "Registo por nome de serviço",
          "Tabela command ID para handler",
          "Verificar 3 handlers (comprimento/offset/handle)",
          "Comparação cliente vs servidor",
        ],
      },
      ja: {
        description: "ldnサーバーのみ解読：ProcessMessageをldn:m, lp2p:mに結び付け、command IDからhandlerを一覧化。",
        checklist: [
          "サービス名ごとの登録",
          "command IDからhandlerの表",
          "3 handlerの長さ/offset/handle検査",
          "クライアントとサーバーの比較",
        ],
      },
    },
  },
  {
    id: "ipc-settings-dispatch",
    number: "5.0",
    icon: "lock",
    color: "#fbbf24",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC One Service: settings Dispatch Decode",
    output: "IPC_SETTINGS_DISPATCH.md",
    prompt: `CODEX TASK 5.0 - IPC SETTINGS DISPATCH DECODE (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 3.0 (Johnny, PARTIAL_MAP) decoded ns:web and ns:vm, and found 6 SFCI-validating ProcessMessage functions in the settings server, but could not bind them to service names (set, set:sys). Decode ONLY the settings server: bind each ProcessMessage to its service name and list its commands. Console settings must not be writable from a web applet; focus on which commands write, not only read.

Inputs (use only these)
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md (Phase 5, Johnny)
- The settings server binary from switch.zip / the 23.6.0 artifact set in reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md. State exact file name, size, SHA-256.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. Find registration of each name (set, set:sys): string address, referencing instruction, object/vtable passed.
2. For each ProcessMessage, follow its switch: list every command ID and handler address; mark the default/error slot.
3. For 3 handlers only (pick the ones taking a length, offset or handle from the client), check: is the value range-checked before use? Quote the check instruction or write NO CHECK FOUND IN THIS HANDLER.
4. Compare with the applet client builders for these names if present; list command IDs the client sends that the server does not implement, and vice versa.

Required output
Table 1: service name | registration address | ProcessMessage address | command count. Table 2: command ID | handler address | evidence. Table 3: handler | client value | check instruction address | VERIFIED/UNKNOWN.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): DISPATCH_DECODED, PARTIAL_MAP, UNKNOWN
`,
    text: {
      en: {
        description: "Decode only the settings server: bind its ProcessMessage functions to set, set:sys and list command ID to handler.",
        checklist: [
          "Registration per service name",
          "Command ID to handler table",
          "Check 3 handlers for length/offset/handle checks",
          "Client vs server command comparison",
        ],
      },
      sk: {
        description: "Dekóduj len server settings: priraď ProcessMessage funkcie k set, set:sys a vypíš command ID na handler.",
        checklist: [
          "Registrácia každého mena služby",
          "Tabuľka command ID na handler",
          "Skontroluj 3 handlery (dĺžka/offset/handle)",
          "Porovnanie klient vs server príkazov",
        ],
      },
      es: {
        description: "Decodifica solo el servidor settings: vincula ProcessMessage a set, set:sys y lista command ID a handler.",
        checklist: [
          "Registro por nombre de servicio",
          "Tabla command ID a handler",
          "Revisar 3 handlers (longitud/offset/handle)",
          "Comparación cliente vs servidor",
        ],
      },
      de: {
        description: "Nur den settings-Server dekodieren: ProcessMessage an set, set:sys binden und Command-ID zu Handler listen.",
        checklist: [
          "Registrierung je Servicename",
          "Tabelle Command-ID zu Handler",
          "3 Handler auf Längen/Offset/Handle-Prüfung prüfen",
          "Client- vs Server-Befehle vergleichen",
        ],
      },
      fr: {
        description: "Décoder uniquement le serveur settings : lier ProcessMessage à set, set:sys et lister command ID vers handler.",
        checklist: [
          "Enregistrement par nom de service",
          "Table command ID vers handler",
          "Vérifier 3 handlers (longueur/offset/handle)",
          "Comparaison client vs serveur",
        ],
      },
      pt: {
        description: "Descodificar apenas o servidor settings: ligar ProcessMessage a set, set:sys e listar command ID para handler.",
        checklist: [
          "Registo por nome de serviço",
          "Tabela command ID para handler",
          "Verificar 3 handlers (comprimento/offset/handle)",
          "Comparação cliente vs servidor",
        ],
      },
      ja: {
        description: "settingsサーバーのみ解読：ProcessMessageをset, set:sysに結び付け、command IDからhandlerを一覧化。",
        checklist: [
          "サービス名ごとの登録",
          "command IDからhandlerの表",
          "3 handlerの長さ/offset/handle検査",
          "クライアントとサーバーの比較",
        ],
      },
    },
  },
  {
    id: "wc01-shutdown-phase",
    number: "6.0",
    icon: "certificate",
    color: "#34d399",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "WC-01 Shutdown Phase Only (Console Test)",
    output: "WC01_SHUTDOWN_PHASE.md",
    prompt: `CODEX TASK 6.0 - WC-01 SHUTDOWN PHASE ONLY (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 2.0: WC-01 probes 1-12 survived on firmware 23.6.0. The only untested moment is shutdown: what happens if the browser/applet is closed or the console sleeps while a probe page is active? Test ONLY that moment. This is the one Phase 6 task that may run on a real console, and only by the console owner, voluntarily.

Inputs (use only these)
- reports/wc01-console-probe-completion/ (Phase 5) for probe pages and prior logs.
- Your own console only. NEVER update firmware for this task. If your firmware is not 23.6.0, still report what you see and state the firmware.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. Open the probe page, note firmware and model (OLED / Mariko / Lite) and exact time.
2. Close the applet normally. Record: clean close, freeze, crash, error code (exact text/photo).
3. Repeat with sleep (power button) while the page is open, then wake.
4. Repeat with HOME button exit if different from step 2.
5. Save raw logs/photos for every step, including boring clean results. A clean result is a result.

Required output
Table: step | firmware | model | what happened | error code or NONE | evidence file name. Attach all photos/logs.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): SHUTDOWN_CLEAN, SHUTDOWN_ANOMALY, UNKNOWN
`,
    text: {
      en: {
        description: "Test only the shutdown moment of WC-01: close, sleep and HOME exit while a probe page is open. Own console, never update firmware.",
        checklist: [
          "Note firmware and model",
          "Close applet, record result",
          "Sleep and wake, record result",
          "Attach all photos/logs",
        ],
      },
      sk: {
        description: "Otestuj len moment vypnutia WC-01: zatvorenie, spánok a HOME počas probe stránky. Vlastná konzola, nikdy neaktualizuj firmware.",
        checklist: [
          "Poznač firmware a model",
          "Zatvor applet, zapíš výsledok",
          "Spánok a prebudenie, zapíš výsledok",
          "Prilož všetky fotky/logy",
        ],
      },
      es: {
        description: "Prueba solo el momento de cierre de WC-01: cerrar, dormir y HOME con la página probe abierta. Consola propia, nunca actualices firmware.",
        checklist: [
          "Anota firmware y modelo",
          "Cierra el applet, registra",
          "Duerme y despierta, registra",
          "Adjunta fotos/logs",
        ],
      },
      de: {
        description: "Nur den Shutdown-Moment von WC-01 testen: Schließen, Sleep und HOME bei offener Probe-Seite. Eigene Konsole, nie Firmware updaten.",
        checklist: [
          "Firmware und Modell notieren",
          "Applet schließen, Ergebnis notieren",
          "Sleep und Aufwachen notieren",
          "Alle Fotos/Logs anhängen",
        ],
      },
      fr: {
        description: "Tester uniquement le moment de fermeture WC-01 : fermer, veille et HOME avec la page probe ouverte. Console personnelle, ne jamais mettre à jour.",
        checklist: [
          "Noter firmware et modèle",
          "Fermer l'applet, noter",
          "Veille et réveil, noter",
          "Joindre photos/logs",
        ],
      },
      pt: {
        description: "Testar apenas o momento de fecho WC-01: fechar, dormir e HOME com a página probe aberta. Consola própria, nunca atualizar firmware.",
        checklist: [
          "Anotar firmware e modelo",
          "Fechar applet, registar",
          "Dormir e acordar, registar",
          "Anexar fotos/logs",
        ],
      },
      ja: {
        description: "WC-01の終了瞬間のみテスト：probeページ表示中の閉じる/スリープ/HOME。自分の本体のみ、firmware更新禁止。",
        checklist: [
          "firmwareとモデルを記録",
          "appletを閉じて記録",
          "スリープと復帰を記録",
          "写真/ログを全て添付",
        ],
      },
    },
  },
  {
    id: "artifact-missing-fsp-csrng",
    number: "7.0",
    icon: "i18n",
    color: "#f472b6",
    priority: "low",
    status: 'active',
    assignee: null,
    title: "Missing Artifacts Only: fsp-srv and csrng Provenance",
    output: "ARTIFACT_MISSING_FSP_CSRNG.md",
    prompt: `CODEX TASK 7.0 - MISSING ARTIFACTS FSP-SRV AND CSRNG (PHASE 6)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. Phase 5 is complete (7/7 reviewed, no jailbreak). Phase 6 tasks are deliberately smaller: one service, one question. Previous reports live in the GitHub repository KriskoAdam/project-zero-website under reports/; exact paths are given below. If a named file is missing, say so and do not guess a substitute. Do not assume earlier conclusions are correct; verify what you rely on.

Objective
Phase 5 Task 7.0 acquired 39 of 45 services for 23.6.0; fsp-srv and csrng were missing in every build checked. Answer only: where do fsp-srv and csrng live, and can their 23.6.0 binaries be obtained from the same sources as the other 39? Do not redo the whole manifest.

Inputs (use only these)
- reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md (Phase 5, Ian) - use its extraction chains and sources.
- switch.zip if you have it; list its top-level contents with sizes.

Steps (do them in order, stop and report UNKNOWN if a step cannot be done)
1. From the Phase 5 manifest, copy the extraction chain used for a similar service (one example) so your method is comparable.
2. Search the same sources for fsp-srv and csrng: exact paths checked, found or not found.
3. If found: file size, SHA-256, build/firmware evidence inside the file. If not found: state which title/partition they most likely live in, with evidence, or UNKNOWN.
4. Check the applet ACLs: do systemWeb/openWeb acquire fsp-srv and csrng? Quote the NPDM evidence from Phase 5 reports, do not re-derive all ACLs.

Required output
Table: service | searched where | found YES/NO | size | SHA-256 | firmware evidence. Plus one paragraph: what is still missing and why.

Common rules for all Phase 6 tasks
- This is ONE small task about ONE service only. Do not audit other services.
- Static analysis only. Do not run anything on a console unless this task explicitly says so. Never ask anyone to update a console.
- Address convention: state it once at the top (ELF virtual address / NRO base) and use it everywhere. Mixing address bases caused false alarms before.
- Never invent an address, command ID or handler. If you cannot find it, write UNKNOWN and say exactly what you checked.
- Evidence for every claim: address + instruction or bytes. A table without evidence is not accepted.
- Upload ALL files your AI generated (report, scripts, tables, logs), not only the main report, using the Upload report button on this task.
- End with one verdict line exactly as specified, plus a 5-sentence simple summary a non-expert can understand.

Verdict (pick exactly one): ACQUIRED_BOTH, ACQUIRED_ONE, STILL_MISSING, UNKNOWN
`,
    text: {
      en: {
        description: "Find only the two missing 23.6.0 services, fsp-srv and csrng, using the same sources as Phase 5. Do not redo the whole manifest.",
        checklist: [
          "Copy one Phase 5 extraction chain",
          "Search same sources for both",
          "Size and SHA-256 if found",
          "ACL check from Phase 5 evidence",
        ],
      },
      sk: {
        description: "Nájdi len dve chýbajúce služby 23.6.0, fsp-srv a csrng, z rovnakých zdrojov ako Phase 5. Nerob celý manifest znova.",
        checklist: [
          "Skopíruj jeden extraction chain z Phase 5",
          "Prehľadaj rovnaké zdroje pre obe",
          "Veľkosť a SHA-256 ak nájdeš",
          "ACL kontrola z Phase 5 dôkazov",
        ],
      },
      es: {
        description: "Busca solo los dos servicios 23.6.0 que faltan, fsp-srv y csrng, en las mismas fuentes de Phase 5.",
        checklist: [
          "Copia una cadena de extracción Phase 5",
          "Busca ambas en las mismas fuentes",
          "Tamaño y SHA-256 si aparecen",
          "ACL desde evidencia Phase 5",
        ],
      },
      de: {
        description: "Nur die zwei fehlenden 23.6.0-Dienste fsp-srv und csrng in denselben Quellen wie Phase 5 suchen.",
        checklist: [
          "Eine Phase-5-Extraktionskette kopieren",
          "Beide in denselben Quellen suchen",
          "Größe und SHA-256 falls gefunden",
          "ACL aus Phase-5-Belegen",
        ],
      },
      fr: {
        description: "Chercher uniquement les deux services 23.6.0 manquants, fsp-srv et csrng, dans les mêmes sources que Phase 5.",
        checklist: [
          "Copier une chaîne d'extraction Phase 5",
          "Chercher les deux mêmes sources",
          "Taille et SHA-256 si trouvés",
          "ACL depuis preuves Phase 5",
        ],
      },
      pt: {
        description: "Procurar apenas os dois serviços 23.6.0 em falta, fsp-srv e csrng, nas mesmas fontes da Phase 5.",
        checklist: [
          "Copiar uma cadeia de extração Phase 5",
          "Procurar ambos nas mesmas fontes",
          "Tamanho e SHA-256 se encontrados",
          "ACL a partir de evidência Phase 5",
        ],
      },
      ja: {
        description: "不足している23.6.0サービス fsp-srv と csrng のみ、Phase 5と同じソースで探す。",
        checklist: [
          "Phase 5の抽出チェーンを1つコピー",
          "同じソースで両方検索",
          "見つかればサイズとSHA-256",
          "Phase 5証拠でACL確認",
        ],
      },
    },
  },
];

export const commonRequirementsEn = [
  "Document confirmed observations (facts only)",
  "Provide evidence (addresses, offsets, instructions, references, hashes)",
  "Include a call graph (relevant functions and relationships)",
  "List unresolved questions",
  "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"
];

export const noteEn = "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.";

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
    copyPrompt: "Copy Codex prompt",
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
    note: "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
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
    copyPrompt: "Kopírovať Codex prompt",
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
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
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
    copyPrompt: "Copiar prompt de Codex",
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
    note: "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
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
    copyPrompt: "Codex-Prompt kopieren",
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
    note: "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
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
    copyPrompt: "Copier le prompt Codex",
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
    note: "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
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
    note: "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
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
    note: "Phase 6 tasks are smaller: one service per task. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 6: NFC debug reachability, one-service IPC dispatch (bsdsocket, nifm, ldn, settings), WC-01 shutdown, missing artifacts.",
  },
};
