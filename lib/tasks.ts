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
    id: "dhcp-network-reachability",
    number: "8.0",
    icon: "network",
    color: "#fb7185",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "DHCP Network Reachability",
    output: "DHCP_NETWORK_REACHABILITY.md",
    prompt: `CODEX TASK 8.0 — DHCP NETWORK REACHABILITY (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Prove or refute whether the DHCP/BOOTP parser with the confirmed one-byte out-of-bounds read (Phase 1, Task 1.0) can be reached through a real network input path on retail HOS 23.6.0. Trace the complete network input path to the parser: start at UDP socket creation and packet reception, then follow all dispatch functions and callsites to the parser. Verify each edge against the correct HOS 23.6.0 artifact. Identify packet filtering, interface restrictions and retail reachability. Do not infer missing call edges.

Phase 1 — Phase 1 evidence review

1. Read the Phase 1 report DHCP_FINAL_STATIC_ANALYSIS.md and record the exact parser function, artifact, firmware/build label and SHA-256 hash it identifies.
2. List what Phase 1 proved about the parser and what it explicitly left open about network reachability.
3. Do not silently substitute a different firmware version or binary.

Phase 2 — UDP socket and reception

1. Locate UDP socket creation and initialization for DHCP/BOOTP traffic (ports, bind address, interface selection).
2. Identify the receive handler, receive buffer, maximum datagram size and any truncation.
3. Document socket options, filtering and which interfaces or network states enable reception.

Phase 3 — Dispatch to the parser

1. Follow every dispatch function and callsite from the UDP receive handler to the DHCP parser, edge by edge.
2. For each edge record caller, callee, addresses, arguments passed (buffer, length) and the evidence for the edge.
3. Identify validation, length checks or message-type filtering performed before the parser is invoked.
4. Mark any edge that cannot be verified as UNKNOWN; do not infer missing call edges.

Phase 4 — Trigger conditions

1. Establish the exact conditions required to invoke the parser: network state, interface, packet type, ports, broadcast/unicast, client state machine stage.
2. Determine whether a remote sender on the same network segment can supply a packet that reaches the parser, and which fields remain externally controlled at that point.
3. Distinguish a theoretically possible state from a demonstrated reachable state.

Phase 5 — Retail vs development

1. Determine whether this receive path exists and is enabled in retail firmware, or only in development/debug configurations.
2. Look for configuration flags, build differences or dead code that would disable the path on retail.
3. Do not perform disruptive network tests against a retail console.

Phase 6 — Independent verification

1. Review the complete chain and actively search for counter-evidence: alternative handlers, early drops, unreachable branches.
2. Clearly label any host-side or synthetic test as synthetic; it does not prove retail behavior.

Required deliverable

Create exactly:

DHCP_NETWORK_REACHABILITY.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. UDP Socket and Reception Path
5. Dispatch Chain to the Parser
6. Packet Filtering and Trigger Conditions
7. Retail vs Development Configuration
8. Counter-Evidence and Alternative Explanations
9. Missing Artifacts
10. Unresolved Questions
11. Final Conclusion

Final verdict

Choose exactly one:

* REACHABLE
* NOT REACHABLE
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Prove whether the DHCP parser with the confirmed defect can be reached through a real network path.",
        checklist: [
          "Trace UDP socket creation and initialization",
          "Follow DHCP/BOOTP packet reception",
          "Map dispatch from the receive handler to the parser",
          "Establish the conditions that trigger the parser",
          "Compare retail and development configurations",
        ],
      },
      sk: {
        description: "Dokázať, či sa DHCP parser s potvrdeným defektom dá dosiahnuť cez reálnu sieťovú cestu.",
        checklist: [
          "Zmapovať vytvorenie a inicializáciu UDP socketu",
          "Sledovať prijímanie DHCP/BOOTP paketov",
          "Zmapovať dispatch od receive handlera k parseru",
          "Zistiť podmienky vyvolania parsera",
          "Porovnať retail a development konfiguráciu",
        ],
      },
      es: {
        description: "Demostrar si el analizador DHCP con el defecto confirmado es alcanzable por una ruta de red real.",
        checklist: [
          "Rastrear la creación e inicialización del socket UDP",
          "Seguir la recepción de paquetes DHCP/BOOTP",
          "Mapear el despacho desde el manejador de recepción al analizador",
          "Establecer las condiciones que activan el analizador",
          "Comparar las configuraciones retail y de desarrollo",
        ],
      },
      de: {
        description: "Nachweisen, ob der DHCP-Parser mit dem bestätigten Defekt über einen echten Netzwerkpfad erreichbar ist.",
        checklist: [
          "Erstellung und Initialisierung des UDP-Sockets nachvollziehen",
          "Empfang von DHCP/BOOTP-Paketen verfolgen",
          "Dispatch vom Receive-Handler zum Parser abbilden",
          "Bedingungen für den Parser-Aufruf feststellen",
          "Retail- und Development-Konfiguration vergleichen",
        ],
      },
      fr: {
        description: "Prouver si l'analyseur DHCP présentant le défaut confirmé est atteignable via un vrai chemin réseau.",
        checklist: [
          "Suivre la création et l'initialisation du socket UDP",
          "Suivre la réception des paquets DHCP/BOOTP",
          "Cartographier la répartition du gestionnaire de réception vers l'analyseur",
          "Établir les conditions de déclenchement de l'analyseur",
          "Comparer les configurations retail et développement",
        ],
      },
      pt: {
        description: "Provar se o analisador DHCP com o defeito confirmado é alcançável por um caminho de rede real.",
        checklist: [
          "Rastrear a criação e inicialização do socket UDP",
          "Seguir a receção de pacotes DHCP/BOOTP",
          "Mapear o despacho do handler de receção para o analisador",
          "Estabelecer as condições que acionam o analisador",
          "Comparar as configurações retail e de desenvolvimento",
        ],
      },
      ja: {
        description: "確認済み欠陥を持つDHCPパーサーが実際のネットワーク経路から到達可能か証明する。",
        checklist: [
          "UDPソケットの作成と初期化を追跡する",
          "DHCP/BOOTPパケットの受信を追う",
          "受信ハンドラーからパーサーへのディスパッチを把握する",
          "パーサーが呼ばれる条件を特定する",
          "リテールと開発構成を比較する",
        ],
      },
    },
  },
  {
    id: "dhcp-allocation-bounds",
    number: "9.0",
    icon: "network",
    color: "#f43f5e",
    priority: "high",
    status: 'active',
    assignee: null,
    title: "DHCP Allocation Bounds",
    output: "DHCP_ALLOCATION_BOUNDS.md",
    prompt: `CODEX TASK 9.0 — DHCP ALLOCATION BOUNDS (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Determine whether the confirmed one-byte DHCP read beyond the declared packet boundary (Phase 1, Task 1.0) also crosses the physical boundary of the allocated memory. Perform a focused allocation and memory-bounds audit: trace the packet buffer from allocation through reception, copying and parsing. Establish the exact allocation capacity, packet length semantics, pointer arithmetic and lifetime. Verify all conclusions against the target binary. Do not assume allocation size from packet length.

Phase 1 — Phase 1 evidence review

1. Read DHCP_FINAL_STATIC_ANALYSIS.md and record the exact read site, buffer, artifact and SHA-256 hash.
2. Record the minimal triggering case from Phase 1 (declared length, option layout) without assuming it is complete.

Phase 2 — Allocation site

1. Identify the allocation function, requested size, alignment, allocator and memory pool for the packet buffer.
2. Determine whether the size is fixed, derived from the datagram length, or rounded up by the allocator.
3. Document allocation failure handling and any size caps.

Phase 3 — Reception and copying

1. Trace how the received datagram is copied into the buffer: source, destination offset, copy length and length transformations.
2. Establish the relationship between packet length, declared length fields and allocation capacity at parse time.
3. Identify any reallocation, sub-buffering or pointer offset that shifts the effective boundary.

Phase 4 — Bounds arithmetic

1. Reconstruct index and offset calculations at the confirmed read site with instruction-level evidence.
2. Compare the read address against both the declared packet end and the physical allocation end for the minimal case and for boundary variants.
3. Check integer conversion, signedness and rounding that could change either boundary.

Phase 5 — Lifetime and ownership

1. Establish buffer lifetime and ownership from allocation to free, including error paths.
2. Determine whether adjacent memory is allocator metadata, another object, or unmapped, where evidence supports it.
3. Do not infer exploitable impact from a physical out-of-bounds read alone.

Phase 6 — Independent verification

1. Actively search for counter-evidence: larger allocations, guard regions, earlier length clamping.
2. Label any synthetic host-side test as synthetic; it does not prove firmware behavior.

Required deliverable

Create exactly:

DHCP_ALLOCATION_BOUNDS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. Allocation Site and Capacity
5. Reception, Copying and Length Semantics
6. Bounds Arithmetic at the Read Site
7. Lifetime and Ownership
8. Counter-Evidence and Alternative Explanations
9. Missing Artifacts
10. Unresolved Questions
11. Final Conclusion

Final verdict

Choose exactly one:

* PHYSICAL_OOB_CONFIRMED
* WITHIN_ALLOCATION
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Determine whether the DHCP read also crosses the physical boundary of the allocated buffer.",
        checklist: [
          "Identify the allocation function and buffer size",
          "Relate packet length to allocation size",
          "Trace packet copying and length changes",
          "Establish buffer lifetime and ownership",
          "Decide logical vs physical out-of-bounds read",
        ],
      },
      sk: {
        description: "Zistiť, či DHCP čítanie prekračuje aj fyzickú hranicu alokovanej pamäte.",
        checklist: [
          "Identifikovať alokačnú funkciu a veľkosť bufferu",
          "Porovnať packet length a allocation size",
          "Sledovať kopírovanie paketu a zmeny dĺžky",
          "Zistiť životnosť bufferu a vlastníctvo pamäte",
          "Rozlíšiť logický a fyzický OOB read",
        ],
      },
      es: {
        description: "Determinar si la lectura DHCP también cruza el límite físico de la memoria asignada.",
        checklist: [
          "Identificar la función de asignación y el tamaño del búfer",
          "Relacionar la longitud del paquete con el tamaño asignado",
          "Rastrear la copia del paquete y los cambios de longitud",
          "Establecer la vida útil y la propiedad del búfer",
          "Distinguir lectura fuera de límites lógica y física",
        ],
      },
      de: {
        description: "Feststellen, ob das DHCP-Lesen auch die physische Grenze des allokierten Speichers überschreitet.",
        checklist: [
          "Allokationsfunktion und Puffergröße identifizieren",
          "Paketlänge und Allokationsgröße in Beziehung setzen",
          "Paketkopie und Längenänderungen nachvollziehen",
          "Lebensdauer und Eigentum des Puffers feststellen",
          "Logischen und physischen OOB-Read unterscheiden",
        ],
      },
      fr: {
        description: "Déterminer si la lecture DHCP franchit aussi la limite physique de la mémoire allouée.",
        checklist: [
          "Identifier la fonction d'allocation et la taille du tampon",
          "Relier la longueur du paquet à la taille allouée",
          "Suivre la copie du paquet et les changements de longueur",
          "Établir la durée de vie et la propriété du tampon",
          "Distinguer lecture hors limites logique et physique",
        ],
      },
      pt: {
        description: "Determinar se a leitura DHCP também cruza o limite físico da memória alocada.",
        checklist: [
          "Identificar a função de alocação e o tamanho do buffer",
          "Relacionar o comprimento do pacote com o tamanho alocado",
          "Rastrear a cópia do pacote e alterações de comprimento",
          "Estabelecer a vida útil e a propriedade do buffer",
          "Distinguir leitura fora dos limites lógica e física",
        ],
      },
      ja: {
        description: "DHCPの読み取りが確保済みメモリの物理境界も越えるか判定する。",
        checklist: [
          "確保関数とバッファサイズを特定する",
          "パケット長と確保サイズの関係を調べる",
          "パケットコピーと長さの変化を追う",
          "バッファの寿命と所有権を特定する",
          "論理的OOBと物理的OOBを区別する",
        ],
      },
    },
  },
  {
    id: "cert-blocklist-callback-resolution",
    number: "10.0",
    icon: "certificate",
    color: "#4ade80",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "Certificate Blocklist Callback Resolution",
    output: "CERT_BLOCKLIST_CALLBACK_RESOLUTION.md",
    prompt: `CODEX TASK 10.0 — CERTIFICATE BLOCKLIST CALLBACK RESOLUTION (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Resolve the callback-address anomaly (+0x80 offset) documented in Phase 1 (Task 3.0) and confirm the real behavior of the certificate blocklist matcher. Reconstruct the exact registration, relocation, thunk and callback target relationships. Verify whether the registered address points to a valid function entry or an interior instruction location. Trace the callback into the TLS verification path and distinguish confirmed behavior from assumptions. Include the serial: null matching semantics only where supported by the actual call chain.

Phase 1 — Phase 1 evidence review

1. Read CERT_BLOCKLIST_MATCHING_ANALYSIS.md and record the exact callback registration site, the +0x80 anomaly, artifact and SHA-256 hash.
2. List which matcher semantics Phase 1 proved at matcher level and which depend on the unresolved callback.

Phase 2 — Registration site

1. Identify the exact registration instruction(s), the value stored, and how it is computed (relocation, addend, base register).
2. Determine the containing function, its entry address and the offset of the stored value from any known function entry.

Phase 3 — Thunk, wrapper or entry

1. Determine whether the target is a thunk, a wrapper, a function entry, or an interior instruction location.
2. Disassemble around the target and the nominal entry; compare prologues, stack setup and argument handling.
3. Check for alternative explanations: alignment padding, literal pools, jump tables, merged functions, analysis-tool artifacts.

Phase 4 — Call chain to TLS verification

1. Trace the callback invocation chain into TLS certificate verification, edge by edge with addresses.
2. Establish arguments passed to the matcher in the real call context (issuer, serial, chain position).
3. Determine the real behavior for serial: null entries in that context, only where the chain supports it.

Phase 5 — Impact assessment

1. Assess what happens if the callback target is wrong: crash, skipped check, wrong matcher, or no effect.
2. Do not infer a TLS bypass from an address anomaly alone.

Phase 6 — Independent verification

1. Search for counter-evidence in other registrations using the same pattern.
2. Label synthetic tests as synthetic; they do not prove live TLS behavior.

Required deliverable

Create exactly:

CERT_BLOCKLIST_CALLBACK_RESOLUTION.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. Callback Registration Site
5. Thunk / Wrapper / Entry Analysis
6. Call Chain to TLS Verification
7. serial: null Semantics in Context
8. Counter-Evidence and Alternative Explanations
9. Missing Artifacts
10. Unresolved Questions
11. Final Conclusion

Final verdict

Choose exactly one:

* CALLBACK_VALIDATED
* CALLBACK_MISMATCH
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Resolve the +0x80 callback-address anomaly and confirm the blocklist matcher's real behavior.",
        checklist: [
          "Pin down the exact callback registration address",
          "Identify the function the callback really points to",
          "Distinguish thunk, wrapper and function entry",
          "Trace the call chain to TLS verification",
          "Check serial: null behavior in the real call context",
        ],
      },
      sk: {
        description: "Vyriešiť anomáliu callback adresy s offsetom +0x80 a potvrdiť skutočné správanie matcheru.",
        checklist: [
          "Určiť presnú adresu callback registrácie",
          "Identifikovať funkciu, na ktorú callback skutočne ukazuje",
          "Rozlíšiť thunk, wrapper a vstup funkcie",
          "Zmapovať call chain až po TLS verification",
          "Overiť správanie pri serial: null v reálnom kontexte",
        ],
      },
      es: {
        description: "Resolver la anomalía de la dirección del callback (+0x80) y confirmar el comportamiento real del matcher.",
        checklist: [
          "Determinar la dirección exacta de registro del callback",
          "Identificar la función a la que realmente apunta",
          "Distinguir thunk, wrapper y entrada de función",
          "Trazar la cadena de llamadas hasta la verificación TLS",
          "Comprobar el comportamiento con serial: null en contexto real",
        ],
      },
      de: {
        description: "Die Callback-Adressanomalie (+0x80) auflösen und das echte Verhalten des Matchers bestätigen.",
        checklist: [
          "Exakte Adresse der Callback-Registrierung bestimmen",
          "Funktion identifizieren, auf die der Callback wirklich zeigt",
          "Thunk, Wrapper und Funktionseinstieg unterscheiden",
          "Call-Chain bis zur TLS-Verifizierung nachvollziehen",
          "Verhalten bei serial: null im echten Kontext prüfen",
        ],
      },
      fr: {
        description: "Résoudre l'anomalie d'adresse du callback (+0x80) et confirmer le comportement réel du matcher.",
        checklist: [
          "Déterminer l'adresse exacte d'enregistrement du callback",
          "Identifier la fonction réellement visée",
          "Distinguer thunk, wrapper et entrée de fonction",
          "Suivre la chaîne d'appels jusqu'à la vérification TLS",
          "Vérifier le comportement serial: null en contexte réel",
        ],
      },
      pt: {
        description: "Resolver a anomalia do endereço do callback (+0x80) e confirmar o comportamento real do matcher.",
        checklist: [
          "Determinar o endereço exato de registo do callback",
          "Identificar a função para a qual o callback realmente aponta",
          "Distinguir thunk, wrapper e entrada de função",
          "Rastrear a cadeia de chamadas até à verificação TLS",
          "Verificar o comportamento serial: null em contexto real",
        ],
      },
      ja: {
        description: "+0x80コールバックアドレス異常を解明し、matcherの実際の動作を確認する。",
        checklist: [
          "コールバック登録の正確なアドレスを特定する",
          "コールバックが実際に指す関数を特定する",
          "thunk、wrapper、関数エントリを区別する",
          "TLS検証までのコールチェーンを追う",
          "実コンテキストでのserial: nullの動作を確認する",
        ],
      },
    },
  },
  {
    id: "peer-wkc-lifecycle-ownership",
    number: "11.0",
    icon: "layers",
    color: "#5eead4",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "Peer_WKC Lifecycle and Ownership",
    output: "PEER_WKC_LIFECYCLE_OWNERSHIP.md",
    prompt: `CODEX TASK 11.0 — PEER_WKC LIFECYCLE AND OWNERSHIP (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Reconstruct the Peer_WKC provider and callback-table lifecycle and ownership during initialization and teardown. Identify the implementation behind the indirect registration helper, determine whether callback tables are copied or borrowed, and trace ownership of associated context objects. Follow initialization, registration, replacement, deregistration and teardown across applet boundaries. Inspect synchronization and in-flight calls during replacement. Do not claim a race or use-after-free without a complete lifetime and concurrency proof.

Phase 1 — Phase 1 evidence review

1. Read PEER_WKC_PROVIDER_LIFECYCLE.md and record the global callback table, registration helper and open questions, with artifact and SHA-256 hash.
2. Do not reopen the refuted async race from earlier research without new evidence.

Phase 2 — Registration helper implementation

1. Identify the implementation behind the indirect registration helper and all its callers.
2. Determine whether callback tables are copied, referenced or borrowed, and who owns the storage.

Phase 3 — Context ownership

1. Trace ownership and lifetime of context objects associated with each callback table.
2. Identify allocation, reference counting (if any) and freeing on replacement or deregistration.

Phase 4 — Initialization and teardown

1. Follow applet initialization, provider registration, replacement, deregistration and teardown in order.
2. Establish what happens to in-flight calls during replacement and teardown.

Phase 5 — Synchronization

1. Identify locks, atomic operations or thread confinement protecting table swaps.
2. Determine which threads can invoke callbacks concurrently with replacement.
3. Do not claim a race or use-after-free without a complete lifetime and concurrency proof.

Phase 6 — Independent verification

1. Search for counter-evidence: defensive copies, quiescing, single-threaded guarantees.
2. Label synthetic tests as synthetic.

Required deliverable

Create exactly:

PEER_WKC_LIFECYCLE_OWNERSHIP.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. Registration Helper Implementation
5. Callback Table Copying and Ownership
6. Context Object Lifetime
7. Initialization, Replacement and Teardown
8. Synchronization and In-Flight Calls
9. Counter-Evidence and Alternative Explanations
10. Missing Artifacts
11. Unresolved Questions
12. Final Conclusion

Final verdict

Choose exactly one:

* SAFE_OWNERSHIP
* OWNERSHIP_DEFECT
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Reconstruct ownership of Peer_WKC callback tables and objects across init and teardown.",
        checklist: [
          "Find the registration helper implementation",
          "Check whether callback tables are copied",
          "Trace context ownership and lifetime",
          "Follow applet init and teardown",
          "Inspect synchronization during callback replacement",
        ],
      },
      sk: {
        description: "Zrekonštruovať vlastníctvo callback tabuliek a objektov počas inicializácie a teardownu.",
        checklist: [
          "Nájsť implementáciu registračného helpera",
          "Overiť kopírovanie callback tabuliek",
          "Zmapovať vlastníctvo a životnosť kontextov",
          "Sledovať inicializáciu a ukončenie appletu",
          "Preskúmať synchronizáciu pri výmene callbackov",
        ],
      },
      es: {
        description: "Reconstruir la propiedad de las tablas de callbacks y objetos Peer_WKC en init y teardown.",
        checklist: [
          "Encontrar la implementación del helper de registro",
          "Comprobar si las tablas de callbacks se copian",
          "Rastrear propiedad y vida útil de los contextos",
          "Seguir la inicialización y el cierre del applet",
          "Inspeccionar la sincronización al reemplazar callbacks",
        ],
      },
      de: {
        description: "Eigentum an Peer_WKC-Callback-Tabellen und Objekten über Init und Teardown rekonstruieren.",
        checklist: [
          "Implementierung des Registrierungs-Helpers finden",
          "Prüfen, ob Callback-Tabellen kopiert werden",
          "Eigentum und Lebensdauer der Kontexte nachvollziehen",
          "Applet-Init und Teardown verfolgen",
          "Synchronisation beim Callback-Austausch prüfen",
        ],
      },
      fr: {
        description: "Reconstruire la propriété des tables de callbacks et objets Peer_WKC entre init et teardown.",
        checklist: [
          "Trouver l'implémentation du helper d'enregistrement",
          "Vérifier si les tables de callbacks sont copiées",
          "Suivre propriété et durée de vie des contextes",
          "Suivre l'initialisation et l'arrêt de l'applet",
          "Inspecter la synchronisation lors du remplacement",
        ],
      },
      pt: {
        description: "Reconstruir a propriedade das tabelas de callbacks e objetos Peer_WKC entre init e teardown.",
        checklist: [
          "Encontrar a implementação do helper de registo",
          "Verificar se as tabelas de callbacks são copiadas",
          "Rastrear propriedade e vida útil dos contextos",
          "Seguir a inicialização e o encerramento do applet",
          "Inspecionar a sincronização na substituição de callbacks",
        ],
      },
      ja: {
        description: "初期化からteardownまでのPeer_WKCコールバックテーブルとオブジェクトの所有権を再構成する。",
        checklist: [
          "登録helperの実装を見つける",
          "コールバックテーブルがコピーされるか確認する",
          "コンテキストの所有権と寿命を追う",
          "アプレットの初期化と終了を追う",
          "コールバック交換時の同期を調べる",
        ],
      },
    },
  },
  {
    id: "ipc-command-auth-mapping",
    number: "12.0",
    icon: "ipc",
    color: "#7dd3fc",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "IPC Command and Authorization Mapping",
    output: "IPC_COMMAND_AUTH_MAPPING.md",
    prompt: `CODEX TASK 12.0 — IPC COMMAND AND AUTHORIZATION MAPPING (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Move from service lists to real IPC command IDs, handlers and authorization checks for the systemWeb and openWeb services. Use available server binaries, IPC definitions and dispatch metadata to identify command IDs, handlers, payload layouts, validation and authorization checks. Trace client requests to server-side enforcement. Explicitly distinguish service ACL visibility from permission to execute individual commands. Do not infer command IDs from argument values or wrapper names.

Phase 1 — Phase 1 evidence review

1. Read IPC_COMMAND_AND_AUTH_AUDIT.md and record the mapped ACLs (systemWeb, openWeb), missing server binaries and open questions, with artifacts and SHA-256 hashes.

Phase 2 — Server binaries and dispatch

1. Inventory available IPC server binaries and IPC definitions; record provenance and hashes.
2. Locate dispatch tables and map command IDs to handler functions with address-level evidence.

Phase 3 — Payload formats and validation

1. Reconstruct payload layouts, buffer descriptors and length validation per command where evidence supports it.
2. Identify commands accepting externally influenced buffers, handles or paths.

Phase 4 — Authorization enforcement

1. Trace each command to its server-side authorization check (ACL, process identity, capability).
2. Distinguish service ACL visibility from permission to execute individual commands.
3. Compare systemWeb and openWeb exposure command by command.

Phase 5 — Defect analysis

1. Identify commands reachable without the intended authorization, or with weaker checks than siblings.
2. Do not infer command IDs from argument values or wrapper names; every ID needs dispatch evidence.

Phase 6 — Independent verification

1. Search for counter-evidence: checks in shared prologues, transport-level enforcement, dead handlers.
2. Label synthetic tests as synthetic.

Required deliverable

Create exactly:

IPC_COMMAND_AUTH_MAPPING.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. Server Binaries and Dispatch Tables
5. Command ID and Handler Map
6. Payload Formats and Validation
7. Authorization Enforcement
8. systemWeb vs openWeb Comparison
9. Counter-Evidence and Alternative Explanations
10. Missing Artifacts
11. Unresolved Questions
12. Final Conclusion

Final verdict

Choose exactly one:

* AUTHORIZATION_VERIFIED
* AUTHORIZATION_DEFECT
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Map real IPC command IDs, handlers and authorization checks for systemWeb and openWeb.",
        checklist: [
          "Inventory available IPC server binaries",
          "Map command IDs and dispatch tables",
          "Reconstruct payload formats and validation",
          "Trace ACL and server-side authorization",
          "Compare systemWeb and openWeb",
        ],
      },
      sk: {
        description: "Prejsť od zoznamov služieb k skutočným IPC command ID, handlerom a autorizačným kontrolám.",
        checklist: [
          "Zmapovať dostupné IPC server binárky",
          "Zmapovať command ID a dispatch tabuľky",
          "Zrekonštruovať formáty payloadov a validáciu",
          "Sledovať ACL a server-side autorizáciu",
          "Porovnať systemWeb a openWeb",
        ],
      },
      es: {
        description: "Pasar de las listas de servicios a command IDs, handlers y controles de autorización IPC reales.",
        checklist: [
          "Inventariar los binarios de servidor IPC disponibles",
          "Mapear command IDs y tablas de despacho",
          "Reconstruir formatos de payload y validación",
          "Rastrear ACL y autorización en el servidor",
          "Comparar systemWeb y openWeb",
        ],
      },
      de: {
        description: "Von Servicelisten zu echten IPC-Command-IDs, Handlern und Autorisierungsprüfungen.",
        checklist: [
          "Verfügbare IPC-Server-Binaries inventarisieren",
          "Command-IDs und Dispatch-Tabellen abbilden",
          "Payload-Formate und Validierung rekonstruieren",
          "ACL und serverseitige Autorisierung nachvollziehen",
          "systemWeb und openWeb vergleichen",
        ],
      },
      fr: {
        description: "Passer des listes de services aux vrais command IDs, handlers et contrôles d'autorisation IPC.",
        checklist: [
          "Inventorier les binaires serveur IPC disponibles",
          "Cartographier command IDs et tables de dispatch",
          "Reconstruire formats de payload et validation",
          "Suivre ACL et autorisation côté serveur",
          "Comparer systemWeb et openWeb",
        ],
      },
      pt: {
        description: "Passar das listas de serviços para command IDs, handlers e controlos de autorização IPC reais.",
        checklist: [
          "Inventariar os binários de servidor IPC disponíveis",
          "Mapear command IDs e tabelas de dispatch",
          "Reconstruir formatos de payload e validação",
          "Rastrear ACL e autorização no servidor",
          "Comparar systemWeb e openWeb",
        ],
      },
      ja: {
        description: "サービス一覧から実際のIPCコマンドID、ハンドラー、認可チェックへ進む。",
        checklist: [
          "利用可能なIPCサーバーバイナリを棚卸しする",
          "コマンドIDとディスパッチテーブルを把握する",
          "ペイロード形式と検証を再構成する",
          "ACLとサーバー側認可を追う",
          "systemWebとopenWebを比較する",
        ],
      },
    },
  },
  {
    id: "nfc-nfp-input-reachability",
    number: "13.0",
    icon: "nfc",
    color: "#c4b5fd",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "NFC/NFP Input Provenance",
    output: "NFC_NFP_INPUT_REACHABILITY.md",
    prompt: `CODEX TASK 13.0 — NFC/NFP INPUT PROVENANCE (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Prove the provenance of external NFC/NFP data up to the concrete parser and copy operations identified in Phase 1 (Task 6.0). Trace input provenance from the available RF/tag and IPC entry points to the two copy paths. Identify the actual command handlers, external data sources, argument transformations, length validation and buffer ownership. Verify whether the paths are reachable in retail firmware and distinguish them from development-only interfaces. Do not treat declared service ACLs as proof of command reachability.

Phase 1 — Phase 1 evidence review

1. Read NFC_NFP_INPUT_PROVENANCE.md and record the two copy paths, copy guards, artifacts and SHA-256 hashes, and the missing input linkage.

Phase 2 — RF/tag entry points

1. Identify the RF/tag input path: driver or service entry, tag data format and maximum sizes.
2. Establish which tag fields are attacker-controlled with a crafted tag or emulator.

Phase 3 — IPC command handlers

1. Identify NFC/NFP IPC commands and their handlers with dispatch evidence.
2. Trace argument transformations from IPC payloads to the parser/copy call sites.

Phase 4 — Lengths and bounds

1. Reconstruct length validation and buffer ownership along the whole chain.
2. Connect the external data to the two copy wrapper paths from Phase 1, edge by edge.

Phase 5 — Retail vs development

1. Verify whether these paths are reachable in retail firmware or only development interfaces.
2. Do not treat declared service ACLs as proof of command reachability.

Phase 6 — Independent verification

1. Search for counter-evidence: sanitizing layers, fixed-size staging buffers, dead commands.
2. Label synthetic tests as synthetic; no disruptive tests on retail hardware.

Required deliverable

Create exactly:

NFC_NFP_INPUT_REACHABILITY.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. RF/Tag Entry Points
5. IPC Command Handlers
6. Data Transformations, Lengths and Bounds
7. Linkage to the Phase 1 Copy Paths
8. Retail vs Development Reachability
9. Counter-Evidence and Alternative Explanations
10. Missing Artifacts
11. Unresolved Questions
12. Final Conclusion

Final verdict

Choose exactly one:

* EXTERNAL_INPUT_CONFIRMED
* INPUT_NOT_REACHABLE
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Prove the provenance of external NFC/NFP data up to the parser and copy operations.",
        checklist: [
          "Trace the RF/tag input path",
          "Map NFC/NFP IPC commands and handlers",
          "Reconstruct length handling and bounds",
          "Compare retail and development implementations",
          "Link inputs to the known copy wrappers",
        ],
      },
      sk: {
        description: "Preukázať pôvod externých NFC/NFP dát až po konkrétne parser a copy operácie.",
        checklist: [
          "Zmapovať RF/tag vstupnú cestu",
          "Zmapovať NFC/NFP IPC commandy a handlery",
          "Zrekonštruovať spracovanie dĺžok a hraníc",
          "Porovnať retail a development implementáciu",
          "Prepojiť vstupy na známe copy wrappery",
        ],
      },
      es: {
        description: "Demostrar el origen de los datos externos NFC/NFP hasta el parser y las operaciones de copia.",
        checklist: [
          "Rastrear la ruta de entrada RF/tag",
          "Mapear comandos IPC NFC/NFP y handlers",
          "Reconstruir el manejo de longitudes y límites",
          "Comparar implementaciones retail y de desarrollo",
          "Conectar las entradas con los wrappers de copia conocidos",
        ],
      },
      de: {
        description: "Herkunft externer NFC/NFP-Daten bis zu Parser und Copy-Operationen nachweisen.",
        checklist: [
          "RF/Tag-Eingangspfad nachvollziehen",
          "NFC/NFP-IPC-Commands und Handler abbilden",
          "Längenbehandlung und Grenzen rekonstruieren",
          "Retail- und Development-Implementierung vergleichen",
          "Eingaben mit den bekannten Copy-Wrappern verbinden",
        ],
      },
      fr: {
        description: "Prouver la provenance des données externes NFC/NFP jusqu'au parser et aux copies.",
        checklist: [
          "Suivre le chemin d'entrée RF/tag",
          "Cartographier commandes IPC NFC/NFP et handlers",
          "Reconstruire la gestion des longueurs et limites",
          "Comparer implémentations retail et développement",
          "Relier les entrées aux wrappers de copie connus",
        ],
      },
      pt: {
        description: "Provar a origem dos dados externos NFC/NFP até ao parser e às operações de cópia.",
        checklist: [
          "Rastrear o caminho de entrada RF/tag",
          "Mapear comandos IPC NFC/NFP e handlers",
          "Reconstruir o tratamento de comprimentos e limites",
          "Comparar implementações retail e de desenvolvimento",
          "Ligar as entradas aos wrappers de cópia conhecidos",
        ],
      },
      ja: {
        description: "外部NFC/NFPデータの出所をパーサーとコピー操作まで証明する。",
        checklist: [
          "RF/タグ入力経路を追う",
          "NFC/NFP IPCコマンドとハンドラーを把握する",
          "長さ処理と境界を再構成する",
          "リテールと開発実装を比較する",
          "入力を既知のコピーwrapperに接続する",
        ],
      },
    },
  },
  {
    id: "i18n-encoder-state-invariants",
    number: "14.0",
    icon: "i18n",
    color: "#f0abfc",
    priority: "medium",
    status: 'active',
    assignee: null,
    title: "I18N Encoder State Invariants",
    output: "I18N_ENCODER_STATE_INVARIANTS.md",
    prompt: `CODEX TASK 14.0 — I18N ENCODER STATE INVARIANTS (PHASE 2)

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS. This is a Phase 2 follow-up task building on the Phase 1 reports already submitted to the project repository (reports/). Do not assume the Phase 1 conclusions are correct; verify what you rely on.

Objective

Determine the meaning of the 64-byte I18N encoder state and whether its unchecked copying violates security invariants. Analyze the state copied by wkcI18NSaveEncodeStatePeer and wkcI18NRestoreEncodeStatePeer within the 0x84-byte encoder context. Reconstruct the context layout, identify field meanings where supported, inspect all callsites and determine whether save and restore operate on compatible object instances. Trace whether web-controlled input can influence the restored state. Identify required invariants and validation. Do not label the absence of validation as a vulnerability without demonstrating a violated invariant and a security-relevant consequence.

Phase 1 — Phase 1 evidence review

1. Read I18N_STATE_ANALYSIS.md and record the save/restore functions, context size, callsites, artifacts and SHA-256 hashes, and what Phase 1 left unproven.

Phase 2 — Context layout

1. Reconstruct the 0x84-byte encoder context layout field by field, especially +0x04 to +0x83.
2. For each field record offset, size, meaning where supported, valid ranges and evidence label.

Phase 3 — Callsite object identity

1. Inspect all save/restore callsites and determine whether they operate on compatible object instances and encodings.
2. Establish who allocates, owns and frees the state blob and its lifetime.

Phase 4 — Input provenance

1. Trace the origin and checking of input data that ends up in the saved state.
2. Determine whether web content can influence the restored state, directly or via encoder selection and timing.

Phase 5 — Invariants and validation

1. Identify the invariants the state must satisfy and the validation performed on restore.
2. Assess consequences of inconsistent state: out-of-bounds access, state confusion, incorrect decoding.
3. Do not label missing validation a vulnerability without a violated invariant and security-relevant consequence.

Phase 6 — Independent verification

1. Search for counter-evidence: opaque state by design, same-instance guarantees, reset on mismatch.
2. Label synthetic tests as synthetic.

Required deliverable

Create exactly:

I18N_ENCODER_STATE_INVARIANTS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Phase 1 Findings Relied Upon
4. Encoder Context Layout (0x84 bytes)
5. State Field Table (+0x04 to +0x83)
6. Callsite Object Identity
7. Input Provenance and Web Influence
8. Invariants, Validation and Consequences
9. Counter-Evidence and Alternative Explanations
10. Missing Artifacts
11. Unresolved Questions
12. Final Conclusion

Final verdict

Choose exactly one:

* INVARIANTS_VALIDATED
* STATE_DEFECT
* UNKNOWN

Common rules for all Phase 2 tasks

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
        description: "Determine the meaning of the 64-byte encoder state and whether unchecked copying breaks invariants.",
        checklist: [
          "Reconstruct the 0x84-byte encoder context layout",
          "Identify fields +0x04 to +0x83",
          "Check object identity at the callsites",
          "Trace input origin and checking",
          "Test whether web content can influence restored state",
        ],
      },
      sk: {
        description: "Zistiť význam 64-bajtového encoder stavu a či jeho nekontrolované kopírovanie porušuje invarianty.",
        checklist: [
          "Zrekonštruovať layout 0x84-bajtového encoder kontextu",
          "Identifikovať polia +0x04 až +0x83",
          "Overiť identitu objektov na callsites",
          "Zmapovať pôvod a kontrolu vstupných dát",
          "Overiť, či webový obsah ovplyvní obnovovaný stav",
        ],
      },
      es: {
        description: "Determinar el significado del estado del codificador de 64 bytes y si su copia sin control rompe invariantes.",
        checklist: [
          "Reconstruir el layout del contexto de 0x84 bytes",
          "Identificar los campos +0x04 a +0x83",
          "Comprobar la identidad de objetos en los callsites",
          "Rastrear el origen y control de los datos de entrada",
          "Comprobar si el contenido web influye en el estado restaurado",
        ],
      },
      de: {
        description: "Bedeutung des 64-Byte-Encoder-Zustands und ob unkontrolliertes Kopieren Invarianten verletzt.",
        checklist: [
          "Layout des 0x84-Byte-Encoder-Kontexts rekonstruieren",
          "Felder +0x04 bis +0x83 identifizieren",
          "Objektidentität an den Callsites prüfen",
          "Herkunft und Prüfung der Eingabedaten nachvollziehen",
          "Prüfen, ob Webinhalte den wiederhergestellten Zustand beeinflussen",
        ],
      },
      fr: {
        description: "Déterminer le sens de l'état d'encodeur de 64 octets et si sa copie non contrôlée viole des invariants.",
        checklist: [
          "Reconstruire le layout du contexte de 0x84 octets",
          "Identifier les champs +0x04 à +0x83",
          "Vérifier l'identité des objets aux callsites",
          "Suivre l'origine et le contrôle des données d'entrée",
          "Vérifier si le contenu web influence l'état restauré",
        ],
      },
      pt: {
        description: "Determinar o significado do estado do codificador de 64 bytes e se a cópia sem controlo viola invariantes.",
        checklist: [
          "Reconstruir o layout do contexto de 0x84 bytes",
          "Identificar os campos +0x04 a +0x83",
          "Verificar a identidade dos objetos nos callsites",
          "Rastrear a origem e o controlo dos dados de entrada",
          "Verificar se o conteúdo web influencia o estado restaurado",
        ],
      },
      ja: {
        description: "64バイトのエンコーダー状態の意味と、無検証コピーが不変条件を破るか判定する。",
        checklist: [
          "0x84バイトのエンコーダーコンテキスト配置を再構成する",
          "+0x04から+0x83のフィールドを特定する",
          "callsiteでのオブジェクト同一性を確認する",
          "入力データの出所と検査を追う",
          "Webコンテンツが復元状態に影響するか確認する",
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
