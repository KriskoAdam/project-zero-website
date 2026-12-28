import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (seed data)
 *  Day-to-day editing happens in the /admin panel (password in
 *  the ADMIN_PASSWORD env var in Vercel); edits are stored in KV
 *  and apply immediately. This file is the seed / fallback and
 *  the reset target in the admin panel.
 * ============================================================
 *  Phase 5 tasks 1.0-7.0, replacing the completed Phase 4 set.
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
  /** ⭐ shown only after Muse/Adam reviewed and accepted the report. */
  reviewed?: boolean;
  assignee: string | null;
  title: string;
  output: string;
  prompt: string;
  text: Record<Locale, TaskText>;
}

export const researchTasks: ResearchTask[] = [
  {
    id: "cert-callback-mode-sweep",
    number: "1.0",
    icon: "certificate",
    color: "#34d399",
    priority: "high",
    status: 'active',
    reviewed: true,
    assignee: null,
    title: "Certificate Callback Mode and Registration Enumeration",
    output: "CERT_CALLBACK_MODE_SWEEP.md",
    prompt: `CODEX TASK 1.0 - CERTIFICATE CALLBACK MODE AND REGISTRATION ENUMERATION (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 4 left the certificate blocklist callback as the only genuinely open security-relevant line: it is registered +0x80 inside the matcher function in both 23.0.0 and 23.5.0, but the Phase 4 sweep was a synthesis of prior reports, not a direct binary enumeration. Settle it directly in the binary: (a) read the SSL_CTX_set_verify mode argument (w1) at both call sites - if it is SSL_VERIFY_NONE the callback is never invoked and the defect is inert; (b) enumerate every NRO-internal callback registration in webkit_wkc (OpenSSL and curl callback setters, every ADRP+ADD address computation passed as a function pointer) and check each for a +0x80 interior entry; (c) re-derive the cert callback addresses under one explicit NRO-VA convention, because Phase 4 found prior reports using a -0x80 ELF/NRO convention - exclude a convention artifact before claiming the mismatch.

Prior reports to read first

* reports/browserdll-callback-sweep/BROWSERDLL_CALLBACK_SWEEP.md (Phase 4, verdict UNKNOWN)
* reports/cert-callback-invocation/CERT_CALLBACK_INVOCATION_EFFECT.md (Phase 3, verdict CALLBACK_EFFECT_CONFIRMED)
* reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Phase 2, verdict CALLBACK_MISMATCH)
* reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md (Phase 1)
* reports/proxy-preference-caller-hunt/PROXY_PREFERENCE_CALLER_HUNT.md (Phase 4, -0x80 address convention finding)

Phase 1 - Address convention re-derivation

1. State the NRO header size and the exact relation between NRO file offset, ELF VMA and runtime VA for the analyzed webkit_wkc.nro builds (23.0.0 and 23.5.0).
2. Re-derive the matcher function start and the registered callback address from the artifact bytes under that convention; confirm or refute the +0x80 interior entry with instruction evidence.

Phase 2 - Mode argument

1. Disassemble the SSL_CTX_set_verify call sites (Phase 4 cites VA 0x193c0b4 in 23.0.0 and 0x193d044 in 23.5.0 - verify, do not trust) and trace the w1 mode value back to its definition, including any conditional or caller-supplied value.
2. Determine which TLS consumers share this SSL_CTX and whether the callback can be invoked on any retail path.

Phase 3 - Registration enumeration

1. List the complete webkit_wkc import table entries for OpenSSL/curl callback setters (SSL_CTX_set_cert_verify_cb, CRL callbacks, CURLOPT_SSL_CTX_FUNCTION, WRITE/READ/PROGRESSFUNCTION and similar).
2. For every registration site found, record the registered address, the true function start, and the offset between them; classify each as correct or interior-entry.
3. Also sweep ADRP+ADD computations whose result is passed as a function pointer anywhere in the NRO, not only to known setters.

Phase 4 - Consequence and scope

1. If the mode enables verification, reassess crash vs blocklist-skip with the exact register/stack state at the interior entry.
2. State whether the same registration exists in systemWeb and openWeb paths, and what artifact would settle 23.6.0 presence.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

CERT_CALLBACK_MODE_SWEEP.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* SYSTEMATIC_MISMATCH
* ISOLATED_MISMATCH
* CALLBACK_NEVER_INVOKED
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Read the SSL_CTX_set_verify mode argument and enumerate every BrowserDll callback registration directly in the binary.",
        checklist: [
          "Re-derive callback addresses under explicit NRO-VA convention",
          "Trace the w1 mode value at both call sites",
          "Enumerate all OpenSSL/curl callback registrations",
          "Classify systematic vs isolated mismatch",
        ],
      },
      sk: {
        description: "Prečítať mode argument SSL_CTX_set_verify a enumerovať všetky callback registrácie v BrowserDll priamo v binárke.",
        checklist: [
          "Prederivovať adresy callbacku pod explicitnou NRO-VA konvenciou",
          "Zmapovať hodnotu w1 mode na oboch callsites",
          "Enumerovať všetky OpenSSL/curl callback registrácie",
          "Klasifikovať systematický vs izolovaný mismatch",
        ],
      },
      es: {
        description: "Leer el argumento mode de SSL_CTX_set_verify y enumerar todos los registros de callbacks de BrowserDll directamente en el binario.",
        checklist: [
          "Rederivar las direcciones del callback con convención NRO-VA explícita",
          "Seguir el valor mode en w1 en ambos callsites",
          "Enumerar todos los registros de callbacks OpenSSL/curl",
          "Clasificar mismatch sistemático o aislado",
        ],
      },
      de: {
        description: "Das Mode-Argument von SSL_CTX_set_verify lesen und alle BrowserDll-Callback-Registrierungen direkt im Binary enumerieren.",
        checklist: [
          "Callback-Adressen unter expliziter NRO-VA-Konvention neu ableiten",
          "W1-Mode-Wert an beiden Callsites verfolgen",
          "Alle OpenSSL/curl-Callback-Registrierungen enumerieren",
          "Systematischen vs. isolierten Mismatch klassifizieren",
        ],
      },
      fr: {
        description: "Lire l'argument mode de SSL_CTX_set_verify et énumérer tous les enregistrements de callbacks BrowserDll directement dans le binaire.",
        checklist: [
          "Redériver les adresses du callback sous convention NRO-VA explicite",
          "Suivre la valeur mode dans w1 aux deux callsites",
          "Énumérer tous les enregistrements de callbacks OpenSSL/curl",
          "Classer mismatch systématique ou isolé",
        ],
      },
      pt: {
        description: "Ler o argumento mode de SSL_CTX_set_verify e enumerar todos os registos de callbacks do BrowserDll diretamente no binário.",
        checklist: [
          "Rederivar os endereços do callback sob convenção NRO-VA explícita",
          "Seguir o valor mode em w1 nos dois callsites",
          "Enumerar todos os registos de callbacks OpenSSL/curl",
          "Classificar mismatch sistemático ou isolado",
        ],
      },
      ja: {
        description: "SSL_CTX_set_verifyのmode引数を読み、BrowserDllの全コールバック登録をバイナリから直接列挙する。",
        checklist: [
          "明示的なNRO-VA規約でコールバックアドレスを再導出",
          "両callsiteでw1のmode値を追跡",
          "OpenSSL/curlの全コールバック登録を列挙",
          "体系的か孤立したmismatchか分類",
        ],
      },
    },
  },
  {
    id: "wc01-console-probe-completion",
    number: "2.0",
    icon: "network",
    color: "#fb7185",
    priority: "high",
    status: 'active',
    reviewed: true,
    assignee: null,
    title: "WC-01 Console Probe Completion",
    output: "WC01_CONSOLE_PROBE_COMPLETION.md",
    prompt: `CODEX TASK 2.0 - WC-01 CONSOLE PROBE COMPLETION (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Complete the unfinished WC-01 DNS lab console probe coverage under the established lab rules (baseline first, one probe at a time in order, stop on crash/freeze, report photo + raw log + console model + firmware). Open items from the consolidated record: probe 12 detach-churn has never run anywhere; probes 11/12 have no result on 23.6.0; no probe result exists on 23.0.1 (the 2026-12-24 attempt looped on ctest and hit an update prompt); localStorage persistence across applet close/reboot is untested; and the raw log files from December are missing from the project archive. This is a runtime test task, not static analysis: every result must come from an actual console run with the raw wc01_lab.log attached, and a probe that was not run must be reported as not run.

Prior reports to read first

* KriskoAdam/project-zero-switch-mariko repository, reports/2026-12-25-phase-consolidation/CONSOLE_TESTS.md (consolidated probe record, lab rules, missing items)
* KriskoAdam/project-zero-switch-mariko repository, reports/wc01-console-tests-2026-12-11/ (earlier lab evidence)

Phase 1 - Lab and tester matrix

1. Confirm the lab build (v2.8 or newer) by SHA-256 and list which tester consoles/firmwares will run which probes before starting.
2. Record console model and firmware from the console itself for every run; do not rely on inventory memory.

Phase 2 - Missing probe coverage

1. Run probe 12 detach-churn to completion (2000 iterations) on at least one console, and probes 11 and 12 on a 23.6.0 console.
2. On 23.0.1, first diagnose the ctest loop / update prompt from the 2026-12-24 attempt; only run probes if the test page actually opens, and never accept a console update to make it open.

Phase 3 - Persistence checks

1. Test localStorage checkpoint persistence across applet close and across console reboot, reporting the exact sequence used.

Phase 4 - Evidence packaging

1. Attach the raw wc01_lab.log for every session (not a summary), plus photos of any crash/freeze with the last visible checkpoint.
2. State per probe and firmware: survived / crashed / froze / not run, with the last checkpoint reached.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

WC01_CONSOLE_PROBE_COMPLETION.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* COVERAGE_COMPLETE_NO_CRASH
* CRASH_OR_FREEZE_OBSERVED
* COVERAGE_INCOMPLETE
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Complete the missing WC-01 console probe coverage: probe 12, probes 11/12 on 23.6.0, 23.0.1 ctest loop, raw logs.",
        checklist: [
          "Confirm lab build hash and tester matrix",
          "Run probe 12 and probes 11/12 on 23.6.0",
          "Diagnose the 23.0.1 ctest loop without updating",
          "Attach raw logs for every session",
        ],
      },
      sk: {
        description: "Dokončiť chýbajúce pokrytie WC-01 konzolových sond: sonda 12, sondy 11/12 na 23.6.0, ctest loop na 23.0.1, surové logy.",
        checklist: [
          "Potvrdiť hash lab buildu a maticu testerov",
          "Spustiť sondu 12 a sondy 11/12 na 23.6.0",
          "Diagnostikovať ctest loop na 23.0.1 bez updatu",
          "Priložiť surové logy z každého sedenia",
        ],
      },
      es: {
        description: "Completar la cobertura faltante de sondas WC-01: sonda 12, sondas 11/12 en 23.6.0, bucle ctest en 23.0.1, logs crudos.",
        checklist: [
          "Confirmar hash del lab y matriz de testers",
          "Ejecutar sonda 12 y sondas 11/12 en 23.6.0",
          "Diagnosticar el bucle ctest en 23.0.1 sin actualizar",
          "Adjuntar logs crudos de cada sesión",
        ],
      },
      de: {
        description: "Fehlende WC-01-Konsolenproben-Abdeckung abschließen: Probe 12, Proben 11/12 auf 23.6.0, ctest-Schleife auf 23.0.1, Rohlogs.",
        checklist: [
          "Lab-Build-Hash und Tester-Matrix bestätigen",
          "Probe 12 und Proben 11/12 auf 23.6.0 ausführen",
          "ctest-Schleife auf 23.0.1 ohne Update diagnostizieren",
          "Rohlogs jeder Sitzung anhängen",
        ],
      },
      fr: {
        description: "Compléter la couverture manquante des sondes WC-01 : sonde 12, sondes 11/12 sur 23.6.0, boucle ctest sur 23.0.1, logs bruts.",
        checklist: [
          "Confirmer le hash du lab et la matrice de testeurs",
          "Exécuter la sonde 12 et les sondes 11/12 sur 23.6.0",
          "Diagnostiquer la boucle ctest sur 23.0.1 sans mise à jour",
          "Joindre les logs bruts de chaque session",
        ],
      },
      pt: {
        description: "Completar a cobertura em falta das sondas WC-01: sonda 12, sondas 11/12 em 23.6.0, loop ctest em 23.0.1, logs brutos.",
        checklist: [
          "Confirmar hash do lab e matriz de testadores",
          "Executar sonda 12 e sondas 11/12 em 23.6.0",
          "Diagnosticar o loop ctest em 23.0.1 sem atualizar",
          "Anexar logs brutos de cada sessão",
        ],
      },
      ja: {
        description: "不足しているWC-01コンソールプローブ範囲を完了する：プローブ12、23.6.0での11/12、23.0.1のctestループ、生ログ。",
        checklist: [
          "ラボビルドのハッシュとテスター表を確認",
          "プローブ12と23.6.0で11/12を実行",
          "更新せずに23.0.1のctestループを診断",
          "全セッションの生ログを添付",
        ],
      },
    },
  },
  {
    id: "ipc-server-dispatch-decode",
    number: "3.0",
    icon: "ipc",
    color: "#60a5fa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC Server Dispatch and Authorization Decode",
    output: "IPC_SERVER_DISPATCH_DECODE.md",
    prompt: `CODEX TASK 3.0 - IPC SERVER DISPATCH AND AUTHORIZATION DECODE (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 4 completed the client acquisition map for all 81 ACL entries and showed 39 of 45 services have a build-matched 23.6.0 server, but the per-command server-side dispatch and authorization checks were never decoded. Decode them for the services the browser applets actually acquire, prioritizing services reachable with page-influenced data. For each service: the command dispatch table, command IDs, handler addresses, and exactly which authorization, range, handle and output-length checks the handler performs before acting. The fsp-srv and csrng servers are absent at every build - state that as a hard blocker, do not speculate about their handlers.

Prior reports to read first

* reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md (Phase 4, verdict PARTIAL_MAP)
* reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md (Phase 3)
* reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md (Phase 2)
* reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md (Phase 1)

Phase 1 - Scope from the client map

1. From the Phase 4 acquisition map, list the acquired services per applet and rank them by page-data influence; state the decode order and why.
2. Build the exhaustive client command-ID inventory per acquired service from the inline SFCI builders (constant w3), as shaped in Phase 4.

Phase 2 - Server dispatch decode

1. For each in-scope 23.6.0 server, locate the CMIF dispatch table and map command ID to handler address with instruction evidence.
2. Confirm 23.5.0 to 23.6.0 command stability against the build-matched 23.6.0 applet where the artifacts allow it.

Phase 3 - Authorization checks

1. For every handler reachable from the applets, record caller/authorization checks, input range validation, handle ownership checks and output length handling, or their verified absence.
2. Flag any handler that trusts a client-supplied length, offset, handle or flag without a dominating check, with the exact instruction sequence.

Phase 4 - Join and verdict

1. Join client command IDs to server handlers in one table per service; mark every join VERIFIED, INFERRED or UNKNOWN.
2. State which services remain undecoded and what artifact or time would finish them.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

IPC_SERVER_DISPATCH_DECODE.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* AUTHORIZATION_VERIFIED
* AUTHORIZATION_DEFECT
* PARTIAL_MAP
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Decode per-command dispatch and authorization checks of the 23.6.0 IPC servers the browser applets actually acquire.",
        checklist: [
          "Rank acquired services by page-data influence",
          "Map command IDs to server handlers",
          "Record authorization and range checks per handler",
          "Join client and server maps with evidence labels",
        ],
      },
      sk: {
        description: "Dekódovať per-command dispatch a authorization kontroly 23.6.0 IPC serverov, ktoré browser applety skutočne získavajú.",
        checklist: [
          "Zoradiť získavané služby podľa vplyvu dát stránky",
          "Namapovať command IDs na server handlery",
          "Zaznamenať authorization a range kontroly handlerov",
          "Spojiť klientsku a serverovú mapu s labelmi dôkazov",
        ],
      },
      es: {
        description: "Decodificar el dispatch por comando y las comprobaciones de autorización de los servidores IPC 23.6.0 que los applets realmente adquieren.",
        checklist: [
          "Ordenar servicios por influencia de datos de página",
          "Mapear command IDs a handlers del servidor",
          "Registrar comprobaciones de autorización y rango",
          "Unir mapas de cliente y servidor con etiquetas",
        ],
      },
      de: {
        description: "Per-Command-Dispatch und Autorisierungsprüfungen der 23.6.0-IPC-Server dekodieren, die die Browser-Applets tatsächlich erwerben.",
        checklist: [
          "Erworbene Dienste nach Seitendaten-Einfluss ordnen",
          "Command-IDs auf Server-Handler abbilden",
          "Autorisierungs- und Bereichsprüfungen je Handler erfassen",
          "Client- und Server-Karten mit Evidenzlabels verbinden",
        ],
      },
      fr: {
        description: "Décoder le dispatch par commande et les contrôles d'autorisation des serveurs IPC 23.6.0 réellement acquis par les applets.",
        checklist: [
          "Classer les services par influence des données de page",
          "Mapper les command IDs aux handlers serveur",
          "Enregistrer contrôles d'autorisation et de bornes",
          "Joindre les cartes client et serveur avec labels",
        ],
      },
      pt: {
        description: "Descodificar o dispatch por comando e as verificações de autorização dos servidores IPC 23.6.0 que os applets realmente adquirem.",
        checklist: [
          "Ordenar serviços por influência dos dados da página",
          "Mapear command IDs para handlers do servidor",
          "Registar verificações de autorização e limites",
          "Juntar mapas de cliente e servidor com etiquetas",
        ],
      },
      ja: {
        description: "ブラウザアプレットが実際に取得する23.6.0 IPCサーバーのコマンド別dispatchと認可チェックを解読する。",
        checklist: [
          "ページデータの影響順にサービスを順位付け",
          "コマンドIDをサーバーハンドラに対応付け",
          "ハンドラごとの認可・範囲チェックを記録",
          "クライアントとサーバーのマップを証拠ラベル付きで結合",
        ],
      },
    },
  },
  {
    id: "peer-wkc-pasteboard-null-dispatch",
    number: "4.0",
    icon: "layers",
    color: "#2dd4bf",
    priority: "medium",
    status: 'active',
    reviewed: true,
    assignee: null,
    title: "Peer_WKC Pasteboard Null-Dispatch and Callback Semantics",
    output: "PEER_WKC_PASTEBOARD_NULL_DISPATCH.md",
    prompt: `CODEX TASK 4.0 - PEER_WKC PASTEBOARD NULL-DISPATCH AND CALLBACK SEMANTICS (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 4 recovered the Peer_WKC table literals: systemWeb and openWeb construct File, MediaPlayer, Audio and Thread tables, but neither applet registers Pasteboard, leaving its global table NULL. Determine (a) whether any other host applet variant registers Pasteboard, (b) whether web content can reach a Pasteboard dispatch through the NULL table and whether that dispatch is null-checked, and (c) the semantic field-to-operation mapping of the recovered tables, which Phase 4 inferred from ordering only. The same latent shape exists for the disabled-audio all-zero table - check its dispatch guard too.

Prior reports to read first

* reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md (Phase 4, verdict TABLE_LITERAL_RECOVERED)
* reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md (Phase 3)
* reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md (Phase 2)

Phase 1 - Other hosts

1. Enumerate every web applet variant in the artifact set (offline, captive-portal, share, login and similar) and check each for Pasteboard setter imports or Pasteboard/Clipboard strings.
2. State exactly which variants were available and which are missing artifacts.

Phase 2 - Null-dispatch reachability

1. Trace every webkit_wkc call site that dispatches through the Pasteboard table; record whether a null check dominates the indirect call.
2. Trace the web-content path (DOM clipboard APIs or similar) to those call sites, or prove the path absent in the analyzed builds.
3. Repeat the guard check for the disabled-audio all-zero table.

Phase 3 - Callback semantics

1. Map table fields to operations using string references, argument shapes and call-site context in the host applets; label each mapping VERIFIED or INFERRED.
2. Check the web-audio flag at applet offset 0x438 and the exactly-once registration question left open in Phase 4.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

PEER_WKC_PASTEBOARD_NULL_DISPATCH.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* NULL_DISPATCH_REACHABLE
* NULL_DISPATCH_GUARDED
* PASTEBOARD_REGISTERED_ELSEWHERE
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Check whether the unregistered Pasteboard table can be dispatched through NULL, and map Peer_WKC callback semantics.",
        checklist: [
          "Search other applet variants for Pasteboard registration",
          "Trace Pasteboard dispatch sites and null checks",
          "Check the disabled-audio table guard",
          "Map table fields to operations",
        ],
      },
      sk: {
        description: "Overiť, či neregistrovaná Pasteboard tabuľka môže byť dispatchovaná cez NULL, a namapovať sémantiku Peer_WKC callbackov.",
        checklist: [
          "Hľadať Pasteboard registráciu v iných variantoch appletov",
          "Zmapovať Pasteboard dispatch miesta a null kontroly",
          "Overiť guard vypnutej audio tabuľky",
          "Namapovať polia tabuliek na operácie",
        ],
      },
      es: {
        description: "Comprobar si la tabla Pasteboard no registrada puede despacharse a través de NULL y mapear la semántica de callbacks Peer_WKC.",
        checklist: [
          "Buscar registro Pasteboard en otros applets",
          "Seguir sitios de dispatch Pasteboard y null checks",
          "Comprobar la guarda de la tabla de audio desactivado",
          "Mapear campos de tabla a operaciones",
        ],
      },
      de: {
        description: "Prüfen, ob die unregistrierte Pasteboard-Tabelle über NULL dispatcht werden kann, und Peer_WKC-Callback-Semantik abbilden.",
        checklist: [
          "Andere Applet-Varianten auf Pasteboard-Registrierung prüfen",
          "Pasteboard-Dispatch-Stellen und Null-Checks verfolgen",
          "Guard der deaktivierten Audio-Tabelle prüfen",
          "Tabellenfelder auf Operationen abbilden",
        ],
      },
      fr: {
        description: "Vérifier si la table Pasteboard non enregistrée peut être dispatchée via NULL et mapper la sémantique des callbacks Peer_WKC.",
        checklist: [
          "Chercher l'enregistrement Pasteboard dans d'autres applets",
          "Suivre les sites de dispatch Pasteboard et null checks",
          "Vérifier la garde de la table audio désactivée",
          "Mapper les champs de table aux opérations",
        ],
      },
      pt: {
        description: "Verificar se a tabela Pasteboard não registada pode ser despachada através de NULL e mapear a semântica dos callbacks Peer_WKC.",
        checklist: [
          "Procurar registo Pasteboard noutros applets",
          "Seguir sites de dispatch Pasteboard e null checks",
          "Verificar a guarda da tabela de áudio desativado",
          "Mapear campos da tabela para operações",
        ],
      },
      ja: {
        description: "未登録のPasteboardテーブルがNULL経由でdispatchされ得るか確認し、Peer_WKCコールバックの意味を対応付ける。",
        checklist: [
          "他のアプレット variant でPasteboard登録を検索",
          "Pasteboard dispatch箇所とnullチェックを追跡",
          "無効化オーディオテーブルのガードを確認",
          "テーブルフィールドを操作に対応付け",
        ],
      },
    },
  },
  {
    id: "nfc-debug-dispatch-audit",
    number: "5.0",
    icon: "nfc",
    color: "#a78bfa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "NFC Debug Dispatch and Command ID Audit",
    output: "NFC_DEBUG_DISPATCH_AUDIT.md",
    prompt: `CODEX TASK 5.0 - NFC DEBUG DISPATCH AND COMMAND ID AUDIT (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 4 showed every NFC application-area consumer is bounded on the nfp:user path, but the nfp:dbg and nfp:sys dispatch trees were not individually mapped, numeric command IDs per handler are unknown, and commands beyond dispatch idx 14-28 were sampled rather than exhaustively traced. Close those residuals: map the dbg/sys dispatch trees handler by handler, resolve numeric CMIF command IDs, check whether the access-ID gate and mounted/mount-type gates hold on every service variant, and trace the remaining commands for any tag-controlled length, offset or pointer use.

Prior reports to read first

* reports/nfc-application-area-consumers/NFC_APPLICATION_AREA_CONSUMERS.md (Phase 4, verdict BOUNDED_CONSUMERS)
* reports/nfc-cmif-command-binding/NFC_CMIF_COMMAND_BINDING.md (Phase 3, verdict EXTERNAL_INPUT_CONFIRMED)
* reports/nfc-nfp-input-reachability/NFC_NFP_INPUT_REACHABILITY.md (Phase 2)
* reports/nfc-nfp-parser-provenance/NFC_NFP_INPUT_PROVENANCE.md (Phase 1)

Phase 1 - Dispatch trees per service

1. Enumerate the dispatch tables for nfp:user, nfp:sys and nfp:dbg in the 23.6.0 NFC sysmodule and diff them handler by handler.
2. Resolve the numeric CMIF command ID for every handler, or state exactly which metadata is missing.

Phase 2 - Gate audit

1. For every handler forwarding tag data, verify the mounted flag, mount-type bit and access-ID gate, with instruction evidence per handler.
2. Specifically test whether any dbg/sys handler bypasses the access-ID match that gates application-area read/write on the user path.

Phase 3 - Remaining commands

1. Exhaustively trace commands beyond idx 14-28 for tag-controlled length, count, offset or pointer use in copies and indexing.
2. Record the parent context object extent and lifetime evidence, or mark it UNKNOWN with the missing artifact named.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

NFC_DEBUG_DISPATCH_AUDIT.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* BOUNDED_ALL_SERVICES
* GATE_BYPASS_FOUND
* UNBOUNDED_CONSUMER_FOUND
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Map the nfp:dbg and nfp:sys dispatch trees, resolve numeric command IDs and audit every gate and remaining command.",
        checklist: [
          "Diff dispatch trees per NFC service",
          "Resolve numeric CMIF command IDs",
          "Audit mounted and access-ID gates per handler",
          "Trace commands beyond idx 14-28 exhaustively",
        ],
      },
      sk: {
        description: "Namapovať dispatch stromy nfp:dbg a nfp:sys, vyriešiť numerické command IDs a auditovať všetky brány a zvyšné príkazy.",
        checklist: [
          "Porovnať dispatch stromy podľa NFC služby",
          "Vyriešiť numerické CMIF command IDs",
          "Auditovať mounted a access-ID brány handlerov",
          "Exhaustívne zmapovať príkazy za idx 14-28",
        ],
      },
      es: {
        description: "Mapear los árboles de dispatch nfp:dbg y nfp:sys, resolver command IDs numéricos y auditar puertas y comandos restantes.",
        checklist: [
          "Comparar árboles de dispatch por servicio NFC",
          "Resolver command IDs CMIF numéricos",
          "Auditar puertas mounted y access-ID por handler",
          "Seguir exhaustivamente comandos tras idx 14-28",
        ],
      },
      de: {
        description: "Dispatch-Bäume von nfp:dbg und nfp:sys abbilden, numerische Command-IDs auflösen und alle Gates und Restbefehle auditieren.",
        checklist: [
          "Dispatch-Bäume je NFC-Dienst vergleichen",
          "Numerische CMIF-Command-IDs auflösen",
          "Mounted- und Access-ID-Gates je Handler auditieren",
          "Befehle jenseits idx 14-28 erschöpfend verfolgen",
        ],
      },
      fr: {
        description: "Mapper les arbres de dispatch nfp:dbg et nfp:sys, résoudre les command IDs numériques et auditer portes et commandes restantes.",
        checklist: [
          "Comparer les arbres de dispatch par service NFC",
          "Résoudre les command IDs CMIF numériques",
          "Auditer les portes mounted et access-ID par handler",
          "Suivre exhaustivement les commandes après idx 14-28",
        ],
      },
      pt: {
        description: "Mapear as árvores de dispatch nfp:dbg e nfp:sys, resolver command IDs numéricos e auditar portas e comandos restantes.",
        checklist: [
          "Comparar árvores de dispatch por serviço NFC",
          "Resolver command IDs CMIF numéricos",
          "Auditar portas mounted e access-ID por handler",
          "Seguir exaustivamente comandos após idx 14-28",
        ],
      },
      ja: {
        description: "nfp:dbgとnfp:sysのdispatchツリーを対応付け、数値コマンドIDを解決し、全ゲートと残りコマンドを監査する。",
        checklist: [
          "NFCサービスごとにdispatchツリーを比較",
          "数値CMIFコマンドIDを解決",
          "ハンドラごとにmountedとaccess-IDゲートを監査",
          "idx 14-28以降のコマンドを網羅的に追跡",
        ],
      },
    },
  },
  {
    id: "i18n-codec-footprint-sweep",
    number: "6.0",
    icon: "i18n",
    color: "#f472b6",
    priority: "low",
    status: 'active',
    reviewed: true,
    assignee: null,
    title: "I18N Codec State Footprint Sweep",
    output: "I18N_CODEC_FOOTPRINT_SWEEP.md",
    prompt: `CODEX TASK 6.0 - I18N CODEC STATE FOOTPRINT SWEEP (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 4 proved the ISO-2022-JP state is coherent (inline ~15 bytes, 64-byte checkpoint is a superset), but the other codec ids 0x00..0x29 were not exhaustively traced: none was proven to write above ctx+0x43 or to store a heap pointer in the state slot, and that residual is the main scoping limit of the I18N line. Sweep every codec id: for each encoder and decoder, find the maximum state offset written, whether any state field is a heap pointer, and whether save/restore memcpy bounds cover the full footprint. Also resolve the encoding-id to label table and the 0x35 (23.0.0) vs 0x21 (23.5.0) renumbering, and state what the WebKit caller sequence allows web content to select.

Prior reports to read first

* reports/i18n-stateful-codec-state/I18N_STATEFUL_CODEC_STATE.md (Phase 4, verdict STATE_COHERENT)
* reports/i18n-decode-peer-audit/I18N_DECODE_PEER_AUDIT.md (Phase 3, verdict INVARIANTS_VALIDATED)
* reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md (Phase 2)
* reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md (Phase 1)

Phase 1 - Codec inventory

1. Enumerate codec ids 0x00..0x29 in 23.0.0 and 23.5.0 peer_wkc, resolve the id-to-label table, and prove or refute the 0x35 to 0x21 renumbering.

Phase 2 - Footprint sweep

1. For every codec encoder/decoder, scan all stores through the state pointer and record the maximum offset written and any pointer-sized field stored.
2. Verify the save/restore memcpy range covers each codec footprint and that no converter writes into the checkpoint slot.

Phase 3 - Caller reachability

1. Trace the WebKit caller sequence for Begin/encode/decode/End and determine whether web content can select each stateful codec for encoding.
2. Check the size-only encode pass for state advancement side effects.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

I18N_CODEC_FOOTPRINT_SWEEP.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* ALL_CODECS_COHERENT
* STATE_DEFECT
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Sweep every I18N codec id for state footprint, heap pointers in state, and save/restore coverage.",
        checklist: [
          "Enumerate codec ids and resolve labels",
          "Measure max state offset per codec",
          "Verify save/restore memcpy coverage",
          "Trace WebKit caller selection",
        ],
      },
      sk: {
        description: "Prejsť všetky I18N codec id: footprint stavu, heap pointery v stave a pokrytie save/restore.",
        checklist: [
          "Enumerovať codec id a vyriešiť labely",
          "Zmerať max offset stavu pre každý kodek",
          "Overiť pokrytie save/restore memcpy",
          "Zmapovať výber kodeku WebKit callerom",
        ],
      },
      es: {
        description: "Revisar cada codec I18N: huella de estado, punteros heap en el estado y cobertura save/restore.",
        checklist: [
          "Enumerar codec ids y resolver etiquetas",
          "Medir offset máximo de estado por codec",
          "Verificar cobertura memcpy save/restore",
          "Seguir la selección del caller WebKit",
        ],
      },
      de: {
        description: "Jede I18N-Codec-ID auf State-Footprint, Heap-Pointer im State und Save/Restore-Abdeckung prüfen.",
        checklist: [
          "Codec-IDs enumerieren und Labels auflösen",
          "Maximalen State-Offset je Codec messen",
          "Save/Restore-Memcpy-Abdeckung verifizieren",
          "WebKit-Caller-Auswahl verfolgen",
        ],
      },
      fr: {
        description: "Passer chaque codec I18N en revue : empreinte d'état, pointeurs heap dans l'état et couverture save/restore.",
        checklist: [
          "Énumérer les codec ids et résoudre les labels",
          "Mesurer l'offset d'état maximal par codec",
          "Vérifier la couverture memcpy save/restore",
          "Suivre la sélection par le caller WebKit",
        ],
      },
      pt: {
        description: "Rever cada codec I18N: footprint de estado, ponteiros heap no estado e cobertura save/restore.",
        checklist: [
          "Enumerar codec ids e resolver etiquetas",
          "Medir offset máximo de estado por codec",
          "Verificar cobertura memcpy save/restore",
          "Seguir a seleção do caller WebKit",
        ],
      },
      ja: {
        description: "全I18NコーデックIDについて状態フットプリント、状態内のヒープポインタ、save/restore範囲を調査する。",
        checklist: [
          "コーデックIDを列挙しラベルを解決",
          "コーデックごとの最大状態オフセットを測定",
          "save/restore memcpyの範囲を検証",
          "WebKit callerの選択を追跡",
        ],
      },
    },
  },
  {
    id: "artifact-acquisition-236",
    number: "7.0",
    icon: "lock",
    color: "#fbbf24",
    priority: "medium",
    status: 'active',
    reviewed: true,
    assignee: null,
    title: "23.6.0 Artifact Acquisition and Provenance",
    output: "ARTIFACT_ACQUISITION_236.md",
    prompt: `CODEX TASK 7.0 - 23.6.0 ARTIFACT ACQUISITION AND PROVENANCE (PHASE 5)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 5 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it - do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Every Phase 4 report hit the same artifact wall: unpacked 23.6.0 BrowserDll/applets are missing (only raw .nca), the fsp-srv and csrng servers are absent at every build, and several analysts worked from local trees missing prior reports that exist in the website repository. Fix the foundation: obtain and unpack the 23.6.0 BrowserDll NRO set and web applets, locate fsp-srv/csrng server binaries at a matching build if they exist in the collection, and publish a provenance manifest (exact name, SHA-256, firmware, origin, extraction method) the whole team can verify. If the 23.6.0 webkit_wkc is obtained, run the two decisive spot checks: cert callback registration offset and proxy setter imports. Do not redistribute Nintendo binaries; document hashes and provenance only.

Prior reports to read first

* reports/browserdll-callback-sweep/BROWSERDLL_CALLBACK_SWEEP.md (Phase 4, missing 23.6.0 webkit_wkc)
* reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md (Phase 4, missing fsp-srv/csrng servers)
* reports/proxy-preference-caller-hunt/PROXY_PREFERENCE_CALLER_HUNT.md (Phase 4, 23.6.0 not analyzed)
* reports/i18n-stateful-codec-state/I18N_STATEFUL_CODEC_STATE.md (Phase 4, 23.6.0 BrowserDll absent)

Phase 1 - Inventory of what exists

1. Inventory every 23.6.0 artifact already in the team collection (raw .nca, extracted NSO/NRO, NPDM) with hashes, and list precisely what is missing per Phase 4 report.

Phase 2 - Extraction

1. Unpack the 23.6.0 BrowserDll NRO set and systemWeb/openWeb applets with a documented, reproducible method; record tool names/versions and every transformation applied.
2. Search the collection for fsp-srv (FS 0100000000000000) and csrng/spl server binaries at any build; report found or verified-absent per build.

Phase 3 - Provenance manifest

1. Produce a manifest table: artifact, SHA-256, firmware label and how it was determined, origin, extraction chain. Flag any artifact whose firmware label is asserted but not proven.

Phase 4 - Spot checks if obtained

1. In 23.6.0 webkit_wkc: check the cert blocklist callback registration offset under the explicit NRO-VA convention and whether verifyProxyCert/setProxyRootCAFile exports and applet imports exist.
2. Compare 23.6.0 peer_wkc against 23.5.0 for the I18N state layout.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking, and state the address convention for each.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

ARTIFACT_ACQUISITION_236.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Main Analysis
5. Reachability / Runtime Relevance
6. Security Impact Assessment
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* ARTIFACTS_ACQUIRED
* PARTIALLY_ACQUIRED
* ARTIFACTS_UNAVAILABLE
* UNKNOWN

Common rules for all Phase 5 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim, with the address convention stated explicitly (NRO file offset vs ELF VMA vs runtime VA).
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Obtain and unpack 23.6.0 BrowserDll/applets, hunt fsp-srv/csrng servers and publish a verifiable provenance manifest.",
        checklist: [
          "Inventory existing 23.6.0 artifacts with hashes",
          "Unpack BrowserDll and web applets reproducibly",
          "Search for fsp-srv and csrng servers",
          "Spot-check cert callback and proxy setters in 23.6.0",
        ],
      },
      sk: {
        description: "Získať a rozbaliť 23.6.0 BrowserDll/applety, nájsť fsp-srv/csrng servery a zverejniť overiteľný provenance manifest.",
        checklist: [
          "Inventarizovať existujúce 23.6.0 artefakty s hashmi",
          "Reprodukovateľne rozbaliť BrowserDll a web applety",
          "Hľadať fsp-srv a csrng servery",
          "Spot-check cert callbacku a proxy setterov v 23.6.0",
        ],
      },
      es: {
        description: "Obtener y desempaquetar BrowserDll/applets 23.6.0, buscar servidores fsp-srv/csrng y publicar un manifiesto de procedencia verificable.",
        checklist: [
          "Inventariar artefactos 23.6.0 con hashes",
          "Desempaquetar BrowserDll y applets web reproduciblemente",
          "Buscar servidores fsp-srv y csrng",
          "Comprobar cert callback y proxy setters en 23.6.0",
        ],
      },
      de: {
        description: "23.6.0 BrowserDll/Applets beschaffen und entpacken, fsp-srv/csrng-Server suchen und ein verifizierbares Herkunftsmanifest veröffentlichen.",
        checklist: [
          "Vorhandene 23.6.0-Artefakte mit Hashes inventarisieren",
          "BrowserDll und Web-Applets reproduzierbar entpacken",
          "fsp-srv- und csrng-Server suchen",
          "Cert-Callback und Proxy-Setter in 23.6.0 prüfen",
        ],
      },
      fr: {
        description: "Obtenir et dépaqueter BrowserDll/applets 23.6.0, chercher les serveurs fsp-srv/csrng et publier un manifeste de provenance vérifiable.",
        checklist: [
          "Inventorier les artefacts 23.6.0 avec hashes",
          "Dépaqueter BrowserDll et applets web de façon reproductible",
          "Chercher les serveurs fsp-srv et csrng",
          "Vérifier cert callback et proxy setters en 23.6.0",
        ],
      },
      pt: {
        description: "Obter e desempacotar BrowserDll/applets 23.6.0, procurar servidores fsp-srv/csrng e publicar um manifesto de proveniência verificável.",
        checklist: [
          "Inventariar artefactos 23.6.0 com hashes",
          "Desempacotar BrowserDll e applets web reproduzivelmente",
          "Procurar servidores fsp-srv e csrng",
          "Verificar cert callback e proxy setters em 23.6.0",
        ],
      },
      ja: {
        description: "23.6.0 BrowserDll/アプレットを取得・展開し、fsp-srv/csrngサーバーを探し、検証可能な由来マニフェストを公開する。",
        checklist: [
          "既存の23.6.0アーティファクトをハッシュ付きで棚卸し",
          "BrowserDllとWebアプレットを再現可能に展開",
          "fsp-srvとcsrngサーバーを検索",
          "23.6.0でcert callbackとproxy setterを確認",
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

export const noteEn = "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).";

export interface TasksUi {
  nav: string; heading: string; subheading: string; phase: string;
  task: string; priority: string; high: string; medium: string; low: string;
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
    note: "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 4: DHCP consequence, BrowserDll callback sweep, Peer_WKC, IPC, NFC, I18N and proxy TLS.",
  },
  sk: {
    nav: "Úlohy",
    heading: "Zadania výskumných úloh",
    subheading: "Nintendo Switch (Mariko) – bezpečnostný výskum",
    phase: "Aktívna fáza výskumu",
    task: "ÚLOHA",
    priority: "Priorita",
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
    metaDescription: "Aktuálne výskumné úlohy PROJECT ZERO, Phase 4: DHCP, BrowserDll callbacky, Peer_WKC, IPC, NFC, I18N a proxy TLS.",
  },
  es: {
    nav: "Tareas",
    heading: "Asignaciones de tareas de investigación",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Fase de investigación activa",
    task: "TAREA",
    priority: "Prioridad",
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
    note: "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 4: DHCP consequence, BrowserDll callback sweep, Peer_WKC, IPC, NFC, I18N and proxy TLS.",
  },
  de: {
    nav: "Aufgaben",
    heading: "Forschungsaufgaben",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Aktive Forschungsphase",
    task: "AUFGABE",
    priority: "Priorität",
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
    note: "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 4: DHCP consequence, BrowserDll callback sweep, Peer_WKC, IPC, NFC, I18N and proxy TLS.",
  },
  fr: {
    nav: "Tâches",
    heading: "Tâches de recherche",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Phase de recherche active",
    task: "TÂCHE",
    priority: "Priorité",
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
    note: "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 4: DHCP consequence, BrowserDll callback sweep, Peer_WKC, IPC, NFC, I18N and proxy TLS.",
  },
  pt: {
    nav: "Tarefas",
    heading: "Tarefas de investigação",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "Fase de investigação ativa",
    task: "TAREFA",
    priority: "Prioridade",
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
    note: "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 4: DHCP consequence, BrowserDll callback sweep, Peer_WKC, IPC, NFC, I18N and proxy TLS.",
  },
  ja: {
    nav: "タスク",
    heading: "研究タスク割り当て",
    subheading: "Nintendo Switch (Mariko) – Security Research",
    phase: "進行中の研究フェーズ",
    task: "タスク",
    priority: "優先度",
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
    note: "These tasks run in parallel with WC-01, which remains a separate high-priority investigation (XPath virtual dispatch).",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO research tasks for Nintendo Switch Mariko, Phase 4: DHCP consequence, BrowserDll callback sweep, Peer_WKC, IPC, NFC, I18N and proxy TLS.",
  },
};
