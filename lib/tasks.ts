import type { Locale } from '@/lib/content';

/**
 * ============================================================
 *  PROJECT ZERO — RESEARCH TASKS  (seed data)
 *  Day-to-day editing happens in the /admin panel (password in
 *  the ADMIN_PASSWORD env var in Vercel); edits are stored in KV
 *  and apply immediately. This file is the seed / fallback and
 *  the reset target in the admin panel.
 * ============================================================
 *  How to change tasks after they are solved:
 *  - Mark a task solved:  change  status: 'active'  to  status: 'done'
 *    (also available: 'in-progress'). The card updates automatically.
 *  - Edit a task: change its title / description / checklist / output.
 *  - Add a task: copy one whole { ... } block, give it a new id and
 *    number, and fill in the texts. No component changes needed.
 *  - Claim a task for a team member: set  assignee: 'Name'
 *    (null = free). The card shows Free/Taken. With Vercel KV
 *    connected, members can claim/release directly on the page
 *    and everyone sees the shared state (see app/api/tasks/claims).
 *  - Finished output is uploaded on the page itself (drag & drop
 *    files, a folder or a .zip) and committed to reports/<task-id>/
 *    on GitHub (see app/api/tasks/upload; needs the GITHUB_TOKEN
 *    env var in Vercel). The task is then shown as done for
 *    everyone, with who submitted it and a link to the files.
 *  - Each task carries its own full Codex prompt in the `prompt`
 *    field below. Edit that text directly; it is NOT generated
 *    from the checklist. The copy button copies it verbatim.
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
  /** Accent colour of the card (hex). */
  color: string;
  priority: TaskPriority;
  status: TaskStatus;
  /** Team member who took this task; null = free. */
  assignee: string | null;
  /** Technical title — stays in English in every language. */
  title: string;
  /** Output report file name. */
  output: string;
  /** Full standalone Codex prompt (English). Edit directly. */
  prompt: string;
  text: Record<Locale, TaskText>;
}

export const researchTasks: ResearchTask[] = [
  {
    id: "dhcp-descriptor-origin",
    number: "1.0",
    icon: "network",
    color: "#fb7185",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "DHCP Descriptor and Handle Origin",
    output: "DHCP_DESCRIPTOR_ORIGIN.md",
    prompt: `CODEX TASK 1.0 — DHCP DESCRIPTOR AND HANDLE ORIGIN (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Close the first missing link in the DHCP reachability chain: identify who creates and configures the descriptor/handle at [x19+0x0c] used by the frame reader at 0xa75c0 in the LDN executable, who calls or registers that reader, what the control request 0x40044266 and the 26-byte prefix before the Ethernet frame mean, and whether frames from a real network interface can feed this path on retail HOS 23.6.0. Phase 2 verified the internal chain reader 0xa75c0 -> Ethernet 0xa8070 -> IPv4 0xa8210 -> UDP 0xa8550 (ports 68->67) -> DHCP parser 0xa88c0, and Phase 2 Task 9.0 showed the one-byte read stays within the 4096-byte allocation, so the open question is purely the input origin and retail activation.

Prior reports to read first

* reports/dhcp-network-reachability/DHCP_NETWORK_REACHABILITY.md (Phase 2, Task 8.0, verdict UNKNOWN)
* reports/dhcp-allocation-bounds/DHCP_ALLOCATION_BOUNDS.md (Phase 2, Task 9.0, verdict WITHIN_ALLOCATION)
* reports/dhcp-vulnerability/DHCP_FINAL_STATIC_ANALYSIS.md (Phase 1, Task 1.0)

Phase 1 — Prior evidence review

1. Read the three reports above; record the LDN artifact, hashes, reader address 0xa75c0, descriptor field [x19+0x0c] and every open question Phase 2 listed.
2. List exactly which edges are VERIFIED and which single link is missing.

Phase 2 — Descriptor creation and configuration

1. Find every write to the object holding [x19+0x0c] and every function that initializes it; identify the resource type (socket, capture endpoint, IPC handle, device file).
2. Trace the control request 0x40044266: its issuer, arguments and semantics; identify the 26-byte prefix before the Ethernet frame.
3. Document addresses, callsites and the evidence for each identification; mark guesses INFERRED.

Phase 3 — Reader invocation

1. Find who calls or registers 0xa75c0: direct calls, function-pointer tables, vtables, relocations, thread entry points.
2. Determine whether it runs periodically, as a receive callback, or only under a specific service state.

Phase 4 — Interface and retail activation

1. Identify the physical or virtual interface feeding the descriptor and the network states in which IPv4/UDP frames are delivered to it.
2. Establish whether the reader and dispatch are enabled in signed retail HOS 23.6.0, or gated to development configurations.
3. Determine whether a sender on the same segment can satisfy the port 68->67 and checksum conditions in a real input.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

DHCP_DESCRIPTOR_ORIGIN.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Descriptor Creation and Configuration
5. Reader Invocation and Registration
6. Interface and Retail Activation
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* HANDLE_ORIGIN_RESOLVED
* HANDLE_NOT_NETWORK_FACING
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Identify who creates the DHCP frame-reader descriptor and whether real network frames can feed it on retail.",
        checklist: [
          "Trace creation of the descriptor at [x19+0x0c]",
          "Identify who calls or registers the reader 0xa75c0",
          "Decode control request 0x40044266 and the 26-byte prefix",
          "Identify the feeding network interface",
          "Verify retail activation",
        ],
      },
      sk: {
        description: "Zistiť, kto vytvára descriptor čítačky DHCP rámcov a či ho na retaili môžu kŕmiť reálne sieťové rámce.",
        checklist: [
          "Zmapovať vytvorenie descriptora na [x19+0x0c]",
          "Zistiť, kto volá alebo registruje čítačku 0xa75c0",
          "Rozlúštiť control request 0x40044266 a 26-bajtový prefix",
          "Identifikovať vstupné sieťové rozhranie",
          "Overiť aktiváciu na retaili",
        ],
      },
      es: {
        description: "Identificar quién crea el descriptor del lector de tramas DHCP y si tramas de red reales pueden alimentarlo en retail.",
        checklist: [
          "Rastrear la creación del descriptor en [x19+0x0c]",
          "Identificar quién llama o registra el lector 0xa75c0",
          "Descifrar la petición de control 0x40044266 y el prefijo de 26 bytes",
          "Identificar la interfaz de red de entrada",
          "Verificar la activación en retail",
        ],
      },
      de: {
        description: "Feststellen, wer den Deskriptor des DHCP-Frame-Readers erstellt und ob echte Netzwerk-Frames ihn auf Retail speisen können.",
        checklist: [
          "Erstellung des Deskriptors bei [x19+0x0c] nachvollziehen",
          "Feststellen, wer den Reader 0xa75c0 aufruft oder registriert",
          "Control Request 0x40044266 und 26-Byte-Präfix entschlüsseln",
          "Einspeisende Netzwerkschnittstelle identifizieren",
          "Retail-Aktivierung verifizieren",
        ],
      },
      fr: {
        description: "Identifier qui crée le descripteur du lecteur de trames DHCP et si de vraies trames réseau peuvent l'alimenter en retail.",
        checklist: [
          "Suivre la création du descripteur à [x19+0x0c]",
          "Identifier qui appelle ou enregistre le lecteur 0xa75c0",
          "Décoder la requête de contrôle 0x40044266 et le préfixe de 26 octets",
          "Identifier l'interface réseau d'entrée",
          "Vérifier l'activation en retail",
        ],
      },
      pt: {
        description: "Identificar quem cria o descritor do leitor de tramas DHCP e se tramas de rede reais o podem alimentar em retail.",
        checklist: [
          "Rastrear a criação do descritor em [x19+0x0c]",
          "Identificar quem chama ou regista o leitor 0xa75c0",
          "Descodificar o pedido de controlo 0x40044266 e o prefixo de 26 bytes",
          "Identificar a interface de rede de entrada",
          "Verificar a ativação em retail",
        ],
      },
      ja: {
        description: "DHCPフレームリーダーのディスクリプタを誰が作成し、実ネットワークフレームがリテールで供給できるか特定する。",
        checklist: [
          "[x19+0x0c]のディスクリプタ作成を追跡する",
          "リーダー0xa75c0を呼ぶ/登録する主体を特定する",
          "制御リクエスト0x40044266と26バイト接頭辞を解読する",
          "入力ネットワークインターフェースを特定する",
          "リテールでの有効化を確認する",
        ],
      },
    },
  },
  {
    id: "cert-callback-invocation",
    number: "2.0",
    icon: "certificate",
    color: "#34d399",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "Certificate Callback Invocation Effect",
    output: "CERT_CALLBACK_INVOCATION_EFFECT.md",
    prompt: `CODEX TASK 2.0 — CERTIFICATE CALLBACK INVOCATION EFFECT (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Determine the runtime consequence of the confirmed certificate-blocklist callback mismatch: the pointer registered with SSL_CTX_set_verify is +0x80 inside the matcher function, skipping its entry setup. Identify the shipped SSL implementation the import resolves to, reconstruct exactly what register and stack state reaches the interior instruction when the callback is invoked, and establish whether the outcome is a crash, a wrong verification result, a bypass of the blocklist check, or benign. A static mismatch alone does not prove any of these.

Prior reports to read first

* reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Phase 2, Task 10.0, verdict CALLBACK_MISMATCH)
* reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md (Phase 1, Task 3.0)

Phase 1 — Prior evidence review

1. Read both reports; record matcher entry and registered pointer addresses for 23.0.0 and 23.5.0 and check whether a 23.6.0 BrowserDll artifact is available.
2. List what is VERIFIED about the mismatch and what Phase 2 left UNKNOWN.

Phase 2 — SSL implementation identity

1. Identify which module implements SSL_CTX_set_verify in the shipped firmware and how the NRO import is resolved by the loader.
2. Verify the prototype and callback invocation semantics of that implementation from its own code, not from upstream documentation alone.

Phase 3 — Interior-entry state reconstruction

1. Reconstruct the matcher prologue that is skipped: saved registers, local initialization, the x0 preparation.
2. Determine, instruction by instruction, what state the interior target at entry+0x80 receives under the real callback calling convention and which later instructions depend on the skipped setup.

Phase 4 — Outcome classification

1. Classify the concrete outcome for each plausible invocation: crash, incorrect accept, incorrect reject, blocklist check silently skipped, or benign.
2. Establish which TLS consumers and contexts this callback governs, which chain element and issuer representation reach the matcher, and how serial: null interacts with the outcome.
3. Search for any runtime adapter, patch or relocation that could correct the pointer before invocation.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

CERT_CALLBACK_INVOCATION_EFFECT.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. SSL Implementation and Import Resolution
5. Interior-Entry State Reconstruction
6. Outcome Classification
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* CALLBACK_EFFECT_CONFIRMED
* CALLBACK_EFFECT_BENIGN
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Determine what actually happens when the mismatched certificate callback is invoked during TLS verification.",
        checklist: [
          "Identify the shipped SSL_CTX_set_verify implementation",
          "Reconstruct register state at the interior entry +0x80",
          "Classify crash, wrong result or benign outcome",
          "Map which TLS consumers the callback governs",
          "Rule out runtime pointer correction",
        ],
      },
      sk: {
        description: "Zistiť, čo sa reálne stane, keď sa nesprávny certifikátový callback zavolá počas TLS overovania.",
        checklist: [
          "Identifikovať implementáciu SSL_CTX_set_verify vo firmvéri",
          "Zrekonštruovať stav registrov na vnútornom vstupe +0x80",
          "Klasifikovať pád, zlý výsledok alebo neškodný priebeh",
          "Zmapovať, ktorých TLS konzumentov callback riadi",
          "Vylúčiť runtime opravu pointera",
        ],
      },
      es: {
        description: "Determinar qué ocurre realmente cuando el callback de certificados incorrecto se invoca durante la verificación TLS.",
        checklist: [
          "Identificar la implementación de SSL_CTX_set_verify incluida",
          "Reconstruir el estado de registros en la entrada interior +0x80",
          "Clasificar caída, resultado incorrecto o efecto benigno",
          "Mapear qué consumidores TLS gobierna el callback",
          "Descartar corrección del puntero en runtime",
        ],
      },
      de: {
        description: "Feststellen, was tatsächlich geschieht, wenn der falsche Zertifikats-Callback bei der TLS-Prüfung aufgerufen wird.",
        checklist: [
          "Ausgelieferte SSL_CTX_set_verify-Implementierung identifizieren",
          "Registerzustand am inneren Einsprung +0x80 rekonstruieren",
          "Absturz, falsches Ergebnis oder harmlosen Ausgang klassifizieren",
          "Abbilden, welche TLS-Konsumenten der Callback steuert",
          "Runtime-Korrektur des Pointers ausschließen",
        ],
      },
      fr: {
        description: "Déterminer ce qui se passe réellement quand le callback de certificat incorrect est invoqué pendant la vérification TLS.",
        checklist: [
          "Identifier l'implémentation SSL_CTX_set_verify livrée",
          "Reconstruire l'état des registres à l'entrée intérieure +0x80",
          "Classer crash, résultat erroné ou effet bénin",
          "Cartographier les consommateurs TLS régis par le callback",
          "Écarter une correction du pointeur au runtime",
        ],
      },
      pt: {
        description: "Determinar o que realmente acontece quando o callback de certificado incorreto é invocado na verificação TLS.",
        checklist: [
          "Identificar a implementação SSL_CTX_set_verify incluída",
          "Reconstruir o estado dos registos na entrada interior +0x80",
          "Classificar falha, resultado errado ou efeito benigno",
          "Mapear que consumidores TLS o callback governa",
          "Excluir correção do ponteiro em runtime",
        ],
      },
      ja: {
        description: "不一致の証明書コールバックがTLS検証で呼ばれたとき実際に何が起きるか判定する。",
        checklist: [
          "出荷されたSSL_CTX_set_verify実装を特定する",
          "内部エントリ+0x80でのレジスタ状態を再構成する",
          "クラッシュ・誤結果・無害を分類する",
          "コールバックが支配するTLS利用者を把握する",
          "ランタイムでのポインタ補正を排除する",
        ],
      },
    },
  },
  {
    id: "peer-wkc-provider-callers",
    number: "3.0",
    icon: "layers",
    color: "#22d3ee",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "Peer_WKC Provider Callers and Teardown",
    output: "PEER_WKC_PROVIDER_CALLERS.md",
    prompt: `CODEX TASK 3.0 — PEER_WKC PROVIDER CALLERS AND TEARDOWN (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Find the provider side of the Peer_WKC callback tables: which retail process and applet calls each setter (file 0x138 bytes, audio 0x40, media player 0x238, pasteboard 0x48, thread 0x28), what structures and context objects the tables contain, whether tables are ever replaced or cleared while consumers are active, and what synchronization or quiescence governs teardown and in-flight callbacks. Phase 2 proved fixed-size memcpy registration into globals with no locks in the wrappers; ownership remains UNKNOWN. Do not reopen the previously refuted asynchronous race without new evidence.

Prior reports to read first

* reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md (Phase 2, Task 11.0, verdict UNKNOWN)
* reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md (Phase 1, Task 4.0)

Phase 1 — Prior evidence review

1. Read both reports; record setter/getter addresses, table sizes and the build difference in the file-callback slot offset (0 in 23.0.0, +0x80 in 23.5.0).

Phase 2 — Setter callers

1. Search applet and system artifacts for imports/callsites of each wkc*CallbackSetPeer setter; identify the calling process, initialization stage and source table construction.
2. Reconstruct each table schema: callback fields, context pointers and who allocates the pointees.

Phase 3 — Replacement and teardown

1. Determine whether any setter is called more than once, or tables cleared, after consumers start; find deregistration and applet teardown paths.
2. Identify synchronization, refcounting or quiescence that protects in-flight callbacks during replacement/teardown, or prove its absence on a reachable path.

Phase 4 — Ownership proof

1. For each pointed-to context, prove what owns it and that it outlives every callback call, or pinpoint the exact gap.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

PEER_WKC_PROVIDER_CALLERS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Setter Callers and Table Schemas
5. Replacement, Deregistration and Teardown
6. Synchronization and In-Flight Calls
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* SAFE_OWNERSHIP
* OWNERSHIP_DEFECT
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Find who registers the Peer_WKC callback tables and what protects teardown and in-flight calls.",
        checklist: [
          "Locate callers of every callback setter",
          "Reconstruct table schemas and context ownership",
          "Check replacement or clearing while consumers run",
          "Find teardown synchronization",
          "Prove context lifetime or pinpoint the gap",
        ],
      },
      sk: {
        description: "Nájsť, kto registruje Peer_WKC callback tabuľky a čo chráni teardown a prebiehajúce volania.",
        checklist: [
          "Nájsť volajúcich každého callback settera",
          "Zrekonštruovať schémy tabuliek a vlastníctvo kontextov",
          "Skontrolovať výmenu či mazanie počas behu konzumentov",
          "Nájsť synchronizáciu pri teardowne",
          "Dokázať životnosť kontextov alebo určiť medzeru",
        ],
      },
      es: {
        description: "Encontrar quién registra las tablas de callbacks Peer_WKC y qué protege el teardown y las llamadas en curso.",
        checklist: [
          "Localizar los llamadores de cada setter de callbacks",
          "Reconstruir esquemas de tablas y propiedad de contextos",
          "Comprobar reemplazo o borrado con consumidores activos",
          "Encontrar la sincronización de teardown",
          "Probar la vida de los contextos o señalar el vacío",
        ],
      },
      de: {
        description: "Finden, wer die Peer_WKC-Callback-Tabellen registriert und was Teardown und laufende Aufrufe schützt.",
        checklist: [
          "Aufrufer jedes Callback-Setters lokalisieren",
          "Tabellenschemata und Kontext-Eigentum rekonstruieren",
          "Ersetzen oder Löschen bei aktiven Konsumenten prüfen",
          "Teardown-Synchronisation finden",
          "Kontext-Lebensdauer beweisen oder Lücke benennen",
        ],
      },
      fr: {
        description: "Trouver qui enregistre les tables de callbacks Peer_WKC et ce qui protège le teardown et les appels en cours.",
        checklist: [
          "Localiser les appelants de chaque setter de callback",
          "Reconstruire les schémas de tables et la propriété des contextes",
          "Vérifier remplacement ou effacement pendant l'activité",
          "Trouver la synchronisation de teardown",
          "Prouver la durée de vie des contextes ou cerner le vide",
        ],
      },
      pt: {
        description: "Encontrar quem regista as tabelas de callbacks Peer_WKC e o que protege o teardown e chamadas em curso.",
        checklist: [
          "Localizar chamadores de cada setter de callbacks",
          "Reconstruir esquemas das tabelas e propriedade dos contextos",
          "Verificar substituição ou limpeza com consumidores ativos",
          "Encontrar a sincronização de teardown",
          "Provar a vida dos contextos ou apontar a lacuna",
        ],
      },
      ja: {
        description: "Peer_WKCコールバックテーブルを誰が登録し、teardownと実行中呼び出しを何が守るか見つける。",
        checklist: [
          "各コールバックsetterの呼び出し元を特定する",
          "テーブル構造とコンテキスト所有権を再構成する",
          "利用中の置換・消去を確認する",
          "teardown同期を見つける",
          "コンテキスト寿命を証明するか欠落を特定する",
        ],
      },
    },
  },
  {
    id: "ipc-client-callsite-survey",
    number: "4.0",
    icon: "ipc",
    color: "#60a5fa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC Client Callsite Survey",
    output: "IPC_CLIENT_CALLSITE_SURVEY.md",
    prompt: `CODEX TASK 4.0 — IPC CLIENT CALLSITE SURVEY (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Advance the IPC mapping from the client side, since matching-build server binaries were unavailable in Phase 2: perform a bounded, complete survey of service-acquisition and request callsites in the systemWeb (44 ACL entries) and openWeb (37) applet artifacts, resolve whether the literal value 7 in systemWeb becomes an IPC command ID at any boundary, and inventory exactly which server artifacts are still missing per service. Service ACL visibility is not permission to execute a command; do not infer command IDs from argument values or wrapper names.

Prior reports to read first

* reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md (Phase 2, Task 12.0, verdict UNKNOWN)
* reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md (Phase 1, Task 5.0)

Phase 1 — Prior evidence review

1. Read both reports; record ACL lists, artifact hashes and the two systemWeb value-7 callsites.

Phase 2 — Service acquisition survey

1. For every ACL entry in both applets, find static service-lookup/acquisition callsites or prove none exists in the artifact; note shared-helper and conditional acquisition.
2. Tabulate which services each applet actually acquires, per build (23.0.0 / 23.5.0, and 23.6.0 if available).

Phase 3 — Value-7 resolution

1. Trace the value 7 through every helper boundary to its final consumer; determine whether it becomes an IPC command ID, a local enum, or something else, with instruction-level evidence.
2. Check any connection to the earlier fsp-srv service setup through concrete code edges only.

Phase 4 — Missing server inventory

1. Per service, list the exact server artifact, interface definition or dispatch metadata needed to finish command-level mapping, and whether it exists anywhere in the available firmware set.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

IPC_CLIENT_CALLSITE_SURVEY.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Service Acquisition Survey
5. Value-7 Resolution
6. Missing Server Artifact Inventory
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* CLIENT_MAP_COMPLETE
* AUTHORIZATION_DEFECT
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Survey every IPC service callsite in systemWeb and openWeb and resolve the value-7 question.",
        checklist: [
          "Map service acquisition for all ACL entries",
          "Trace the literal value 7 to its final consumer",
          "Compare systemWeb and openWeb per build",
          "Inventory missing server artifacts per service",
          "Separate ACL visibility from command permission",
        ],
      },
      sk: {
        description: "Zmapovať všetky IPC service callsites v systemWeb a openWeb a vyriešiť otázku hodnoty 7.",
        checklist: [
          "Zmapovať získavanie služieb pre všetky ACL položky",
          "Sledovať hodnotu 7 až po finálneho konzumenta",
          "Porovnať systemWeb a openWeb podľa buildu",
          "Inventarizovať chýbajúce server artefakty podľa služieb",
          "Oddeliť viditeľnosť ACL od povolenia príkazu",
        ],
      },
      es: {
        description: "Mapear todos los callsites de servicios IPC en systemWeb y openWeb y resolver la cuestión del valor 7.",
        checklist: [
          "Mapear la adquisición de servicios de todas las entradas ACL",
          "Seguir el valor literal 7 hasta su consumidor final",
          "Comparar systemWeb y openWeb por build",
          "Inventariar artefactos de servidor ausentes por servicio",
          "Separar visibilidad ACL de permiso de comando",
        ],
      },
      de: {
        description: "Alle IPC-Service-Callsites in systemWeb und openWeb erfassen und die Wert-7-Frage klären.",
        checklist: [
          "Service-Erwerb für alle ACL-Einträge abbilden",
          "Literalwert 7 bis zum Endkonsumenten verfolgen",
          "systemWeb und openWeb je Build vergleichen",
          "Fehlende Server-Artefakte je Service inventarisieren",
          "ACL-Sichtbarkeit von Command-Erlaubnis trennen",
        ],
      },
      fr: {
        description: "Cartographier tous les callsites de services IPC dans systemWeb et openWeb et résoudre la question de la valeur 7.",
        checklist: [
          "Cartographier l'acquisition de services pour toutes les entrées ACL",
          "Suivre la valeur littérale 7 jusqu'à son consommateur final",
          "Comparer systemWeb et openWeb par build",
          "Inventorier les artefacts serveur manquants par service",
          "Séparer visibilité ACL et permission de commande",
        ],
      },
      pt: {
        description: "Mapear todos os callsites de serviços IPC em systemWeb e openWeb e resolver a questão do valor 7.",
        checklist: [
          "Mapear a aquisição de serviços de todas as entradas ACL",
          "Seguir o valor literal 7 até ao consumidor final",
          "Comparar systemWeb e openWeb por build",
          "Inventariar artefactos de servidor em falta por serviço",
          "Separar visibilidade ACL de permissão de comando",
        ],
      },
      ja: {
        description: "systemWebとopenWebの全IPCサービスcallsiteを調査し、値7の疑問を解決する。",
        checklist: [
          "全ACL項目のサービス取得を把握する",
          "リテラル値7を最終消費者まで追う",
          "ビルドごとにsystemWebとopenWebを比較する",
          "サービスごとに不足サーバー成果物を棚卸しする",
          "ACL可視性とコマンド許可を分ける",
        ],
      },
    },
  },
  {
    id: "nfc-cmif-command-binding",
    number: "5.0",
    icon: "nfc",
    color: "#a78bfa",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "NFC CMIF Command Binding and RF Path",
    output: "NFC_CMIF_COMMAND_BINDING.md",
    prompt: `CODEX TASK 5.0 — NFC CMIF COMMAND BINDING AND RF PATH (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Resolve the two bounded unknowns left by Phase 2 Task 13.0: bind the exact nfp:* CMIF command ID(s) that dispatch into the application-area copy path (vtable slot 0xfbd58 -> 0x57160, callers 0x577c0/0x57850, copies 0x5d5d0/0x5d6a0 with the 0xd8 cap), and trace whether any raw RF/tag byte reaches the 0x5d900 fixed-record builder through the Mount raw-to-plain conversion, with what validation. Also check for other NFP command paths reaching a copy with weaker gating. The reviewed copies themselves have no memory-safety defect; do not re-litigate the guards.

Prior reports to read first

* reports/nfc-nfp-input-reachability/NFC_NFP_INPUT_REACHABILITY.md (Phase 2, Task 13.0, verdict UNKNOWN, tightly bounded)
* reports/nfc-nfp-parser-provenance/NFC_NFP_INPUT_PROVENANCE.md (Phase 1, Task 6.0)

Phase 1 — Prior evidence review

1. Read both reports; record artifact hashes, vtable address 0xfbd50, dispatch target 0x57160 and the state gates (state==1, [+0x2ac]&2, [+0x353]&1).

Phase 2 — CMIF command-meta recovery

1. Recover the CMIF command-meta table (decompiler-assisted if needed) and bind numeric command IDs to the dispatch slots reaching the copy path.
2. Verify the inferred SetApplicationArea/GetApplicationArea identification (commands 7-12) against the recovered table, or refute it.

Phase 3 — RF/tag provenance

1. Trace Mount and the raw-to-0x21c-Plain conversion/HMAC flow into the 0x5d900 builder; establish which bytes are tag-controlled and what validation applies.
2. Determine the physical allocation extent and lifetime of the parent object at context+0x16c.

Phase 4 — Weaker-gating sweep

1. Enumerate other NFP command handlers reaching any copy routine and compare their gating with the application-area path.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

NFC_CMIF_COMMAND_BINDING.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. CMIF Command-Meta Recovery
5. RF/Tag Provenance to the Record Builder
6. Weaker-Gating Sweep
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* EXTERNAL_INPUT_CONFIRMED
* INPUT_NOT_REACHABLE
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Bind the exact NFP command IDs to the copy path and trace raw RF/tag bytes into the record builder.",
        checklist: [
          "Recover the CMIF command-meta table",
          "Bind command IDs to the dispatch slots",
          "Trace Mount raw-to-plain conversion into 0x5d900",
          "Check parent object allocation and lifetime",
          "Sweep for weaker-gated copy paths",
        ],
      },
      sk: {
        description: "Naviazať presné NFP command ID na copy cestu a sledovať surové RF/tag bajty do record buildera.",
        checklist: [
          "Obnoviť CMIF command-meta tabuľku",
          "Naviazať command ID na dispatch sloty",
          "Sledovať Mount raw-to-plain konverziu do 0x5d900",
          "Skontrolovať alokáciu a životnosť rodičovského objektu",
          "Prehľadať slabšie chránené copy cesty",
        ],
      },
      es: {
        description: "Vincular los ID de comando NFP exactos a la ruta de copia y rastrear bytes RF/tag crudos hasta el constructor de registros.",
        checklist: [
          "Recuperar la tabla CMIF de metadatos de comandos",
          "Vincular ID de comando a las ranuras de despacho",
          "Seguir la conversión Mount raw-to-plain hasta 0x5d900",
          "Comprobar asignación y vida del objeto padre",
          "Buscar rutas de copia con controles más débiles",
        ],
      },
      de: {
        description: "Exakte NFP-Command-IDs an den Copy-Pfad binden und rohe RF/Tag-Bytes in den Record-Builder verfolgen.",
        checklist: [
          "CMIF-Command-Meta-Tabelle wiederherstellen",
          "Command-IDs an Dispatch-Slots binden",
          "Mount-Raw-to-Plain-Konvertierung nach 0x5d900 verfolgen",
          "Allokation und Lebensdauer des Elternobjekts prüfen",
          "Schwächer geschützte Copy-Pfade suchen",
        ],
      },
      fr: {
        description: "Lier les ID de commande NFP exacts au chemin de copie et suivre les octets RF/tag bruts jusqu'au constructeur d'enregistrements.",
        checklist: [
          "Récupérer la table CMIF des métadonnées de commandes",
          "Lier les ID de commande aux slots de dispatch",
          "Suivre la conversion Mount raw-to-plain vers 0x5d900",
          "Vérifier allocation et durée de vie de l'objet parent",
          "Chercher des chemins de copie moins protégés",
        ],
      },
      pt: {
        description: "Ligar os ID de comando NFP exatos ao caminho de cópia e rastrear bytes RF/tag brutos até ao construtor de registos.",
        checklist: [
          "Recuperar a tabela CMIF de metadados de comandos",
          "Ligar ID de comando aos slots de despacho",
          "Seguir a conversão Mount raw-to-plain até 0x5d900",
          "Verificar alocação e vida do objeto pai",
          "Procurar caminhos de cópia menos protegidos",
        ],
      },
      ja: {
        description: "正確なNFPコマンドIDをコピー経路に結び付け、生RF/タグバイトをレコードビルダーまで追う。",
        checklist: [
          "CMIFコマンドメタテーブルを復元する",
          "コマンドIDをディスパッチスロットに結び付ける",
          "Mountのraw-to-plain変換を0x5d900まで追う",
          "親オブジェクトの確保と寿命を確認する",
          "弱いゲートのコピー経路を探す",
        ],
      },
    },
  },
  {
    id: "i18n-decode-peer-audit",
    number: "6.0",
    icon: "i18n",
    color: "#f472b6",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "I18N Decode Peer and Charset Audit",
    output: "I18N_DECODE_PEER_AUDIT.md",
    prompt: `CODEX TASK 6.0 — I18N DECODE PEER AND CHARSET AUDIT (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Extend the validated encoder result to the rest of the I18N peer surface: audit the decode-side peer API and the Begin/Flush/End lifecycle of the 0x84-byte encoder context (including the exact teardown callsite Phase 2 could not recover), identify encoding id 0x21 against a charset table, and map the remaining state fields +0x08..+0x43. Phase 2 proved save/restore cannot go out of bounds; this task checks whether the surrounding lifecycle and decode path hold the same standard. Do not label missing validation a vulnerability without a violated invariant and security-relevant consequence.

Prior reports to read first

* reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md (Phase 2, Task 14.0, verdict INVARIANTS_VALIDATED)
* reports/i18n-encoding-decoding/I18N_STATE_ANALYSIS.md (Phase 1, Task 7.0)

Phase 1 — Prior evidence review

1. Read both reports; record peer wrapper addresses (Save 0x177ec, Restore 0x17804, Begin 0x176f8, Flush 0x177a8) and the four residual questions.

Phase 2 — Decode peer surface

1. Inventory the decode-side peer exports and their webkit_wkc callsites; audit buffer, length and state handling to the same standard as the encoder.
2. Trace whether web-controlled bytes can influence decode state, lengths or pointers.

Phase 3 — Lifecycle and teardown

1. Recover the exact free/teardown callsite and ordering for the per-codec handle at [this+0x18]; exclude or demonstrate double-free/use-after-free across Begin/Flush/End.

Phase 4 — Charset and state semantics

1. Identify encoding id 0x21 against charset tables in the artifacts; map state fields +0x08..+0x43 where evidence supports it.
2. Assess worst-case consequence of inconsistent state on both encode and decode paths.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

I18N_DECODE_PEER_AUDIT.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Decode Peer Surface Audit
5. Lifecycle and Teardown
6. Charset Identification and State Semantics
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* INVARIANTS_VALIDATED
* STATE_DEFECT
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Audit the I18N decode peer API, encoder lifecycle teardown and the identity of encoding 0x21.",
        checklist: [
          "Inventory decode peer exports and callsites",
          "Audit decode buffer and state handling",
          "Recover the exact teardown callsite",
          "Identify encoding id 0x21",
          "Map remaining state fields +0x08..+0x43",
        ],
      },
      sk: {
        description: "Auditovať I18N decode peer API, teardown životného cyklu encodera a identitu kódovania 0x21.",
        checklist: [
          "Inventarizovať decode peer exporty a callsites",
          "Auditovať spracovanie bufferov a stavu pri dekódovaní",
          "Obnoviť presný teardown callsite",
          "Identifikovať kódovanie 0x21",
          "Zmapovať zvyšné polia stavu +0x08..+0x43",
        ],
      },
      es: {
        description: "Auditar la API peer de decodificación I18N, el teardown del ciclo de vida del codificador y la identidad de la codificación 0x21.",
        checklist: [
          "Inventariar exportaciones peer de decodificación y callsites",
          "Auditar búferes y estado en decodificación",
          "Recuperar el callsite exacto de teardown",
          "Identificar la codificación 0x21",
          "Mapear los campos de estado restantes +0x08..+0x43",
        ],
      },
      de: {
        description: "I18N-Decode-Peer-API, Encoder-Lifecycle-Teardown und Identität der Kodierung 0x21 auditieren.",
        checklist: [
          "Decode-Peer-Exporte und Callsites inventarisieren",
          "Puffer- und Zustandsbehandlung beim Dekodieren auditieren",
          "Exakten Teardown-Callsite wiederherstellen",
          "Kodierung 0x21 identifizieren",
          "Übrige Zustandsfelder +0x08..+0x43 abbilden",
        ],
      },
      fr: {
        description: "Auditer l'API peer de décodage I18N, le teardown du cycle de vie de l'encodeur et l'identité de l'encodage 0x21.",
        checklist: [
          "Inventorier les exports peer de décodage et callsites",
          "Auditer tampons et état au décodage",
          "Récupérer le callsite exact de teardown",
          "Identifier l'encodage 0x21",
          "Cartographier les champs d'état restants +0x08..+0x43",
        ],
      },
      pt: {
        description: "Auditar a API peer de descodificação I18N, o teardown do ciclo de vida do codificador e a identidade da codificação 0x21.",
        checklist: [
          "Inventariar exports peer de descodificação e callsites",
          "Auditar buffers e estado na descodificação",
          "Recuperar o callsite exato de teardown",
          "Identificar a codificação 0x21",
          "Mapear os campos de estado restantes +0x08..+0x43",
        ],
      },
      ja: {
        description: "I18Nデコードpeer API、エンコーダー寿命のteardown、エンコーディング0x21の正体を監査する。",
        checklist: [
          "デコードpeerエクスポートとcallsiteを棚卸しする",
          "デコードのバッファと状態処理を監査する",
          "正確なteardown callsiteを復元する",
          "エンコーディング0x21を特定する",
          "残りの状態フィールド+0x08..+0x43を把握する",
        ],
      },
    },
  },
  {
    id: "proxy-tls-stale-state",
    number: "7.0",
    icon: "lock",
    color: "#fbbf24",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "Proxy TLS Stale-State Resolution",
    output: "PROXY_TLS_STALE_STATE.md",
    prompt: `CODEX TASK 7.0 — PROXY TLS STALE-STATE RESOLUTION (PHASE 3)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 3 follow-up task. Previous reports live in the project website repository KriskoAdam/project-zero-website on GitHub, under reports/; the exact paths to read are given below. If a named file is not present at that path, say so in the report and stop relying on it — do not guess a substitute. Do not assume earlier conclusions are correct; verify everything you rely on against the target artifact.

Objective

Resolve the Phase 1 Proxy TLS question that Phase 2 did not revisit: BrowserDll sets curl proxy/TLS options asymmetrically, suggesting possible stale state when a handle is reused. Determine the exact option-setting sequence per request type, whether a reused handle can carry proxy or TLS settings from a previous request into a later one, which retail callers reuse handles, and what the security consequence would be (traffic routed through an unintended proxy, weakened TLS verification, or none).

Prior reports to read first

* reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md (Phase 1, Task 2.0, verdict UNKNOWN)
* reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md (Phase 2, Task 10.0, for the BrowserDll TLS context)

Phase 1 — Prior evidence review

1. Read the Phase 1 report; record the asymmetric option-setting sites, artifact hashes and open questions.

Phase 2 — Option-setting sequence

1. Reconstruct, per request type, every curl option set on the handle (proxy, TLS verify, CA, certificates) and in which order, with callsites.
2. Identify options set conditionally and options never reset between requests.

Phase 3 — Handle reuse

1. Find handle creation, pooling, reuse and cleanup paths; determine whether one handle serves requests with different proxy/TLS requirements.
2. Establish which retail callers drive reuse and whether web content can influence the sequence.

Phase 4 — Consequence classification

1. Classify the worst demonstrated consequence: unintended proxy routing, weakened verification, credential leakage, or benign.
2. Search for resets, fresh-handle guarantees or caller-side isolation that refute stale state.

Independent verification

1. Review the complete evidence chain and actively search for counter-evidence and alternative explanations.
2. Re-derive every address, offset and hash you rely on from the artifact itself; do not copy numbers from prior reports without checking.
3. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.
4. Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

PROXY_TLS_STALE_STATE.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Prior Findings Relied Upon
4. Option-Setting Sequence
5. Handle Reuse Paths
6. Consequence Classification
7. Counter-Evidence and Alternative Explanations
8. Missing Artifacts
9. Unresolved Questions
10. Final Conclusion

Final verdict

Choose exactly one:

* STALE_STATE_CONFIRMED
* STALE_STATE_REFUTED
* UNKNOWN

Common rules for all Phase 3 tasks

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
        description: "Resolve whether reused BrowserDll curl handles carry stale proxy or TLS settings between requests.",
        checklist: [
          "Reconstruct option-setting per request type",
          "Find handle pooling and reuse paths",
          "Check options never reset between requests",
          "Classify routing or verification consequence",
          "Search for fresh-handle guarantees",
        ],
      },
      sk: {
        description: "Vyriešiť, či opakovane použité BrowserDll curl handle nesú staré proxy alebo TLS nastavenia medzi požiadavkami.",
        checklist: [
          "Zrekonštruovať nastavovanie opcií podľa typu požiadavky",
          "Nájsť pooling a opätovné použitie handlova",
          "Skontrolovať opcie nikdy neresetované medzi požiadavkami",
          "Klasifikovať dôsledok pre smerovanie či overovanie",
          "Hľadať záruky čerstvého handlu",
        ],
      },
      es: {
        description: "Resolver si los handles curl reutilizados de BrowserDll arrastran ajustes proxy o TLS antiguos entre peticiones.",
        checklist: [
          "Reconstruir el ajuste de opciones por tipo de petición",
          "Encontrar pooling y reutilización de handles",
          "Comprobar opciones nunca reiniciadas entre peticiones",
          "Clasificar la consecuencia de enrutado o verificación",
          "Buscar garantías de handle nuevo",
        ],
      },
      de: {
        description: "Klären, ob wiederverwendete BrowserDll-curl-Handles alte Proxy- oder TLS-Einstellungen zwischen Anfragen tragen.",
        checklist: [
          "Optionssetzung je Anfragetyp rekonstruieren",
          "Handle-Pooling und Wiederverwendung finden",
          "Nie zurückgesetzte Optionen zwischen Anfragen prüfen",
          "Routing- oder Prüfungsfolge klassifizieren",
          "Frisch-Handle-Garantien suchen",
        ],
      },
      fr: {
        description: "Résoudre si les handles curl réutilisés de BrowserDll conservent d'anciens réglages proxy ou TLS entre requêtes.",
        checklist: [
          "Reconstruire le réglage d'options par type de requête",
          "Trouver pooling et réutilisation des handles",
          "Vérifier les options jamais réinitialisées entre requêtes",
          "Classer la conséquence de routage ou de vérification",
          "Chercher des garanties de handle neuf",
        ],
      },
      pt: {
        description: "Resolver se handles curl reutilizados do BrowserDll transportam definições proxy ou TLS antigas entre pedidos.",
        checklist: [
          "Reconstruir a definição de opções por tipo de pedido",
          "Encontrar pooling e reutilização de handles",
          "Verificar opções nunca repostas entre pedidos",
          "Classificar a consequência de encaminhamento ou verificação",
          "Procurar garantias de handle novo",
        ],
      },
      ja: {
        description: "再利用されるBrowserDll curlハンドルが古いプロキシ/TLS設定をリクエスト間に持ち越すか解決する。",
        checklist: [
          "リクエスト種別ごとのオプション設定を再構成する",
          "ハンドルのプーリングと再利用経路を見つける",
          "リクエスト間にリセットされないオプションを確認する",
          "経路・検証への影響を分類する",
          "新規ハンドル保証を探す",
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

export interface TasksUi {
  nav: string;
  heading: string;
  subheading: string;
  phase: string;
  task: string;
  priority: string;
  high: string;
  medium: string;
  low: string;
  output: string;
  copyPrompt: string;
  copied: string;
  free: string;
  taken: string;
  claim: string;
  release: string;
  yourName: string;
  uploadTitle: string;
  uploadHint: string;
  dropHere: string;
  chooseFile: string;
  chooseFolder: string;
  selectedFiles: string;
  clearFiles: string;
  submitReport: string;
  uploading: string;
  thankYou: string;
  uploadError: string;
  uploadNotConfigured: string;
  fileTooLarge: string;
  badFileType: string;
  submitted: string;
  viewReport: string;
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
    low: 'Low',
    output: 'Output',
    copyPrompt: 'Copy Codex prompt',
    copied: 'Copied!',
    free: 'Free',
    taken: 'Taken',
    claim: 'Take this task',
    release: 'Release',
    yourName: 'Discord username',
    uploadTitle: 'Submit report',
    uploadHint: 'Files, a folder or a .zip — max 50 files, 4 MB in total. Saved to reports/ on GitHub; the task is then marked as done.',
    dropHere: 'Drag & drop files or a folder here',
    chooseFile: 'Choose files',
    chooseFolder: 'Choose folder',
    selectedFiles: '{count} file(s) selected · {size}',
    clearFiles: 'Clear',
    submitReport: 'Upload report',
    uploading: 'Uploading…',
    thankYou: 'Thank you, {name}! Your output was uploaded to GitHub and the task is marked as done.',
    uploadError: 'Upload failed. Please try again.',
    uploadNotConfigured: 'Upload is not configured yet (missing GitHub token).',
    fileTooLarge: 'Too much data (max 50 files, 4 MB in total).',
    badFileType: 'That file type is not accepted (executables and scripts are blocked).',
    submitted: 'Submitted',
    viewReport: 'View report',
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
    low: 'Nízka',
    output: 'Výstup',
    copyPrompt: 'Kopírovať Codex prompt',
    copied: 'Skopírované!',
    free: 'Voľná',
    taken: 'Obsadená',
    claim: 'Prevziať úlohu',
    release: 'Uvoľniť',
    yourName: 'Discord username',
    uploadTitle: 'Odovzdať report',
    uploadHint: 'Súbory, zložka alebo .zip — max. 50 súborov, spolu 4 MB. Uloží sa do reports/ na GitHube a úloha sa označí ako hotová.',
    dropHere: 'Pretiahni sem súbory alebo zložku',
    chooseFile: 'Vybrať súbory',
    chooseFolder: 'Vybrať zložku',
    selectedFiles: 'Vybraných súborov: {count} · {size}',
    clearFiles: 'Zrušiť výber',
    submitReport: 'Nahrať report',
    uploading: 'Nahrávam…',
    thankYou: 'Ďakujeme, {name}! Tvoj output bol nahraný na GitHub a úloha je označená ako hotová.',
    uploadError: 'Nahranie zlyhalo. Skús to znova.',
    uploadNotConfigured: 'Nahrávanie ešte nie je nastavené (chýba GitHub token).',
    fileTooLarge: 'Príliš veľa dát (max. 50 súborov, spolu 4 MB).',
    badFileType: 'Tento typ súboru nie je povolený (spustiteľné súbory a skripty sú blokované).',
    submitted: 'Odovzdané',
    viewReport: 'Zobraziť report',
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
    low: 'Baja',
    output: 'Salida',
    copyPrompt: 'Copiar prompt para Codex',
    copied: '¡Copiado!',
    free: 'Libre',
    taken: 'Ocupada',
    claim: 'Tomar esta tarea',
    release: 'Liberar',
    yourName: 'Discord username',
    uploadTitle: 'Entregar informe',
    uploadHint: 'Archivos, una carpeta o un .zip — máx. 50 archivos, 4 MB en total. Se guarda en reports/ en GitHub y la tarea se marca como hecha.',
    dropHere: 'Arrastra aquí archivos o una carpeta',
    chooseFile: 'Elegir archivos',
    chooseFolder: 'Elegir carpeta',
    selectedFiles: '{count} archivo(s) seleccionado(s) · {size}',
    clearFiles: 'Borrar selección',
    submitReport: 'Subir informe',
    uploading: 'Subiendo…',
    thankYou: '¡Gracias, {name}! Tu resultado se subió a GitHub y la tarea está marcada como hecha.',
    uploadError: 'La subida falló. Inténtalo de nuevo.',
    uploadNotConfigured: 'La subida aún no está configurada (falta el token de GitHub).',
    fileTooLarge: 'Demasiados datos (máx. 50 archivos, 4 MB en total).',
    badFileType: 'Ese tipo de archivo no se acepta (ejecutables y scripts bloqueados).',
    submitted: 'Entregado',
    viewReport: 'Ver informe',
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
    low: 'Niedrig',
    output: 'Ergebnis',
    copyPrompt: 'Codex-Prompt kopieren',
    copied: 'Kopiert!',
    free: 'Frei',
    taken: 'Vergeben',
    claim: 'Aufgabe übernehmen',
    release: 'Freigeben',
    yourName: 'Discord username',
    uploadTitle: 'Bericht einreichen',
    uploadHint: 'Dateien, ein Ordner oder ein .zip — max. 50 Dateien, insgesamt 4 MB. Wird in reports/ auf GitHub gespeichert; die Aufgabe wird als erledigt markiert.',
    dropHere: 'Dateien oder Ordner hierher ziehen',
    chooseFile: 'Dateien wählen',
    chooseFolder: 'Ordner wählen',
    selectedFiles: '{count} Datei(en) ausgewählt · {size}',
    clearFiles: 'Auswahl löschen',
    submitReport: 'Bericht hochladen',
    uploading: 'Wird hochgeladen…',
    thankYou: 'Vielen Dank, {name}! Dein Ergebnis wurde auf GitHub hochgeladen und die Aufgabe ist als erledigt markiert.',
    uploadError: 'Upload fehlgeschlagen. Bitte erneut versuchen.',
    uploadNotConfigured: 'Upload ist noch nicht eingerichtet (GitHub-Token fehlt).',
    fileTooLarge: 'Zu viele Daten (max. 50 Dateien, insgesamt 4 MB).',
    badFileType: 'Dieser Dateityp wird nicht akzeptiert (ausführbare Dateien und Skripte sind blockiert).',
    submitted: 'Eingereicht',
    viewReport: 'Bericht ansehen',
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
    low: 'Basse',
    output: 'Sortie',
    copyPrompt: 'Copier le prompt Codex',
    copied: 'Copié !',
    free: 'Libre',
    taken: 'Prise',
    claim: 'Prendre cette tâche',
    release: 'Libérer',
    yourName: 'Discord username',
    uploadTitle: 'Remettre le rapport',
    uploadHint: 'Fichiers, un dossier ou un .zip — max 50 fichiers, 4 Mo au total. Enregistré dans reports/ sur GitHub ; la tâche est marquée comme terminée.',
    dropHere: 'Glissez-déposez des fichiers ou un dossier ici',
    chooseFile: 'Choisir des fichiers',
    chooseFolder: 'Choisir un dossier',
    selectedFiles: '{count} fichier(s) sélectionné(s) · {size}',
    clearFiles: 'Effacer la sélection',
    submitReport: 'Envoyer le rapport',
    uploading: 'Envoi…',
    thankYou: 'Merci, {name} ! Ton résultat a été envoyé sur GitHub et la tâche est marquée comme terminée.',
    uploadError: "L'envoi a échoué. Veuillez réessayer.",
    uploadNotConfigured: "L'envoi n'est pas encore configuré (token GitHub manquant).",
    fileTooLarge: 'Trop de données (max 50 fichiers, 4 Mo au total).',
    badFileType: "Ce type de fichier n'est pas accepté (exécutables et scripts bloqués).",
    submitted: 'Remis',
    viewReport: 'Voir le rapport',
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
    low: 'Baixa',
    output: 'Saída',
    copyPrompt: 'Copiar prompt do Codex',
    copied: 'Copiado!',
    free: 'Livre',
    taken: 'Ocupada',
    claim: 'Ficar com esta tarefa',
    release: 'Libertar',
    yourName: 'Discord username',
    uploadTitle: 'Entregar relatório',
    uploadHint: 'Ficheiros, uma pasta ou um .zip — máx. 50 ficheiros, 4 MB no total. Guardado em reports/ no GitHub e a tarefa fica marcada como concluída.',
    dropHere: 'Arrasta ficheiros ou uma pasta para aqui',
    chooseFile: 'Escolher ficheiros',
    chooseFolder: 'Escolher pasta',
    selectedFiles: '{count} ficheiro(s) selecionado(s) · {size}',
    clearFiles: 'Limpar seleção',
    submitReport: 'Enviar relatório',
    uploading: 'A enviar…',
    thankYou: 'Obrigado, {name}! O teu resultado foi enviado para o GitHub e a tarefa está marcada como concluída.',
    uploadError: 'O envio falhou. Tenta novamente.',
    uploadNotConfigured: 'O envio ainda não está configurado (falta o token do GitHub).',
    fileTooLarge: 'Demasiados dados (máx. 50 ficheiros, 4 MB no total).',
    badFileType: 'Esse tipo de ficheiro não é aceite (executáveis e scripts bloqueados).',
    submitted: 'Entregue',
    viewReport: 'Ver relatório',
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
    low: '低',
    output: '出力',
    copyPrompt: 'Codexプロンプトをコピー',
    copied: 'コピーしました！',
    free: '空き',
    taken: '担当中',
    claim: 'このタスクを担当する',
    release: '解放する',
    yourName: 'Discord username',
    uploadTitle: 'レポートを提出',
    uploadHint: 'ファイル、フォルダー、.zip — 最大50ファイル、合計4 MB。GitHubのreports/に保存され、タスクは完了としてマークされます。',
    dropHere: 'ファイルまたはフォルダーをここにドラッグ＆ドロップ',
    chooseFile: 'ファイルを選択',
    chooseFolder: 'フォルダーを選択',
    selectedFiles: '{count} ファイル選択済み · {size}',
    clearFiles: '選択をクリア',
    submitReport: 'レポートをアップロード',
    uploading: 'アップロード中…',
    thankYou: 'ありがとうございます、{name}さん！成果物はGitHubにアップロードされ、タスクは完了としてマークされました。',
    uploadError: 'アップロードに失敗しました。もう一度お試しください。',
    uploadNotConfigured: 'アップロードはまだ設定されていません（GitHubトークンがありません）。',
    fileTooLarge: 'データが多すぎます（最大50ファイル、合計4 MB）。',
    badFileType: 'そのファイル形式は受け付けられません（実行ファイルとスクリプトはブロックされます）。',
    submitted: '提出済み',
    viewReport: 'レポートを見る',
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
