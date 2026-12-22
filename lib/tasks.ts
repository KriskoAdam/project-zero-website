import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (seed data)
 *  Day-to-day editing happens in the /admin panel (password in
 *  the ADMIN_PASSWORD env var in Vercel); edits are stored in KV
 *  and apply immediately. This file is the seed / fallback and
 *  the reset target in the admin panel.
 * ============================================================
 *  Phase 4 tasks 1.0-7.0, replacing the completed Phase 3 set.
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
  assignee: string | null;
  title: string;
  output: string;
  prompt: string;
  text: Record<Locale, TaskText>;
}

export const researchTasks: ResearchTask[] = [

  {
    id: "dhcp-oob-consequence",
    number: "1.0",
    icon: "network",
    color: "#fb7185",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "DHCP OOB Read Consequence and BPF Filter Conditions",
    output: "DHCP_OOB_CONSEQUENCE.md",
    prompt: `CODEX TASK 1.0 — DHCP OOB READ CONSEQUENCE AND BPF FILTER CONDITIONS (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 closed DHCP reachability: the LDN BpfManager feeds real LDN frames through a 15-instruction BPF filter to the parser, whose one-byte read past the declared packet end stays inside the 4096-byte allocation and the packet is rejected. Determine the exact consequence of that byte: what value is read in the minimal trigger case, how it influences parser state or control flow before rejection, the exact BPF filter conditions a sender frame must satisfy, and whether any adjacent LDN parser path has a similar boundary issue with a stronger effect.

Prior reports to read first

* reports/dhcp-descriptor-origin/DHCP_DESCRIPTOR_ORIGIN.md (Phase 3, verdict HANDLE_ORIGIN_RESOLVED)
* reports/dhcp-allocation-bounds/DHCP_ALLOCATION_BOUNDS.md (Phase 2, verdict WITHIN_ALLOCATION)
* reports/dhcp-vulnerability/DHCP_FINAL_STATIC_ANALYSIS.md (Phase 1)

Phase 1 — Prior evidence review

1. Record the parser address, trigger packet shape, allocation facts and the BPF filter program from the prior reports.
2. List which consequence questions remain open.

Phase 2 — BPF filter reconstruction

1. Decode all 15 BPF instructions; state exactly which frames pass (EtherType, IP protocol, ports, lengths, direction).
2. Determine whether a sender on the LDN segment can craft a passing minimal trigger frame, including checksum requirements.

Phase 3 — Byte consequence analysis

1. Trace the value read past the declared end through every use: comparison, state transition, length arithmetic, error path.
2. Determine what byte value is present there in the minimal case and whether the sender controls it via frame padding or prior buffer contents.

Phase 4 — Adjacent parser sweep

1. Check the Ethernet, IPv4 and UDP handlers on the same path for similar declared-length vs read mismatches.
2. Report each candidate with the same evidence standard; do not inflate.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

DHCP_OOB_CONSEQUENCE.md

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

* IMPACT_CONFIRMED
* NO_IMPACT
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Determine the exact consequence of the DHCP one-byte read and the BPF filter conditions a sender frame must satisfy.",
        checklist: [
          "Decode the 15-instruction BPF filter",
          "Trace the read byte through parser state",
          "Check sender control of the byte value",
          "Sweep adjacent LDN parsers",
        ],
      },
      sk: {
        description: "Zistiť presný dôsledok jednobajtového čítania v DHCP a podmienky BPF filtra pre odosielaný rámec.",
        checklist: [
          "Rozlúštiť 15-inštrukčný BPF filter",
          "Zmapovať čítaný bajt v stave parsera",
          "Overiť kontrolu odosielateľa nad hodnotou",
          "Prejsť susedné LDN parsery",
        ],
      },
      es: {
        description: "Determinar la consecuencia exacta de la lectura de un byte en DHCP y las condiciones del filtro BPF.",
        checklist: [
          "Descifrar el filtro BPF de 15 instrucciones",
          "Seguir el byte leído en el estado del parser",
          "Comprobar el control del remitente sobre el valor",
          "Revisar parsers LDN adyacentes",
        ],
      },
      de: {
        description: "Die genaue Auswirkung des Ein-Byte-Lesens in DHCP und die BPF-Filterbedingungen bestimmen.",
        checklist: [
          "15-Anweisungen-BPF-Filter entschlüsseln",
          "Gelesenes Byte im Parserzustand verfolgen",
          "Senderkontrolle über den Wert prüfen",
          "Benachbarte LDN-Parser prüfen",
        ],
      },
      fr: {
        description: "Déterminer la conséquence exacte de la lecture d'un octet DHCP et les conditions du filtre BPF.",
        checklist: [
          "Décoder le filtre BPF de 15 instructions",
          "Suivre l'octet lu dans l'état du parseur",
          "Vérifier le contrôle de l'émetteur sur la valeur",
          "Examiner les parseurs LDN adjacents",
        ],
      },
      pt: {
        description: "Determinar a consequência exata da leitura de um byte no DHCP e as condições do filtro BPF.",
        checklist: [
          "Decodificar o filtro BPF de 15 instruções",
          "Seguir o byte lido no estado do parser",
          "Verificar o controlo do remetente sobre o valor",
          "Rever parsers LDN adjacentes",
        ],
      },
      ja: {
        description: "DHCPの1バイト読み取りの正確な影響とBPFフィルター条件を特定する。",
        checklist: [
          "15命令のBPFフィルターを解読",
          "読み取ったバイトのパーサー状態を追跡",
          "送信者の値制御を確認",
          "隣接LDNパーサーを調査",
        ],
      },
    },
  },
  {
    id: "browserdll-callback-sweep",
    number: "2.0",
    icon: "certificate",
    color: "#34d399",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "BrowserDll Callback Registration Sweep",
    output: "BROWSERDLL_CALLBACK_SWEEP.md",
    prompt: `CODEX TASK 2.0 — BROWSERDLL CALLBACK REGISTRATION SWEEP (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 confirmed the certificate blocklist callback is registered +0x80 inside the matcher and cannot execute its intended logic if invoked, in both 23.0.0 and 23.5.0 — suggesting a systematic cause. Sweep every callback registration in BrowserDll (SSL verify, curl callbacks, WKC peer tables and any function-pointer registration) for the same +0x80 or other interior-entry mismatch, resolve the SSL_CTX mode value at the blocklist registration, and determine whether the mismatch is isolated or systematic.

Prior reports to read first

* reports/cert-callback-invocation/CERT_CALLBACK_INVOCATION_EFFECT.md (Phase 3, verdict CALLBACK_EFFECT_CONFIRMED)
* reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Phase 2, verdict CALLBACK_MISMATCH)
* reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md (Phase 1)

Phase 1 — Prior evidence review

1. Record the matcher entry, registered callback, offset arithmetic and coordinate conventions.
2. Note the NRO file-offset vs VA +0x80 relationship and how it could systematically shift pointers.

Phase 2 — Registration inventory

1. Enumerate every callback/function-pointer registration site in webkit_wkc, oss_wkc and peer_wkc.
2. For each, record the registered address and the true function entry it should point to.

Phase 3 — Offset verification

1. For each registration, verify entry vs registered address in one coordinate system against instruction bytes.
2. Classify each as exact entry, interior offset, thunk or unresolved.

Phase 4 — Mode and invocation

1. Resolve the SSL_CTX mode argument at the blocklist registration and whether SSL_VERIFY_PEER is set.
2. Identify which TLS consumers share the affected context.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

BROWSERDLL_CALLBACK_SWEEP.md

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
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Sweep all BrowserDll callback registrations for the same +0x80 interior-entry mismatch and resolve the SSL_CTX mode.",
        checklist: [
          "Inventory every callback registration",
          "Verify entry vs registered address",
          "Resolve SSL_CTX mode value",
          "Identify affected TLS consumers",
        ],
      },
      sk: {
        description: "Prejsť všetky callback registrácie v BrowserDll na rovnaký +0x80 posun a vyriešiť SSL_CTX mode.",
        checklist: [
          "Zoznam všetkých callback registrácií",
          "Overiť vstup vs registrovanú adresu",
          "Vyriešiť hodnotu SSL_CTX mode",
          "Identifikovať dotknutých TLS konzumentov",
        ],
      },
      es: {
        description: "Revisar todos los registros de callbacks de BrowserDll buscando el mismo desplazamiento +0x80.",
        checklist: [
          "Inventariar cada registro de callback",
          "Verificar entrada frente a dirección registrada",
          "Resolver el valor de modo SSL_CTX",
          "Identificar consumidores TLS afectados",
        ],
      },
      de: {
        description: "Alle BrowserDll-Callback-Registrierungen auf denselben +0x80-Versatz prüfen.",
        checklist: [
          "Jede Callback-Registrierung inventarisieren",
          "Einstieg vs. registrierte Adresse prüfen",
          "SSL_CTX-Moduswert klären",
          "Betroffene TLS-Konsumenten identifizieren",
        ],
      },
      fr: {
        description: "Examiner tous les enregistrements de callbacks BrowserDll pour le même décalage +0x80.",
        checklist: [
          "Inventorier chaque enregistrement",
          "Vérifier entrée contre adresse enregistrée",
          "Résoudre le mode SSL_CTX",
          "Identifier les consommateurs TLS affectés",
        ],
      },
      pt: {
        description: "Rever todos os registos de callbacks do BrowserDll para o mesmo desvio +0x80.",
        checklist: [
          "Inventariar cada registo de callback",
          "Verificar entrada vs endereço registado",
          "Resolver o modo SSL_CTX",
          "Identificar consumidores TLS afetados",
        ],
      },
      ja: {
        description: "BrowserDllの全コールバック登録で同じ+0x80ずれを調査する。",
        checklist: [
          "全コールバック登録を列挙",
          "入口と登録アドレスを検証",
          "SSL_CTXモード値を特定",
          "影響するTLS利用者を特定",
        ],
      },
    },
  },
  {
    id: "peer-wkc-table-construction",
    number: "3.0",
    icon: "layers",
    color: "#2dd4bf",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "Peer_WKC Table Construction Recovery",
    output: "PEER_WKC_TABLE_CONSTRUCTION.md",
    prompt: `CODEX TASK 3.0 — PEER_WKC TABLE CONSTRUCTION RECOVERY (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 identified webkit_wkc as provider of four Peer_WKC tables but the constructing function is reached only through CFI veneers and indirect dispatch, so table contents, context pointers and ownership remain unknown, and wkcAudioCallbackSetPeer has no BrowserDll importer. Recover the table construction site and literal contents by tracing veneer pointer storage, relocations and indirect call targets, explain the audio asymmetry, and identify the host process if artifacts allow.

Prior reports to read first

* reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md (Phase 3, verdict UNKNOWN)
* reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md (Phase 2)
* reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md (Phase 1)

Phase 1 — Prior evidence review

1. Record setter veneer addresses, table sizes and which facts are verified vs unknown.
2. Do not reopen the refuted asynchronous race without new evidence.

Phase 2 — Veneer tracing

1. Follow each veneer pointer from data/relocation storage to its indirect callers.
2. Reconstruct the dispatch structure that invokes the setters.

Phase 3 — Table literal recovery

1. Locate the table literals or construction code; recover callback and context pointer fields.
2. Map each field to a function or object and its lifetime.

Phase 4 — Audio and host

1. Determine why wkcAudioCallbackSetPeer has no importer: host applet, dead path or other mechanism.
2. Identify the retail host process/title from any available artifact, or state exactly what is missing.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

PEER_WKC_TABLE_CONSTRUCTION.md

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

* TABLE_LITERAL_RECOVERED
* PARTIAL_RECOVERY
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Recover the Peer_WKC table construction site and contents through CFI veneer tracing, and explain the audio asymmetry.",
        checklist: [
          "Trace veneer pointers to callers",
          "Recover table literals and context fields",
          "Explain audio setter asymmetry",
          "Identify host process if possible",
        ],
      },
      sk: {
        description: "Obnoviť miesto konštrukcie Peer_WKC tabuliek a ich obsah cez CFI veneery a vysvetliť audio asymetriu.",
        checklist: [
          "Zmapovať veneer pointery k volajúcim",
          "Obnoviť literály tabuliek a context polia",
          "Vysvetliť audio asymetriu",
          "Identifikovať host proces, ak sa dá",
        ],
      },
      es: {
        description: "Recuperar el sitio de construcción de tablas Peer_WKC y su contenido mediante veneers CFI.",
        checklist: [
          "Seguir punteros veneer hasta llamantes",
          "Recuperar literales y campos de contexto",
          "Explicar la asimetría de audio",
          "Identificar el proceso anfitrión si es posible",
        ],
      },
      de: {
        description: "Peer_WKC-Tabellenkonstruktion und Inhalte über CFI-Veneers wiederherstellen.",
        checklist: [
          "Veneer-Zeiger zu Aufrufern verfolgen",
          "Tabellenliterale und Kontextfelder gewinnen",
          "Audio-Asymmetrie erklären",
          "Host-Prozess identifizieren, falls möglich",
        ],
      },
      fr: {
        description: "Récupérer le site de construction des tables Peer_WKC via les veneers CFI.",
        checklist: [
          "Suivre les pointeurs veneer vers les appelants",
          "Récupérer littéraux et champs de contexte",
          "Expliquer l'asymétrie audio",
          "Identifier le processus hôte si possible",
        ],
      },
      pt: {
        description: "Recuperar o local de construção das tabelas Peer_WKC através de veneers CFI.",
        checklist: [
          "Seguir ponteiros veneer até chamadores",
          "Recuperar literais e campos de contexto",
          "Explicar a assimetria de áudio",
          "Identificar o processo anfitrião se possível",
        ],
      },
      ja: {
        description: "CFIベニア追跡でPeer_WKCテーブル構築箇所と内容を復元する。",
        checklist: [
          "ベニアポインタを呼び出し元へ追跡",
          "テーブルリテラルとコンテキストを復元",
          "オーディオ非対称性を説明",
          "可能ならホストプロセスを特定",
        ],
      },
    },
  },
  {
    id: "ipc-acquisition-completion",
    number: "4.0",
    icon: "ipc",
    color: "#60a5fa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC Acquisition Survey Completion",
    output: "IPC_ACQUISITION_COMPLETION.md",
    prompt: `CODEX TASK 4.0 — IPC ACQUISITION SURVEY COMPLETION (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 refuted the value-7 command-ID claim (it is the HIPC transport message type) but the client map is incomplete: no exhaustive instruction-level acquisition callsite set for all 44 systemWeb + 37 openWeb ACL entries, and no build-matched FS/NS server binaries. Complete the per-ACL acquisition survey on the client side, decode every real service command stub reachable from the applets, and inventory exactly which server artifacts would close the map.

Prior reports to read first

* reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md (Phase 3, verdict UNKNOWN)
* reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md (Phase 2)
* reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md (Phase 1)

Phase 1 — Prior evidence review

1. Record the acquisition mechanism, value-7 resolution and stub family structure.
2. List which ACL entries already have verified callsites.

Phase 2 — Exhaustive acquisition survey

1. For every ACL entry in both applets, find the service-name literal and acquisition callsite or prove its absence.
2. Tabulate per applet and per build with addresses.

Phase 3 — Command stub decoding

1. Decode real service command stubs: CMIF command ID field, payload layout, handle/descriptor fields.
2. Distinguish session-control stubs from service commands in every case.

Phase 4 — Server gap inventory

1. State exactly which server binaries/dispatch metadata are missing per service.
2. Assess what the non-matching 23.6.0 NS binary can and cannot prove.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

IPC_ACQUISITION_COMPLETION.md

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

* CLIENT_MAP_COMPLETE
* PARTIAL_MAP
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Complete the per-ACL IPC acquisition survey for systemWeb and openWeb and decode real service command stubs.",
        checklist: [
          "Survey all 44+37 ACL entries",
          "Decode service command stubs",
          "Separate session-control from service commands",
          "Inventory missing server artifacts",
        ],
      },
      sk: {
        description: "Dokončiť IPC acquisition survey pre všetky ACL záznamy systemWeb a openWeb a rozlúštiť command stuby.",
        checklist: [
          "Prejsť všetkých 44+37 ACL záznamov",
          "Rozlúštiť service command stuby",
          "Oddeliť session-control od service commandov",
          "Zoznam chýbajúcich server artefaktov",
        ],
      },
      es: {
        description: "Completar el estudio de adquisición IPC para todas las entradas ACL de systemWeb y openWeb.",
        checklist: [
          "Revisar las 44+37 entradas ACL",
          "Descifrar stubs de comandos de servicio",
          "Separar control de sesión de comandos",
          "Inventariar artefactos de servidor ausentes",
        ],
      },
      de: {
        description: "IPC-Acquisition-Survey für alle ACL-Einträge von systemWeb und openWeb abschließen.",
        checklist: [
          "Alle 44+37 ACL-Einträge prüfen",
          "Service-Command-Stubs entschlüsseln",
          "Session-Control von Service-Commands trennen",
          "Fehlende Server-Artefakte inventarisieren",
        ],
      },
      fr: {
        description: "Compléter l'étude d'acquisition IPC pour toutes les entrées ACL systemWeb et openWeb.",
        checklist: [
          "Examiner les 44+37 entrées ACL",
          "Décoder les stubs de commandes",
          "Séparer contrôle de session et commandes",
          "Inventorier les artefacts serveur manquants",
        ],
      },
      pt: {
        description: "Completar o levantamento de aquisição IPC para todas as entradas ACL systemWeb e openWeb.",
        checklist: [
          "Rever as 44+37 entradas ACL",
          "Decodificar stubs de comandos",
          "Separar controlo de sessão de comandos",
          "Inventariar artefactos de servidor em falta",
        ],
      },
      ja: {
        description: "systemWebとopenWebの全ACL取得調査を完了し、コマンドスタブを解読する。",
        checklist: [
          "44+37のACL項目を調査",
          "サービスコマンドスタブを解読",
          "セッション制御とコマンドを区別",
          "不足サーバー成果物を列挙",
        ],
      },
    },
  },
  {
    id: "nfc-application-area-consumers",
    number: "5.0",
    icon: "nfc",
    color: "#a78bfa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "NFC Application Area Consumer Audit",
    output: "NFC_APPLICATION_AREA_CONSUMERS.md",
    prompt: `CODEX TASK 5.0 — NFC APPLICATION AREA CONSUMER AUDIT (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 confirmed physical NTAG215 tag data reaches the NFC sysmodule copy wrappers, all bounded by hardcoded caps and state gates. Audit the consumers: who reads the application area and plain buffer after Mount, how tag-originated bytes are parsed, validated or trusted by sysmodule handlers and IPC clients, and whether any consumer treats tag data with weaker bounds than the copy paths.

Prior reports to read first

* reports/nfc-cmif-command-binding/NFC_CMIF_COMMAND_BINDING.md (Phase 3, verdict EXTERNAL_INPUT_CONFIRMED)
* reports/nfc-nfp-input-reachability/NFC_NFP_INPUT_REACHABILITY.md (Phase 2)
* reports/nfc-nfp-parser-provenance/NFC_NFP_INPUT_PROVENANCE.md (Phase 1)

Phase 1 — Prior evidence review

1. Record the Mount conversion, plain buffer layout, application area offset and caps.
2. List every known reader of context+0x90 and context+0x2f8.

Phase 2 — Consumer inventory

1. Enumerate all handlers and IPC commands returning or parsing tag-originated regions.
2. Trace each byte region from tag to consumer.

Phase 3 — Validation audit

1. Check length, hash, signature and format validation before each consumer use.
2. Identify any consumer trusting tag-controlled lengths, counts or offsets.

Phase 4 — Client exposure

1. Determine which IPC clients can obtain application area data and under what ACL/state.
2. Assess information disclosure or integrity relevance without inflating.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

NFC_APPLICATION_AREA_CONSUMERS.md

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

* CONSUMER_DEFECT
* BOUNDED_CONSUMERS
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Audit who consumes NFC application area and plain buffer data after Mount and how tag bytes are validated.",
        checklist: [
          "Inventory application area consumers",
          "Trace tag bytes to each consumer",
          "Check validation before use",
          "Assess IPC client exposure",
        ],
      },
      sk: {
        description: "Skontrolovať, kto konzumuje NFC application area a plain buffer po Mounte a ako sa tag bajty validujú.",
        checklist: [
          "Zoznam konzumentov application area",
          "Zmapovať tag bajty ku konzumentom",
          "Overiť validáciu pred použitím",
          "Posúdiť expozíciu IPC klientom",
        ],
      },
      es: {
        description: "Auditar quién consume el área de aplicación NFC y el búfer plain tras Mount.",
        checklist: [
          "Inventariar consumidores del área",
          "Seguir bytes del tag a cada consumidor",
          "Comprobar validación antes del uso",
          "Evaluar exposición a clientes IPC",
        ],
      },
      de: {
        description: "Prüfen, wer NFC-Application-Area und Plain-Buffer nach Mount konsumiert.",
        checklist: [
          "Konsumenten der Application Area inventarisieren",
          "Tag-Bytes zu jedem Konsumenten verfolgen",
          "Validierung vor Nutzung prüfen",
          "IPC-Client-Exposition bewerten",
        ],
      },
      fr: {
        description: "Auditer qui consomme l'application area NFC et le buffer plain après Mount.",
        checklist: [
          "Inventorier les consommateurs",
          "Suivre les octets du tag vers chacun",
          "Vérifier la validation avant usage",
          "Évaluer l'exposition aux clients IPC",
        ],
      },
      pt: {
        description: "Auditar quem consome a application area NFC e o buffer plain após Mount.",
        checklist: [
          "Inventariar consumidores da área",
          "Seguir bytes da tag até cada consumidor",
          "Verificar validação antes do uso",
          "Avaliar exposição a clientes IPC",
        ],
      },
      ja: {
        description: "Mount後にNFCアプリケーション領域とplainバッファを誰が消費するか監査する。",
        checklist: [
          "アプリケーション領域の消費者を列挙",
          "タグバイトを各消費者へ追跡",
          "使用前の検証を確認",
          "IPCクライアント露出を評価",
        ],
      },
    },
  },
  {
    id: "i18n-stateful-codec-state",
    number: "6.0",
    icon: "i18n",
    color: "#f472b6",
    priority: "low",
    status: 'active',
    assignee: null,
    title: "I18N Stateful Codec State Audit",
    output: "I18N_STATEFUL_CODEC_STATE.md",
    prompt: `CODEX TASK 6.0 — I18N STATEFUL CODEC STATE AUDIT (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 validated decode invariants and mapped the charset dispatch, including stateful ISO-2022-JP (id 0x21) designation sequences. Audit the stateful codecs: what designation/shift state lives in the 0x84-byte contexts, whether save/restore preserves it coherently across encode and decode peers, and whether web-controlled input can drive the state into an inconsistent designation that later conversions trust.

Prior reports to read first

* reports/i18n-decode-peer-audit/I18N_DECODE_PEER_AUDIT.md (Phase 3, verdict INVARIANTS_VALIDATED)
* reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md (Phase 2)
* reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md (Phase 1)

Phase 1 — Prior evidence review

1. Record context layout, dispatch map and validated capacity invariants.
2. List stateful codec ids and their designation sets.

Phase 2 — State field reconstruction

1. Identify designation/shift state fields in encode and decode contexts.
2. Map which conversions read and write each field.

Phase 3 — Save/restore coherence

1. Verify save/restore copies the full stateful state and pairs compatible instances.
2. Check cross-codec restore: state saved under one id restored under another.

Phase 4 — Web input influence

1. Trace whether web content can set designation state that persists across conversions.
2. Assess consequence: mojibake only, or length/bounds relevance.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

I18N_STATEFUL_CODEC_STATE.md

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

* STATE_COHERENT
* STATE_DEFECT
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Audit stateful codec designation state in I18N contexts and its save/restore coherence.",
        checklist: [
          "Reconstruct designation state fields",
          "Verify save/restore coherence",
          "Check cross-codec restore",
          "Trace web input influence",
        ],
      },
      sk: {
        description: "Skontrolovať stav stavových kodekov v I18N kontextoch a koherenciu save/restore.",
        checklist: [
          "Zrekonštruovať polia designation stavu",
          "Overiť koherenciu save/restore",
          "Skontrolovať cross-codec restore",
          "Zmapovať vplyv webového vstupu",
        ],
      },
      es: {
        description: "Auditar el estado de designación de códecs con estado en contextos I18N.",
        checklist: [
          "Reconstruir campos de estado",
          "Verificar coherencia save/restore",
          "Comprobar restore entre códecs",
          "Seguir influencia de entrada web",
        ],
      },
      de: {
        description: "Designation-State zustandsbehafteter Codecs in I18N-Kontexten prüfen.",
        checklist: [
          "State-Felder rekonstruieren",
          "Save/Restore-Kohärenz prüfen",
          "Cross-Codec-Restore prüfen",
          "Web-Input-Einfluss verfolgen",
        ],
      },
      fr: {
        description: "Auditer l'état de désignation des codecs à état dans les contextes I18N.",
        checklist: [
          "Reconstruire les champs d'état",
          "Vérifier la cohérence save/restore",
          "Vérifier le restore inter-codec",
          "Suivre l'influence de l'entrée web",
        ],
      },
      pt: {
        description: "Auditar o estado de designação de codecs com estado nos contextos I18N.",
        checklist: [
          "Reconstruir campos de estado",
          "Verificar coerência save/restore",
          "Verificar restore entre codecs",
          "Seguir influência de entrada web",
        ],
      },
      ja: {
        description: "I18Nコンテキストにおけるステートフルコーデックの指定状態を監査する。",
        checklist: [
          "指定状態フィールドを復元",
          "save/restoreの整合性を確認",
          "コーデック間restoreを確認",
          "Web入力の影響を追跡",
        ],
      },
    },
  },
  {
    id: "proxy-preference-caller-hunt",
    number: "7.0",
    icon: "lock",
    color: "#fbbf24",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "Proxy Preference Caller Hunt and wkc_curl Semantics",
    output: "PROXY_PREFERENCE_CALLER_HUNT.md",
    prompt: `CODEX TASK 7.0 — PROXY PREFERENCE CALLER HUNT AND WKC_CURL SEMANTICS (PHASE 4)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 4 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Phase 3 confirmed asymmetric proxy TLS option setting but found no retail caller of verifyProxyCert(false) or setProxyRootCAFile(), no web-content path, and unknown wkc_curl sticky-option semantics. Hunt every caller of the preference setters across BrowserDll and applet artifacts, determine wkc_curl option stickiness from its implementation, and establish whether HTTPS proxies are configurable in retail openWeb at all.

Prior reports to read first

* reports/proxy-tls-stale-state/PROXY_TLS_STALE_STATE.md (Phase 3, verdict UNKNOWN)
* reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md (Phase 1)

Phase 1 — Prior evidence review

1. Record the asymmetric option sequence, handle reuse facts and default secure state.
2. List every missing link in the stale-state chain.

Phase 2 — Caller hunt

1. Search all BrowserDll NROs and applet artifacts for setter callsites, vtable slots and preference keys.
2. Trace any configuration source: settings service, IPC, file, web content.

Phase 3 — wkc_curl semantics

1. Locate curl_easy_setopt implementation in the fork; verify options 248/249 and 10246 storage and stickiness.
2. Check for reset/cleanup paths between requests.

Phase 4 — Retail proxy configurability

1. Determine whether retail openWeb exposes proxy settings to users or system configuration.
2. State the worst demonstrated consequence with evidence level per link.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

PROXY_PREFERENCE_CALLER_HUNT.md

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

* CALLER_FOUND
* NO_RETAIL_CALLER
* UNKNOWN

Common rules for all Phase 4 tasks

Every report must contain:

* The exact name and SHA-256 hash of each analyzed artifact.
* Firmware version and origin of each file.
* Function addresses, callsites and relevant instructions for every technical claim.
* A clear distinction between VERIFIED (directly supported by inspected target evidence), INFERRED (supported but not conclusively established) and UNKNOWN (insufficient evidence) for every important claim.
* Concrete evidence and counter-evidence.
* A list of missing artifacts.
* One unambiguous final verdict, chosen exactly from the options given in this task.

Do not fabricate addresses, call-graph edges, test results or runtime behavior. Do not present synthetic or host-side tests as proof of retail console behavior. If evidence is incomplete, choose UNKNOWN and specify exactly what is missing.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
    text: {
      en: {
        description: "Hunt retail callers of the proxy preference setters and verify wkc_curl sticky-option semantics.",
        checklist: [
          "Search setter callsites everywhere",
          "Trace configuration sources",
          "Verify wkc_curl option stickiness",
          "Check retail proxy configurability",
        ],
      },
      sk: {
        description: "Nájsť retail volajúcich proxy preference setterov a overiť sticky semantiku wkc_curl.",
        checklist: [
          "Hľadať callsites setterov všade",
          "Zmapovať zdroje konfigurácie",
          "Overiť sticky opcie wkc_curl",
          "Skontrolovať retail proxy konfiguráciu",
        ],
      },
      es: {
        description: "Buscar llamantes retail de los setters de proxy y verificar la semántica sticky de wkc_curl.",
        checklist: [
          "Buscar callsites de setters",
          "Seguir fuentes de configuración",
          "Verificar opciones sticky de wkc_curl",
          "Comprobar configuración proxy retail",
        ],
      },
      de: {
        description: "Retail-Aufrufer der Proxy-Preference-Setter suchen und wkc_curl-Sticky-Semantik prüfen.",
        checklist: [
          "Setter-Callsites überall suchen",
          "Konfigurationsquellen verfolgen",
          "Sticky-Optionen von wkc_curl prüfen",
          "Retail-Proxy-Konfigurierbarkeit prüfen",
        ],
      },
      fr: {
        description: "Chercher les appelants retail des setters proxy et vérifier la sémantique sticky wkc_curl.",
        checklist: [
          "Chercher les callsites partout",
          "Suivre les sources de configuration",
          "Vérifier les options sticky wkc_curl",
          "Vérifier la configuration proxy retail",
        ],
      },
      pt: {
        description: "Procurar chamadores retail dos setters de proxy e verificar semântica sticky do wkc_curl.",
        checklist: [
          "Procurar callsites em todo o lado",
          "Seguir fontes de configuração",
          "Verificar opções sticky do wkc_curl",
          "Verificar configuração proxy retail",
        ],
      },
      ja: {
        description: "プロキシ設定セッターのretail呼び出し元を探し、wkc_curlのsticky semanticsを確認する。",
        checklist: [
          "セッター呼び出しを全検索",
          "設定ソースを追跡",
          "wkc_curlオプション保持を確認",
          "retailプロキシ設定可否を確認",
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
