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
    id: 'dhcp-vulnerability',
    number: '1.0',
    icon: 'network',
    color: '#ff3b57',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'DHCP Vulnerability',
    output: 'DHCP_FINAL_STATIC_ANALYSIS.md',
    prompt: `CODEX TASK 1.0 — DHCP VULNERABILITY: FINAL STATIC ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Perform a complete, evidence-driven static investigation of the previously reported one-byte out-of-bounds read in the DHCP option/message-type parsing path associated with HOS 23.6.0.

Your goal is to independently establish whether the suspected defect exists, identify its exact cause, determine whether externally influenced input can reach it, and assess its potential security relevance.

Do not assume the previous report is correct.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing DHCP-related reports, notes, scripts, evidence files and binary-analysis outputs.
2. Identify the original source of the suspected finding.
3. Record the exact target artifact, firmware/build label, file path and SHA-256 hash.
4. Identify missing artifacts or inconsistencies between reports.
5. Do not silently substitute a different firmware version or binary.

Phase 2 — Parser identification

1. Locate the DHCP packet and option parsing implementation.
2. Identify relevant functions, callers, callees and dispatch paths.
3. Determine how packet length, option length, message type and parser state are represented.
4. Identify the exact buffer from which the suspected byte is read.
5. Document relevant instructions, function addresses and cross-references.

Phase 3 — Bounds verification

Reconstruct the relevant memory-access logic.

Determine:

* Actual buffer allocation and capacity.
* Current buffer length.
* Index and offset calculations.
* Read width and signedness.
* Length checks performed before the read.
* Whether integer conversion or arithmetic can affect the bounds.
* Whether any earlier validation makes the suspected condition impossible.

Provide an instruction-level explanation proving or refuting the out-of-bounds read.

Phase 4 — Input provenance and reachability

Trace the relevant data from the network-facing DHCP input boundary to the suspected parser operation.

Establish:

1. Which input fields are externally controlled.
2. How their values are transformed.
3. Which validation steps are applied.
4. Whether the exact suspected parser branch is reachable.
5. Whether the relevant code is part of the retail firmware path or another environment.

Do not confuse a theoretically possible parser state with a demonstrated reachable state.

Phase 5 — Security impact assessment

Determine what happens if the suspected read occurs.

Investigate whether the read value:

* Is discarded.
* Influences parser state.
* Affects configuration data.
* Influences control flow.
* Can affect subsequent memory operations.

Do not infer code execution, privilege escalation or exploitable impact from an out-of-bounds read alone.

Phase 6 — Independent verification

Review the complete evidence chain and actively search for counter-evidence.

Where useful, create reproducible host-side tests for the reconstructed parser logic. Clearly label these as synthetic tests; they do not prove behavior of the original firmware binary.

Do not perform disruptive network tests against a retail console.

Required deliverable

Create exactly:

DHCP_FINAL_STATIC_ANALYSIS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Relevant Function Inventory
4. DHCP Parser Architecture
5. Input Provenance and Data Flow
6. Memory Bounds Analysis
7. Instruction-Level Evidence
8. Reachability Analysis
9. Security Impact Assessment
10. Counter-Evidence and Alternative Explanations
11. Unresolved Questions
12. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one:

* CONFIRMED STATIC DEFECT
* REFUTED
* UNKNOWN

A confirmed static defect must not automatically be described as a confirmed runtime vulnerability.

If evidence is incomplete, report UNKNOWN and specify exactly what is missing.

Do not fabricate addresses, hashes, instructions, function names, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
    assignee: null,
    title: 'Proxy TLS Lifecycle',
    output: 'PROXY_TLS_LIFECYCLE_ANALYSIS.md',
    prompt: `CODEX TASK 2.0 — PROXY TLS LIFECYCLE: BROWSERDLL STATE ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Perform a complete, evidence-driven static analysis of the lifecycle of the proxy TLS configuration in BrowserDll.

Your goal is to establish how proxy TLS state is created, modified, read, reused and destroyed; whether state can leak or persist incorrectly between requests; and whether any such behavior is reachable from a retail browser request and security-relevant.

Do not assume that shared or persistent state is automatically a defect. Prove the actual ownership, lifetime and reset behavior from the target evidence.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing BrowserDll, proxy, TLS, libcurl/easy-handle and browser-network reports, notes, scripts and binary-analysis outputs.
2. Identify the original source of every prior claim about proxy TLS state.
3. Record the exact target artifact, firmware/build label, file path and SHA-256 hash.
4. Identify missing artifacts, version mismatches and inconsistencies between reports.
5. Do not silently substitute a different firmware version, BrowserDll build or network library.

Phase 2 — Configuration surface identification

1. Find all setter and getter functions for proxy TLS configuration, including indirect wrappers and virtual/interface dispatch where present.
2. Identify every field that forms part of the configuration: proxy host/port, credentials, TLS verification flags, CA/certificate settings, client certificates, protocol/version limits, SNI/hostname behavior and any cached session data.
3. Identify all callers of each setter and getter and classify them as retail, development-only, test-only or unknown.
4. Document function addresses, signatures, cross-references and relevant instructions.
5. Distinguish per-request state, per-handle state, per-context state and process-global state.

Phase 3 — Lifecycle and state-transition analysis

Reconstruct the complete lifecycle from initialization to destruction.

Determine:

* Where the configuration object or fields are allocated and who owns them.
* Default values and every point at which defaults are restored.
* Which setters mutate shared state and which copy state into a request or easy-handle.
* Whether getters expose internal pointers, copies or snapshots.
* What happens on request completion, cancellation, error, timeout and retry.
* Whether destruction, cleanup or reinitialization can leave stale pointers or partially reset fields.
* Whether concurrent requests or threads can observe or modify the same state.

Provide a state-transition table covering creation, configuration, request start, request completion, failure, reuse and teardown.

Phase 4 — Easy-handle reuse analysis

1. Trace how easy-handles are created, pooled, reset and reused.
2. Identify exactly which proxy TLS options are applied to each handle and when.
3. Determine whether options from a previous request survive handle reset or reuse.
4. Check whether changing proxy or TLS settings between requests updates all dependent fields atomically or leaves a mixed configuration.
5. Examine connection reuse, TLS session resumption and certificate-verification state separately; do not conflate them with proxy configuration state.
6. Identify any path where a request can run with configuration intended for a different origin, user, context or security policy.

Phase 5 — Reachability from a retail browser request

Trace the path from a retail browser request to the relevant BrowserDll configuration code.

Establish:

1. Which inputs a web page, network response, redirect or system setting can influence.
2. Which configuration changes require privileged or first-party callers.
3. Whether a retail request can trigger creation, modification, reuse or teardown of the state.
4. Whether the relevant code is present and reachable in the retail firmware path.
5. Which preconditions, feature flags or settings gate each path.

Do not confuse the existence of a setter with retail reachability, and do not confuse a theoretically possible state sequence with a demonstrated reachable sequence.

Phase 6 — Security impact assessment

Determine the consequence of every confirmed lifecycle anomaly, if any.

Investigate whether it can cause:

* TLS verification to be weakened, skipped or applied to the wrong connection.
* Proxy credentials or configuration to leak between contexts.
* Traffic to be sent through an unintended proxy.
* A stale certificate, hostname or session to be trusted.
* Denial of service through corrupted or inconsistent state.

Do not infer traffic interception, credential disclosure or code execution from state persistence alone. Each impact requires its own evidence chain.

Phase 7 — Independent verification and counter-evidence

Review the complete evidence chain and actively search for reset paths, ownership rules, locking, copying or caller restrictions that refute the suspected issue.

Where useful, create reproducible host-side models or tests of the reconstructed state machine. Clearly label these as synthetic tests; they do not prove behavior of the original BrowserDll binary.

Do not perform disruptive network tests against a retail console or third-party services.

Required deliverable

Create exactly:

PROXY_TLS_LIFECYCLE_ANALYSIS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Relevant Function Inventory
4. Proxy TLS Configuration Model
5. Setter and Getter Call Graph
6. Lifecycle and State-Transition Table
7. Easy-Handle Reuse Analysis
8. Retail Reachability Analysis
9. Security Impact Assessment
10. Counter-Evidence and Alternative Explanations
11. Unresolved Questions
12. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one:

* CONFIRMED LIFECYCLE DEFECT
* REFUTED
* UNKNOWN

A confirmed lifecycle defect must not automatically be described as a confirmed exploitable vulnerability.

If evidence is incomplete, report UNKNOWN and specify exactly what is missing.

Do not fabricate addresses, hashes, instructions, function names, callers, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
    assignee: null,
    title: 'Certificate Blocklist',
    output: 'CERT_BLOCKLIST_MATCHING_ANALYSIS.md',
    prompt: `CODEX TASK 3.0 — CERTIFICATE BLOCKLIST: MATCHING AND SERIAL: NULL ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Perform a complete, evidence-driven static analysis of certificate blocklist processing, with particular attention to certBlocklistCommon.json, issuer and serial-number storage, certificate matching, integration with TLS verification, and the exact behavior when an entry contains serial: null.

Your goal is to establish whether serial: null means match-any-serial, match-nothing, invalid entry, wildcard, parse failure or another behavior, and whether that behavior can weaken or incorrectly apply certificate blocking in a retail TLS path.

Do not assume the meaning of null from the JSON representation alone. Prove it from parsing, storage, comparison and TLS integration code.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing certificate, blocklist, TLS and certBlocklistCommon.json reports, notes, scripts, sample files and binary-analysis outputs.
2. Identify the original source of every prior claim about serial: null.
3. Record the exact target artifacts, firmware/build labels, file paths and SHA-256 hashes, including the exact blocklist file version examined.
4. Identify missing artifacts, schema versions and inconsistencies between reports.
5. Do not silently substitute a different firmware version, blocklist revision or TLS library.

Phase 2 — Blocklist format and parsing

1. Locate the parser for certBlocklistCommon.json and every equivalent embedded or generated representation.
2. Reconstruct the complete schema: issuer, serial, subject, fingerprint, validity, reason, scope and any optional fields actually supported.
3. Determine data types, encodings, normalization, case sensitivity, whitespace handling, leading-zero handling and maximum lengths.
4. Identify how malformed JSON, missing fields, duplicate entries, wrong types and null values are handled.
5. Document relevant functions, callers, callees, addresses, instructions and cross-references.

Phase 3 — Issuer and serial storage

Determine:

* How issuer names are represented after parsing: raw bytes, normalized string, hash or structured name.
* How serial numbers are represented: integer, byte array, hex string, optional value or sentinel.
* Whether serial: null is preserved, converted, rejected or replaced with a default.
* Ownership and lifetime of parsed strings and buffers.
* Whether truncation, integer conversion, sign handling or length limits can change matching behavior.
* Whether duplicate or overlapping entries are merged, rejected or evaluated independently.

Provide an instruction-level explanation of the storage path for a normal serial and for serial: null.

Phase 4 — Certificate matching logic

1. Map every certificate matching function and its callers.
2. Reconstruct the exact comparison order for issuer, serial and any additional fields.
3. Determine whether matching is exact, prefix-based, wildcard-based, hash-based or subject to fallback behavior.
4. Establish the result for each case: matching issuer and serial; matching issuer with different serial; matching issuer with serial: null; non-matching issuer with serial: null; missing issuer; malformed serial.
5. Check for short-circuit logic that skips serial comparison.
6. Check whether errors during parsing or matching fail open, fail closed or disable the blocklist.

Do not describe null as a wildcard unless the comparison code proves that behavior.

Phase 5 — TLS verification integration

Trace the blocklist check through the retail TLS verification path.

Establish:

1. When the blocklist is loaded and whether it can be updated or replaced.
2. Which TLS stacks, BrowserDll paths, system services or applications consult it.
3. At what stage of certificate-chain validation the check runs.
4. Whether a blocklist match rejects the leaf, the chain, the connection or only logs an event.
5. Whether hostname verification, expiry, revocation and trust-anchor validation remain independent.
6. Whether an attacker-controlled server certificate can reach the matching code in a retail configuration.

Phase 6 — Security impact assessment

Determine the consequence of the confirmed serial: null behavior.

Investigate whether it can cause:

* All certificates from an issuer to be blocked unintentionally.
* A specifically blocked certificate to be accepted.
* The entire blocklist or a subset of entries to be ignored.
* Parsing failure, denial of service or inconsistent behavior between TLS consumers.
* A false sense of revocation/blocking coverage.

Do not infer TLS bypass from a blocklist anomaly alone; prove how the TLS verifier consumes the result.

Phase 7 — Independent verification and counter-evidence

Review the complete evidence chain and actively search for schema validation, preprocessing, sentinel handling or caller checks that change the apparent behavior.

Where useful, create reproducible host-side tests using synthetic blocklist entries and synthetic certificate identities. Clearly label these as synthetic tests; they do not prove behavior of the original firmware binary.

Do not use real private keys, impersonate real services or perform disruptive network tests against a retail console.

Required deliverable

Create exactly:

CERT_BLOCKLIST_MATCHING_ANALYSIS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Relevant Function Inventory
4. Blocklist Schema and Parsing
5. Issuer and Serial Storage
6. Certificate Matching Logic
7. Serial: Null Case Matrix
8. TLS Verification Integration
9. Retail Reachability Analysis
10. Security Impact Assessment
11. Counter-Evidence and Alternative Explanations
12. Unresolved Questions
13. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one:

* CONFIRMED BLOCKLIST MATCHING DEFECT
* REFUTED
* UNKNOWN

A confirmed matching defect must not automatically be described as a confirmed TLS bypass.

If evidence is incomplete, report UNKNOWN and specify exactly what is missing.

Do not fabricate addresses, hashes, instructions, function names, schema fields, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
    assignee: null,
    title: 'Peer_WKC Provider Lifecycle',
    output: 'PEER_WKC_PROVIDER_LIFECYCLE.md',
    prompt: `CODEX TASK 4.0 — PEER_WKC PROVIDER LIFECYCLE: REGISTRATION, CALLBACK AND TEARDOWN ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Perform a complete, evidence-driven static analysis of provider registration, ownership, callback validity, disconnection and destruction in peer_wkc.

Your goal is to establish who owns provider objects and callback pointers at every stage, whether callbacks can outlive the objects or contexts they reference, whether a provider can disconnect during use, and whether any confirmed lifecycle flaw is reachable in a retail path.

Important constraint: a previously investigated asynchronous race in this area has been refuted. Do not reopen that refuted async race unless you find genuinely new evidence that was not part of the earlier analysis. If you believe new evidence exists, identify it explicitly and explain why it changes the earlier conclusion.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing peer_wkc, provider, callback and lifecycle reports, notes, scripts and binary-analysis outputs.
2. Identify the original source of every prior claim, including the evidence that refuted the async race.
3. Record the exact target artifact, firmware/build label, file path and SHA-256 hash.
4. Identify missing artifacts, version mismatches and inconsistencies between reports.
5. Do not silently substitute a different firmware version or peer_wkc build.

Phase 2 — Provider model identification

1. Identify provider types, interfaces, vtables/function tables, registration records and provider identifiers.
2. Locate provider creation, registration, lookup, activation, deactivation, unregistration and destruction functions.
3. Identify all callers and classify them as retail, development-only, test-only or unknown.
4. Document relevant function addresses, signatures, structures, fields and cross-references.
5. Distinguish provider objects, client objects, callback contexts and borrowed references.

Phase 3 — Registration and ownership analysis

Reconstruct the complete ownership model.

Determine:

* Who allocates and frees each provider and registration record.
* Whether registration stores an owning reference, weak reference, raw pointer or copied callback table.
* Reference counting, locking, atomic state transitions and generation/version checks.
* What happens on duplicate registration, replacement and failed registration.
* Whether unregistering removes all references or only the registry entry.
* Whether lookup returns a protected reference or an unprotected pointer.
* Exact ordering of state changes during registration and teardown.

Provide an ownership and lifetime table for provider, callback table, callback context and client handle.

Phase 4 — Callback validity and teardown

1. Map every callback pointer, its registration site, invocation site and context argument.
2. Determine whether callbacks can be invoked after provider destruction, client destruction or context release.
3. Examine in-flight calls during unregistration and object teardown.
4. Identify synchronization that prevents use-after-free, double invocation or invocation through a stale function table.
5. Check error paths and partial-initialization paths separately from the normal path.
6. Verify whether callback validity is checked by state, generation, reference count, lock ownership or not at all.

Do not treat a raw callback pointer as proof of a use-after-free. Prove the reachable lifetime violation, including the exact interleaving and why existing synchronization does not prevent it.

Phase 5 — Provider disconnection during use

Trace disconnection from its initiating event to final cleanup.

Establish:

1. Who can initiate disconnection and under what conditions.
2. Whether disconnection is synchronous, asynchronous or deferred.
3. What happens to active operations, queued callbacks and pending results.
4. Whether clients are notified and whether they can continue using stale provider state.
5. Whether reconnection creates a new object or reuses the old registration.
6. Whether retail inputs, network events or another process can trigger disconnection at a security-relevant moment.

Phase 6 — Retail reachability and security impact

Trace the relevant registration, callback and teardown paths from retail entry points.

Determine whether any confirmed flaw can cause:

* Use-after-free or double-free.
* Callback invocation with attacker-influenced context.
* Type confusion through a replaced provider or stale function table.
* Denial of service, deadlock or permanently inconsistent provider state.
* Privilege-boundary crossing between client and provider.

Do not infer code execution or privilege escalation from a lifecycle flaw alone. Each impact requires a separate evidence chain.

Phase 7 — Independent verification and counter-evidence

Review the complete evidence chain and actively search for reference counting, deferred destruction, locking, state checks or caller restrictions that refute the suspected issue. Re-examine the refuted async race only to confirm that your conclusions remain consistent with the earlier evidence, unless genuinely new evidence is found.

Where useful, create reproducible host-side models of the reconstructed lifecycle state machine. Clearly label these as synthetic models; they do not prove behavior or timing of the original firmware binary.

Do not perform disruptive tests against a retail console.

Required deliverable

Create exactly:

PEER_WKC_PROVIDER_LIFECYCLE.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Relevant Function Inventory
4. Provider and Callback Model
5. Registration and Ownership Analysis
6. Callback Validity and Teardown
7. Provider Disconnection During Use
8. Retail Reachability Analysis
9. Security Impact Assessment
10. Status of the Previously Refuted Async Race
11. Counter-Evidence and Alternative Explanations
12. Unresolved Questions
13. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one:

* CONFIRMED PROVIDER LIFECYCLE DEFECT
* REFUTED
* UNKNOWN

A confirmed lifecycle defect must not automatically be described as a confirmed exploitable vulnerability.

If evidence is incomplete, report UNKNOWN and specify exactly what is missing.

Do not fabricate addresses, hashes, instructions, function names, synchronization behavior, interleavings, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
    assignee: null,
    title: 'IPC Security Audit',
    output: 'IPC_COMMAND_AND_AUTH_AUDIT.md',
    prompt: `CODEX TASK 5.0 — IPC SECURITY AUDIT: COMMAND, PAYLOAD, AUTHORIZATION AND VALIDATION ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Complete a systematic, evidence-driven static security audit of the IPC services already examined by PROJECT ZERO.

Your goal is to inventory command IDs, payload structures and sizes, wrapper callers, argument provenance, server-side authorization and input validation, and to establish whether any command can be reached by an unauthorized or lower-privileged client with attacker-influenced arguments.

Do not treat the existence of a powerful command as a vulnerability. Prove who can call it, what they control, what the server checks and what security boundary is crossed.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing IPC reports, service inventories, notes, scripts, interface definitions and binary-analysis outputs.
2. Identify exactly which IPC services are in scope from prior work; do not silently expand or narrow the scope.
3. Record each target artifact, firmware/build label, file path and SHA-256 hash.
4. Identify missing services, incomplete command tables and inconsistencies between reports.
5. Do not silently substitute a different firmware version or service binary.

Phase 2 — Service and command inventory

For every in-scope IPC service:

1. Identify service name, port/session model, interface version and dispatch mechanism.
2. Enumerate command IDs, handler functions and command names where evidence supports them.
3. Document handler addresses, dispatch tables, cross-references and relevant instructions.
4. Distinguish implemented, stubbed, deprecated, development-only and unreachable commands.
5. Record unknown command IDs explicitly instead of guessing their purpose.

Produce a complete command inventory table with service, command ID, handler, caller evidence, authorization evidence and validation status.

Phase 3 — Payload structure and size analysis

For every command, reconstruct:

* Input and output payload structures, field offsets, types, alignment and total sizes.
* Inline data, buffers, handles, process IDs, pointers/offsets and variable-length arrays.
* Declared sizes versus actual copied or read sizes.
* Integer width, signedness, multiplication/addition and truncation in size calculations.
* Whether lengths are validated before allocation, copying, indexing or dereferencing.
* Whether output structures can leak uninitialized or excess data.
* Error behavior for truncated, oversized or inconsistent payloads.

Provide instruction-level evidence for every claimed bounds or size defect.

Phase 4 — Wrapper callers and argument provenance

1. Find client-side wrappers, libraries and direct IPC call sites for each command.
2. Identify wrapper callers and classify them by process, privilege and retail/development status.
3. Trace every security-relevant argument from its origin to the IPC boundary.
4. Determine which fields are attacker-controlled, user-controlled, application-controlled, system-generated or fixed constants.
5. Identify transformations, sanitization or copying performed by wrappers, and whether a client can bypass the wrapper and send raw IPC.
6. Distinguish arguments trusted because of caller identity from arguments validated by the server.

Phase 5 — Server-side authorization analysis

For every command, establish:

1. How the server identifies the client process and its privileges.
2. Whether authorization is checked per session, per command or not at all.
3. Which capabilities, process IDs, program IDs, access flags or service-specific checks are required.
4. Whether checks occur before payload processing and before privileged side effects.
5. Whether authorization can be confused through session reuse, handle transfer, race conditions or inconsistent identity data.
6. Whether development or debug commands remain reachable in retail builds.

Do not assume client-side wrapper restrictions provide security. Server-side enforcement is the decisive evidence.

Phase 6 — Input validation and impact assessment

Examine validation of every attacker-influenced field and determine the impact of each confirmed flaw.

Investigate:

* Out-of-bounds read/write, integer overflow, type confusion and use-after-free.
* Unauthorized file, device, memory, process or configuration access.
* Information disclosure through output buffers or error behavior.
* Denial of service through malformed sizes, counts or state transitions.
* Privilege escalation across the IPC boundary.

Do not infer code execution or full privilege escalation from a validation flaw alone. Build the complete chain from reachable command to security consequence.

Phase 7 — Independent verification and counter-evidence

Review the complete evidence chain and actively search for kernel-enforced restrictions, session checks, capability checks, payload copying, size clamping or caller limitations that refute each suspected issue.

Where useful, create reproducible host-side tests for reconstructed payload parsers or size calculations. Clearly label these as synthetic tests; they do not prove behavior of the original service binary.

Do not send malformed IPC to a retail console or perform disruptive tests.

Required deliverable

Create exactly:

IPC_COMMAND_AND_AUTH_AUDIT.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Scope and Service Inventory
4. Command ID Inventory
5. Payload Structures and Sizes
6. Wrapper Callers and Argument Provenance
7. Server-Side Authorization Matrix
8. Input Validation Analysis
9. Retail Reachability Analysis
10. Security Impact Assessment
11. Counter-Evidence and Alternative Explanations
12. Unresolved Questions
13. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one overall verdict:

* CONFIRMED IPC SECURITY DEFECT
* REFUTED
* UNKNOWN

Also give a per-command verdict using CONFIRMED, REFUTED or UNKNOWN. A confirmed authorization or validation defect must not automatically be described as confirmed code execution or full privilege escalation.

If evidence is incomplete, report UNKNOWN for the affected commands and specify exactly what is missing.

Do not fabricate service names, command IDs, addresses, hashes, payload fields, authorization checks, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
    assignee: null,
    title: 'NFC/NFP Parser Provenance',
    output: 'NFC_NFP_INPUT_PROVENANCE.md',
    prompt: `CODEX TASK 6.0 — NFC/NFP PARSER PROVENANCE: RF/TAG INPUT TO PARSER ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Perform a complete, evidence-driven static analysis tracing data from RF/tag input through every intermediate layer to the NFC/NFP parser.

Your goal is to establish the provenance and trust level of parser input, identify input data structures, parsers and validation functions, verify buffer boundaries and length validation, verify the source and version of the D5 claims, and distinguish retail behavior from development-unit behavior where evidence exists.

Do not assume that data reaching the parser is raw, attacker-controlled tag data. Prove every transformation, copy, validation and trust-boundary crossing between the RF interface and the parser.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing NFC, NFP, RF, tag, amiibo-related and D5 reports, notes, scripts, captures and binary-analysis outputs.
2. Identify the original source, exact wording, date/version and evidence basis of every D5 claim.
3. Record exact target artifacts, firmware/build labels, file paths and SHA-256 hashes.
4. Identify missing artifacts, hardware revisions, firmware mismatches and inconsistencies between reports.
5. Do not silently substitute a different firmware version, NFC stack, tag type or development-unit image.

Phase 2 — Input boundary and data provenance

Trace the complete path from RF/tag input to the NFC/NFP parser.

Establish:

1. Which hardware, firmware, driver, service and library layers handle the data.
2. Which bytes originate from the tag and which are generated, decrypted, authenticated, reconstructed or supplied by the system.
3. Every copy, format conversion, decompression, decryption, signature check and length change.
4. Which fields remain externally controlled at the parser boundary.
5. Whether cached, emulated, file-backed or development data can enter the same parser path.

Provide a provenance diagram or table showing each layer, input format, output format, validation performed and trust level.

Phase 3 — Input data structures

1. Map every input data structure consumed by the NFC/NFP parser, including headers, page/block layouts, TLV records, lengths, offsets, counters, identifiers and cryptographic metadata.
2. Document field offsets, sizes, alignment, endianness and valid ranges.
3. Identify optional, variable-length, repeated and nested structures.
4. Determine how declared lengths relate to actual received, allocated and copied lengths.
5. Identify reserved fields and whether they are validated or ignored.

Phase 4 — Parser and validation analysis

1. Identify parsers, sub-parsers, dispatch functions and validation functions, with addresses and cross-references.
2. Reconstruct parsing order and state transitions.
3. Examine buffer boundaries, index/offset calculations, integer width, signedness, overflow and truncation.
4. Verify length validation before allocation, copying, indexing, looping and dereferencing.
5. Examine handling of truncated, oversized, overlapping, duplicated and inconsistent records.
6. Determine whether validation occurs before use or only after partial processing.
7. Identify error paths and whether they leave partially initialized or inconsistent state.

Provide instruction-level evidence for every claimed bounds, validation or state defect.

Phase 5 — D5 claim verification

For each D5 claim:

1. Quote or precisely paraphrase the claim and cite its source and version.
2. Identify the exact artifact and code path the claim describes.
3. Test the claim against the inspected target evidence.
4. Mark it VERIFIED, REFUTED or UNKNOWN with reasons.
5. Identify claims that depend on a different firmware, hardware unit, tag type or unpublished evidence.

Do not treat repetition of a D5 claim in later notes as independent confirmation.

Phase 6 — Retail versus development-unit behavior

Determine, only where evidence exists:

* Whether parser code, validation, logging, test interfaces or data sources differ between retail and development units.
* Whether development-only paths can be enabled or reached on retail hardware.
* Whether D5 evidence came from retail, development or unknown hardware.
* Which conclusions can and cannot be transferred between environments.

If no reliable evidence distinguishes the environments, state UNKNOWN instead of speculating.

Phase 7 — Reachability and security impact

Trace a retail tag/RF input to every suspected parser flaw.

Investigate whether a confirmed flaw can cause:

* Out-of-bounds read/write or memory corruption.
* Authentication or integrity-check bypass for tag data.
* Acceptance of forged, replayed or inconsistent NFP data.
* Information disclosure or denial of service.
* Privilege-boundary crossing from tag-controlled data into a trusted service.

Do not infer code execution or authentication bypass from a parser flaw alone. Prove the complete chain from controlled input to security consequence.

Phase 8 — Independent verification and counter-evidence

Review the complete evidence chain and actively search for earlier validation, fixed-size copies, cryptographic authentication, hardware filtering or caller restrictions that refute each suspected issue.

Where useful, create reproducible host-side tests using synthetic tag/parser inputs. Clearly label these as synthetic tests; they do not prove behavior of the original firmware, RF hardware or tag.

Do not perform disruptive RF tests, use forged credentials or test against third-party systems.

Required deliverable

Create exactly:

NFC_NFP_INPUT_PROVENANCE.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. Relevant Function Inventory
4. RF/Tag Input Provenance
5. Input Data Structures
6. Parser Architecture and Call Graph
7. Buffer Boundaries and Length Validation
8. D5 Claim Verification
9. Retail Versus Development-Unit Behavior
10. Retail Reachability Analysis
11. Security Impact Assessment
12. Counter-Evidence and Alternative Explanations
13. Unresolved Questions
14. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one:

* CONFIRMED PARSER OR PROVENANCE DEFECT
* REFUTED
* UNKNOWN

Also give a separate verdict for the D5 claims as a group. A confirmed parser defect must not automatically be described as a confirmed exploitable vulnerability or authentication bypass.

If evidence is incomplete, report UNKNOWN and specify exactly what is missing.

Do not fabricate addresses, hashes, instructions, function names, tag layouts, D5 sources, hardware behavior, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
    assignee: null,
    title: 'I18N Encoding/Decoding',
    output: 'I18N_STATE_ANALYSIS.md',
    prompt: `CODEX TASK 7.0 — I18N ENCODING/DECODING: ENCODER STATE SAVE/RESTORE ANALYSIS

You are working on PROJECT ZERO, an independent security research project investigating Nintendo Switch Mariko and Horizon OS.

Objective

Perform a complete, evidence-driven static analysis of the new I18N encoder save/restore mechanism in peer_wkc and its use in WebKit.

Your goal is to identify the new functions and imports, find retail callers, reconstruct encoder state save and restore, determine whether inconsistent or unvalidated states can be created or restored, and document precisely what can and cannot be confirmed statically.

Do not assume that saved state is trusted, attacker-controlled or security-relevant. Prove the state format, ownership, validation, caller reachability and consequences from target evidence.

Phase 1 — Repository and evidence review

1. Inspect the repository structure and all existing peer_wkc, WebKit, I18N, text-encoding and encoder-state reports, notes, scripts and binary-analysis outputs.
2. Identify what is actually new, relative to which earlier firmware/build, and the source of that claim.
3. Record exact target artifacts, firmware/build labels, file paths and SHA-256 hashes for peer_wkc, WebKit and every relevant dependency.
4. Identify missing artifacts, version mismatches and inconsistencies between reports.
5. Do not silently substitute a different firmware version, peer_wkc build or WebKit build.

Phase 2 — New function and import inventory

1. Identify every new I18N encoder/decoder function, wrapper, export and import.
2. Document function addresses, signatures, calling conventions, structures and cross-references.
3. Distinguish genuinely new code from renamed, moved, inlined or newly exposed existing code.
4. Map dependencies between peer_wkc and WebKit, including which side owns allocation, state storage and error handling.
5. Identify removed or changed legacy paths that the new mechanism replaces.

Phase 3 — Retail caller analysis

1. Find all retail callers of the new save/restore functions, directly and through wrappers or virtual/interface dispatch.
2. Classify callers as retail, development-only, test-only or unknown.
3. Trace when state is saved and restored during page load, navigation, form handling, text input, encoding detection or other WebKit operations, where evidence supports it.
4. Determine which inputs can influence encoder selection, state contents, save timing or restore timing.
5. Establish whether web content, network data, user input or another process can control any part of the saved state.

Do not confuse the presence of an import with retail reachability.

Phase 4 — Encoder state model

Reconstruct the complete saved-state format and lifecycle.

Determine:

* Every field stored in the state, including encoding identifier, shift state, pending bytes, replacement/error state, buffer positions, flags and version markers.
* Field offsets, sizes, alignment, valid ranges and invariants.
* Who allocates, owns, copies and frees the state object or blob.
* Whether state is opaque, serialized, checksummed, authenticated or versioned.
* Lifetime across encoder destruction, document/navigation changes and process boundaries.
* Whether state can be restored into a different encoder, encoding, context or WebKit instance.

Provide a state-field table with offset, size, meaning, valid values, validation performed and evidence label.

Phase 5 — Save and restore validation

Examine save and restore as separate operations.

Determine:

1. Whether save captures a complete and internally consistent snapshot.
2. Whether restore validates encoding ID, version, lengths, offsets, pending-byte counts, shift state and flag combinations.
3. Whether partial, truncated, oversized or stale state is rejected or partially applied.
4. Whether restore failure leaves the encoder unchanged, reset, partially modified or unusable.
5. Whether inconsistent states can cause out-of-bounds access, incorrect decoding, state confusion or bypass of encoding restrictions.
6. Whether integer conversion, signedness, truncation or unchecked enum values affect validation.

Provide instruction-level evidence for every claimed validation gap.

Phase 6 — Encoding/decoding security impact

Determine the consequence of every confirmed inconsistent or unvalidated state.

Investigate whether it can cause:

* Memory corruption in encoder/decoder buffers.
* Incorrect character decoding that changes security-relevant parsing in WebKit.
* Cross-context or cross-origin state contamination.
* Denial of service through invalid state, loops or excessive allocation.
* Information disclosure through residual pending bytes or reused buffers.

Do not infer XSS, origin bypass, code execution or sandbox escape from an encoding-state anomaly alone. Each impact requires a complete evidence chain through WebKit behavior.

Phase 7 — Static-analysis limits

Explicitly separate static facts from runtime questions.

Document:

* What the binaries prove directly.
* What depends on runtime allocation, threading, timing, input data or hardware/service behavior.
* Which caller paths cannot be resolved statically because of indirect dispatch, missing artifacts or stripped symbols.
* What dynamic evidence would be required to resolve each UNKNOWN, without claiming that such evidence already exists.

Phase 8 — Independent verification and counter-evidence

Review the complete evidence chain and actively search for validation, state normalization, ownership restrictions, caller checks or WebKit-side sanitization that refute each suspected issue.

Where useful, create reproducible host-side models or tests of the reconstructed state format and validation logic. Clearly label these as synthetic tests; they do not prove behavior of the original peer_wkc or WebKit binaries.

Do not perform disruptive tests against a retail console or third-party websites.

Required deliverable

Create exactly:

I18N_STATE_ANALYSIS.md

The report must contain:

1. Executive Summary
2. Artifact Provenance and SHA-256
3. New Function and Import Inventory
4. Retail Callers and Call Graph
5. Encoder State Format
6. Save Operation Analysis
7. Restore Operation and Validation
8. Inconsistent or Unvalidated States
9. WebKit Integration and Reachability
10. Security Impact Assessment
11. What Can and Cannot Be Confirmed Statically
12. Counter-Evidence and Alternative Explanations
13. Unresolved Questions
14. Final Conclusion

Every important technical claim must be labelled:

* VERIFIED — directly supported by inspected target evidence.
* INFERRED — supported by evidence but not conclusively established.
* UNKNOWN — insufficient evidence.

Final verdict

Choose exactly one:

* CONFIRMED I18N STATE DEFECT
* REFUTED
* UNKNOWN

A confirmed state-validation defect must not automatically be described as a confirmed exploitable WebKit vulnerability.

If evidence is incomplete, report UNKNOWN and specify exactly what is missing.

Do not fabricate addresses, hashes, instructions, function names, imports, state fields, callers, test results or conclusions.

The priority is technical correctness and reproducibility, not producing a positive finding.`,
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
