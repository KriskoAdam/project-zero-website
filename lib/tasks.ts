import type { Locale } from '@/lib/content';

/** PROJECT ZERO research task seed.
 * The live /tasks page uses the KV copy until an administrator resets it
 * from /admin. These ten tasks replace the previous seed after that reset.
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
  reviewed?: boolean;
  assignee: string | null;
  title: string;
  output: string;
  prompt: string;
  text: Record<Locale, TaskText>;
}

const taskText = (
  enDescription: string,
  skDescription: string,
  enChecklist: string[],
  skChecklist: string[],
): Record<Locale, TaskText> => ({
  en: { description: enDescription, checklist: enChecklist },
  sk: { description: skDescription, checklist: skChecklist },
  es: { description: enDescription, checklist: enChecklist },
  de: { description: enDescription, checklist: enChecklist },
  fr: { description: enDescription, checklist: enChecklist },
  pt: { description: enDescription, checklist: enChecklist },
  ja: { description: enDescription, checklist: enChecklist },
});

const common = `
PROJECT ZERO RESEARCH RULES:
- Work only from the exact named reports and artifacts. If an input is absent, stop that branch and mark it UNKNOWN; do not substitute a similarly named file.
- Record artifact filename, firmware/build label, byte size and SHA-256 whenever the artifact is available. Distinguish archive identity, internal build consistency, Nintendo authenticity, and physical-console attribution.
- State the address convention for every address (ELF VA, NRO VA, NSO offset, or file offset). Do not mix conventions.
- Every material claim must cite a report section, file path, hash, disassembly instruction, test, or runtime log.
- Separate VERIFIED, INFERRED, NOT TESTED and UNKNOWN. Include counter-evidence and missing prerequisites.
- Do not infer a vulnerability from a suspicious pattern alone. Do not claim a crash, exploit primitive, privilege escalation, or jailbreak without a complete, independently reproducible evidence chain.
- No destructive console testing, no unauthorized targets, and no attempts to bypass access controls. Runtime checks, if any, must be benign and performed only on the project-owned test setup.
- Deliver the named Markdown report and any supporting tables/scripts/logs. Include a short plain-language summary and a self-review checklist at the end.
`;

export const researchTasks: ResearchTask[] = [
  {
    id: 'cert-callback-abi-and-behavior',
    number: '1.0',
    icon: 'certificate',
    color: '#38c8f0',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'CertBlocklist: Callback ABI and Actual Behavior',
    output: 'CERT_CALLBACK_ABI_BEHAVIOR.md',
    prompt: `AI TASK 1.0 — CERTBLOCKLIST CALLBACK ABI AND ACTUAL BEHAVIOR
Objective: independently resolve the certificate callback path after the 2026-12-27 correction. The earlier +0x80 conclusion was a FALSE_ALARM caused by mixing ELF and NRO address bases. The callback pointer equals the function entry, and the callback runs in every mode. Do not revive the withdrawn skipped-check/crash theory.
Inputs:
- reports/cert-blocklist-callback-resolution/CERT_BLOCKLIST_CALLBACK_RESOLUTION.md
- reports/cert-callback-invocation/CERT_CALLBACK_INVOCATION_EFFECT.md
- reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md
- RESEARCH_SUMMARY.md, correction dated 2026-12-27
Tasks:
1. Reconstruct the callback registration and invocation path for each supplied build separately (23.0.0, 23.5.0, and 23.6.0 only where matching artifacts exist).
2. Verify callback pointer, function entry, prologue, call convention, argument registers, return semantics and all address translations. Show instruction-level evidence.
3. Explain the effect of the callback return value on certificate verification; mark unknown behavior explicitly if the caller contract is not established.
4. Compare the builds and identify whether any meaningful security-relevant behavior changes.
5. Produce a small address crosswalk table and a list of claims that must remain withdrawn.
Required verdict: ABI_CONFIRMED, PARTIAL, or UNKNOWN. No vulnerability verdict unless independently proven.
${common}
OUTPUT FILE (REQUIRED): CERT_CALLBACK_ABI_BEHAVIOR.md`,
    text: taskText('Verify the corrected CertBlocklist callback entry, ABI and verification effect across available builds.', 'Over správny vstup callbacku CertBlocklist, ABI a jeho vplyv na overovanie certifikátov.', ['Separate build-by-build call paths', 'ELF/NRO address crosswalk', 'Register and return-value evidence', 'Withdrawn false-alarm claims listed'], ['Samostatná analýza jednotlivých buildov', 'Prevod adries ELF/NRO', 'Dôkazy registrov a návratovej hodnoty', 'Vymenované stiahnuté falošné závery']),
  },
  {
    id: 'crl-registration-and-enforcement',
    number: '2.0',
    icon: 'lock',
    color: '#a78bfa',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'TLS/CRL: Registration, Parsing and Enforcement',
    output: 'TLS_CRL_ENFORCEMENT_AUDIT.md',
    prompt: `AI TASK 2.0 — TLS/CRL REGISTRATION, PARSING AND ENFORCEMENT
Objective: determine what the available static evidence actually proves about CRL registration and certificate revocation enforcement. Do not use desktop OpenSSL behavior as proof of Horizon behavior.
Inputs:
- reports/proxy-tls-lifecycle/PROXY_TLS_LIFECYCLE_ANALYSIS.md
- reports/proxy-tls-stale-state/PROXY_TLS_STALE_STATE.md
- reports/proxy-preference-caller-hunt/PROXY_PREFERENCE_CALLER_HUNT.md
- reports/certificate-blocklist/CERT_BLOCKLIST_MATCHING_ANALYSIS.md
- FINAL_RESEARCH_REPORT.md sections on CRL registration and trust-store enforcement
Tasks:
1. Trace register, unregister and delete-all APIs to their storage ownership and input validation.
2. Search the examined WebKit, peer and OSS artifacts for CRL decode, X509_STORE insertion and verification-flag mutation. Record exact imports/callsites and negative-search scope.
3. Determine whether any retail systemWeb/openWeb caller of the registration API is proven. Distinguish public API availability from actual caller reachability.
4. Reconcile the preference bitmask with CRL_CHECK and CRL_CHECK_ALL; do not assume defaults.
5. Draw the evidence-backed path from CRL bytes to a verification decision, leaving gaps visible.
6. Assess the OpenSSL 3.5.7/3.5.9 relative-CRLDP lead only as a conditional upstream comparison; do not claim Nintendo exposure without source/build equivalence and reachability.
Required verdict: ENFORCEMENT_CONFIRMED, REGISTRATION_ONLY, NO_RETAIL_CALLER_FOUND, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): TLS_CRL_ENFORCEMENT_AUDIT.md`,
    text: taskText('Close the evidence gaps between CRL registration, parsing, trust-store insertion and TLS verification.', 'Doplň dôkazy medzi registráciou CRL, parsovaním, trust store a TLS overovaním.', ['API ownership and validation traced', 'CRL parsing/store calls checked', 'Retail caller reachability assessed', 'Verification flags and gaps documented'], ['Zmapované API a validácia', 'Preverené parsovanie CRL a trust store', 'Posúdená dosiahnuteľnosť retail volania', 'Zdokumentované príznaky overovania a medzery']),
  },
  {
    id: 'wc01-page-reachability',
    number: '3.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'WC-01: Page-to-Allocation Reachability',
    output: 'WC01_PAGE_REACHABILITY_AUDIT.md',
    prompt: `AI TASK 3.0 — WC-01 PAGE-TO-ALLOCATION REACHABILITY
Objective: resolve whether a page-controlled input can reach the statically identified allocation sites, and what can be said about notifier/termination state. The summary explicitly says not to claim WC-01 survived a console test without reachability evidence. No crash was observed in the console probes.
Inputs:
- reports/wc01-console-probe-completion/ (all report files)
- reports/wc01-shutdown-open-console/WC01_SHUTDOWN_OPEN_CONSOLE.md
- reports/wc01-shutdown-phase/WC01_SHUTDOWN_PHASE.md
- FINAL_RESEARCH_REPORT.md section C3
- RESEARCH_SUMMARY.md latest corrections
Tasks:
1. Identify each affected allocation site and its caller chain in the exact build, preserving ELF/NRO address conventions.
2. Trace the relevant JavaScript/WebCore binding to the evaluator/serializer wrapper. If the binding-to-sink path is incomplete, state the exact missing edge.
3. Reconcile the force-termination flag, callback slot initialization, callback registration and thread termination path. Do not infer final runtime state from BSS alone.
4. Separate the XPath and serializer paths; do not merge evidence from different builds or cores.
5. Explain what the existing console probes did and did not test. No crash means no observed crash, not proof of safety or exploitability.
6. Define the smallest benign test that would resolve the remaining uncertainty, without performing it or inducing uncontrolled allocation failure.
Required verdict: PAGE_REACHABLE, STATIC_ONLY, UNREACHABLE_IN_SCOPED_EVIDENCE, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): WC01_PAGE_REACHABILITY_AUDIT.md`,
    text: taskText('Trace WC-01 from page-facing bindings to allocation sites and reconcile notifier state without assuming a crash.', 'Prepoj WC-01 od JavaScript bindingov po alokačné miesta a vyhodnoť stav notifiera bez predpokladu pádu.', ['XPath and serializer paths separated', 'Binding-to-sink evidence or exact gap', 'Notifier and termination state reviewed', 'Console probe limits stated'], ['Oddelené XPath a serializer cesty', 'Dôkazy binding-to-sink alebo presná medzera', 'Preverený notifier a ukončenie vlákna', 'Uvedené limity konzolových testov']),
  },
  {
    id: 'ipc-dispatch-auth-boundaries',
    number: '4.0',
    icon: 'ipc',
    color: '#38c8f0',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'IPC: Dispatch, Authorization and Request Boundaries',
    output: 'IPC_DISPATCH_AUTH_BOUNDARIES.md',
    prompt: `AI TASK 4.0 — IPC DISPATCH, AUTHORIZATION AND REQUEST BOUNDARIES
Objective: turn the existing partial IPC map into a precise evidence matrix for selected services. This is a static audit of command routing and authorization boundaries, not an instruction to send malformed IPC to a console.
Inputs:
- reports/ipc-security-audit/IPC_COMMAND_AND_AUTH_AUDIT.md
- reports/ipc-command-auth-mapping/IPC_COMMAND_AUTH_MAPPING.md
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md
- reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md
- reports/ipc-acquisition-completion/IPC_ACQUISITION_COMPLETION.md
- reports/ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md
Tasks:
1. Build a service-to-client-to-dispatch-to-handler matrix for fsp-srv, bsdsocket, nifm and nsd where the supplied reports support it.
2. Separate service ACL declarations, service acquisition callsites, command dispatch, per-command authorization and handler reachability.
3. For each unresolved command frame, list missing fields (CMIF header, input buffers, output buffers, handles, PID/domain semantics).
4. Verify command IDs and names against the report evidence; do not copy public service documentation as proof of local invocation.
5. Identify only concrete missing checks or inconsistent authorization evidence; do not label a command vulnerable based on exposure alone.
Required verdict: MAP_COMPLETE_FOR_SCOPE, PARTIAL_MAP, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): IPC_DISPATCH_AUTH_BOUNDARIES.md`,
    text: taskText('Consolidate IPC client acquisition, command dispatch and authorization evidence for selected services.', 'Zjednoť dôkazy o získavaní IPC služieb, dispatchi príkazov a autorizácii vybraných služieb.', ['Service/client/handler matrix', 'ACL and runtime-call distinctions', 'Unresolved request fields listed', 'No exposure-only vulnerability claims'], ['Matica služba/klient/handler', 'Rozlíšenie ACL a reálnych volaní', 'Vymenované chýbajúce polia požiadaviek', 'Bez záverov o zraniteľnosti len z dostupnosti']),
  },
  {
    id: 'fsp-srv-handler-input-audit',
    number: '5.0',
    icon: 'ipc',
    color: '#f97316',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'fsp-srv: Focused Handler Input Audit',
    output: 'FSP_SRV_HANDLER_INPUT_AUDIT.md',
    prompt: `AI TASK 5.0 — FSP-SRV FOCUSED HANDLER INPUT AUDIT
Objective: audit a small, justified subset of fsp-srv handlers after the corrected dispatch count. The current correction says 136 accepted command IDs, with command 1400 also reaching 0x13620. Corrected names include 205 OpenDataStorageWithProgramIndex, 510 OpenSystemDataUpdateEventNotifier and 520 SimulateDeviceDetectionEvent; 502 is not in Atmosphere's list.
Inputs:
- reports/fsp-srv-three-path-handler-audit/FSP_SRV_THREE_PATH_HANDLER_AUDIT.md
- reports/ipc-fsp-srv-dispatch_v2/PHASE7_FSP_SRV_DISPATCH_DECODE.md
- RESEARCH_SUMMARY.md correction dated 2026-12-28
Tasks:
1. Reconcile the 136-command table with the corrected command 1400 route and corrected command names.
2. Select exactly three handlers with meaningful client-controlled input or resource semantics. Justify selection before analysis.
3. For each handler, trace input fields, validation, size/range checks, object lookup, allocation/copy/index use and error handling with instruction addresses.
4. Identify caller/service reachability only where supported by local artifacts.
5. Do not assume Atmosphere's command list is the complete retail dispatch table; explain source and scope.
Required verdict: INPUTS_VALIDATED_FOR_SCOPE, CHECK_GAP_FOUND, PARTIAL, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): FSP_SRV_HANDLER_INPUT_AUDIT.md`,
    text: taskText('Reconcile the corrected fsp-srv command map and audit exactly three input-sensitive handlers.', 'Oprav mapu príkazov fsp-srv a skontroluj presne tri handlery citlivé na vstupy.', ['136-command map reconciled', 'Exactly 3 handlers justified', 'Validation-to-use traces included', 'Caller reachability qualified'], ['Zosúladená mapa 136 príkazov', 'Zdôvodnené presne 3 handlery', 'Trasy validácia-použitie', 'Opatrne vyhodnotená dosiahnuteľnosť']),
  },
  {
    id: 'bsdsocket-handler-input-audit',
    number: '6.0',
    icon: 'network',
    color: '#38c8f0',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Three Handler Input Audit',
    output: 'BSDSOCKET_HANDLER_INPUT_AUDIT.md',
    prompt: `AI TASK 6.0 — BSDSOCKET THREE-HANDLER INPUT AUDIT
Objective: verify input validation in exactly three selected bsdsocket handlers. The corrected dispatch report says 143 handlers, not 114/116. Missing groups include 0x6ff00:0; 0x71e60:200,201; 0xb50b0:0; 0xd1560:0,1,4; and 0xe8e70 command groups. PM 0xe8e70 serves both nsd:a and nsd:u.
Inputs:
- reports/ipc-bsdsocket-dispatch/IPC_BSDSOCKET_DISPATCH_DECODE.md
- reports/ipc-bsdsocket-dispatch (all versioned evidence files)
- RESEARCH_SUMMARY.md correction dated 2026-12-28
Tasks:
1. Reconcile the 143-handler dispatch table and corrected missing groups.
2. Select exactly three handlers accepting client buffers, lengths, addresses or socket options. State why each is the best audit candidate.
3. Trace every client-controlled field through validation to allocation, copy, index or socket API use.
4. Distinguish client input checks from reply/output buffer checks.
5. Establish service and retail caller reachability or mark UNKNOWN. Do not infer a vulnerability from a missing check without proving unsafe use and reachability.
Required verdict: INPUT_CHECKS_VERIFIED, PARTIAL, CHECK_GAP_FOUND, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_HANDLER_INPUT_AUDIT.md`,
    text: taskText('Audit exactly three bsdsocket handlers for client-controlled input validation and safe use.', 'Skontroluj presne tri bsdsocket handlery z hľadiska validácie a bezpečného použitia klientskych vstupov.', ['143-handler map corrected', '3 handlers and selection rationale', 'Client fields traced to use', 'Reachability or UNKNOWN stated'], ['Opravená mapa 143 handlerov', '3 handlery a dôvod výberu', 'Klientske polia sledované po použitie', 'Uvedená dosiahnuteľnosť alebo UNKNOWN']),
  },
  {
    id: 'i18n-codec-state-proof',
    number: '7.0',
    icon: 'i18n',
    color: '#a78bfa',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'I18N: Codec State Invariants and Proof',
    output: 'I18N_CODEC_STATE_INVARIANTS.md',
    prompt: `AI TASK 7.0 — I18N CODEC STATE INVARIANTS AND PROOF
Objective: resolve the remaining I18N state-coherence question. The 2026-12-28 correction says ALL_CODECS_COHERENT is NOT proven: [x29,#0x68] is a stack argument, save/restore was swapped in an earlier interpretation, and the table is per-function. Do not repeat the broad coherence claim.
Inputs:
- reports/i18n-codec-footprint-sweep_v2/I18N_CODEC_FOOTPRINT_SWEEP.md
- reports/i18n-codec-proof-recheck/I18N_CODEC_PROOF_RECHECK.md
- reports/i18n-codec-runtime-236-identity_v2/I18N_CODEC_RUNTIME_236_IDENTITY.md
- reports/i18n-stateful-codec-state/I18N_STATEFUL_CODEC_STATE.md
- reports/i18n-encoder-state-invariants/I18N_ENCODER_STATE_INVARIANTS.md
- RESEARCH_SUMMARY.md correction dated 2026-12-28
Tasks:
1. Reconstruct the exact per-function state table and distinguish stack arguments from global state.
2. Verify save/restore order and register/stack locations directly from instructions.
3. Determine which codecs/functions share state and which have independent state; no blanket claim.
4. Compare 23.5.0 and 23.6.0 only where byte identity or matching artifacts are demonstrated.
5. State whether any externally controllable input can reach a state inconsistency; if not established, mark UNKNOWN.
Required verdict: INVARIANT_PROVEN_FOR_SCOPE, COUNTEREXAMPLE, PARTIAL, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): I18N_CODEC_STATE_INVARIANTS.md`,
    text: taskText('Prove codec state invariants per function and correct the unsupported ALL_CODECS_COHERENT claim.', 'Dokáž invarianty stavu kodekov po jednotlivých funkciách a oprav nepodložené tvrdenie ALL_CODECS_COHERENT.', ['Stack arguments separated from globals', 'Save/restore order verified', 'Per-function state map', 'Reachability and version scope qualified'], ['Oddelené argumenty zásobníka a globály', 'Overené poradie save/restore', 'Mapa stavu po funkciách', 'Ohraničená dosiahnuteľnosť a verzie']),
  },
  {
    id: 'nfc-nfp-input-boundary-audit',
    number: '8.0',
    icon: 'nfc',
    color: '#22c55e',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'NFC/NFP: Input Provenance and Command Boundaries',
    output: 'NFC_NFP_INPUT_BOUNDARY_AUDIT.md',
    prompt: `AI TASK 8.0 — NFC/NFP INPUT PROVENANCE AND COMMAND BOUNDARIES
Objective: determine which NFC/NFP inputs are actually reachable from retail-facing commands and which parser/consumer boundaries remain unverified. The latest correction closes NFC debug read-all as debug-only; do not reopen it as a user-accessible route. Existing notes say the fixed 0x7e-byte record writes through 0x76 and reaches the allocation boundary, not beyond it.
Inputs:
- reports/nfc-application-area-consumers/NFC_APPLICATION_AREA_CONSUMERS.md
- reports/nfc-cmif-command-binding/NFC_CMIF_COMMAND_BINDING.md
- reports/nfc-debug-dispatch-audit/NFC_DEBUG_DISPATCH_AUDIT.md
- reports/nfc-nfp-input-reachability/NFC_NFP_INPUT_REACHABILITY.md
- reports/nfc-nfp-parser-provenance/NFC_NFP_INPUT_PROVENANCE.md
- RESEARCH_SUMMARY.md correction dated 2026-12-28
Tasks:
1. Map user/system command IDs to retail dispatch entries and consumers.
2. Separate debug-only commands from retail-accessible command paths.
3. Trace the source and bounds of the input record through producer, parser and consumer. Verify the 0x7e allocation arithmetic.
4. Identify any missing bounds checks only where an input can reach the relevant use.
5. Record what additional artifact or benign observation would close each UNKNOWN.
Required verdict: BOUNDED_FOR_SCOPE, RETAIL_PATH_CONFIRMED, CHECK_GAP_FOUND, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): NFC_NFP_INPUT_BOUNDARY_AUDIT.md`,
    text: taskText('Trace NFC/NFP input provenance and retail command reachability; keep debug-only paths separate.', 'Sleduj pôvod NFC/NFP vstupov a retail dosiahnuteľnosť; debug-only cesty drž oddelene.', ['Retail and debug commands separated', '0x7e allocation bounds verified', 'Producer-to-consumer path traced', 'Unknowns and missing evidence listed'], ['Oddelené retail a debug príkazy', 'Overené hranice alokácie 0x7e', 'Sledovaná cesta producer-consumer', 'Vymenované neznáme a chýbajúce dôkazy']),
  },
  {
    id: 'peer-wkc-pasteboard-lifecycle',
    number: '9.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'Peer_WKC: Pasteboard Guards and Provider Lifecycle',
    output: 'PEER_WKC_PASTEBOARD_LIFECYCLE.md',
    prompt: `AI TASK 9.0 — PEER_WKC PASTEBOARD GUARDS AND PROVIDER LIFECYCLE
Objective: consolidate the latest pasteboard null-check and provider lifecycle evidence without overgeneralizing across cores. The 2026-12-28 correction says all nine null checks, including IsFormatAvailable at 0xe174, are present in core_3; core_0 files are not identical (hashes differ).
Inputs:
- reports/peer-wkc-pasteboard-null-dispatch/PEER_WKC_PASTEBOARD_NULL_DISPATCH.md
- reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md
- reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md
- reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md
- reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md
- RESEARCH_SUMMARY.md correction dated 2026-12-28
Tasks:
1. Verify the nine core_3 null-check sites, their guarded call targets and return behavior.
2. Verify core_0 separately; record its exact artifact hash and do not transfer core_3 conclusions to it.
3. Map callback registration, invocation, clearing, locking and provider lifetime only where callsites prove them.
4. Identify whether any web-content-controlled path reaches a callback pointer or stale provider resource. If not proven, say so.
5. Produce a core_0/core_3 comparison table with hashes, function offsets and evidence coverage.
Required verdict: GUARDED_FOR_SCOPE, LIFETIME_GAP, PARTIAL, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): PEER_WKC_PASTEBOARD_LIFECYCLE.md`,
    text: taskText('Verify pasteboard null guards and callback/provider lifetime separately for core_0 and core_3.', 'Over guardy pasteboard a životný cyklus callbackov/providerov samostatne pre core_0 a core_3.', ['Nine core_3 checks verified', 'core_0 hash and behavior separate', 'Callback lifecycle evidence mapped', 'No unsupported UAF claim'], ['Overených deväť kontrol core_3', 'Samostatný hash a správanie core_0', 'Zmapované dôkazy životného cyklu callbackov', 'Bez nepodloženého tvrdenia UAF']),
  },
  {
    id: 'artifact-identity-and-filesystem-gap',
    number: '10.0',
    icon: 'lock',
    color: '#ef4444',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: '23.6.0 Artifact Identity and Filesystem/Kernel Gap',
    output: 'ARTIFACT_IDENTITY_FILESYSTEM_GAP.md',
    prompt: `AI TASK 10.0 — 23.6.0 ARTIFACT IDENTITY AND FILESYSTEM/KERNEL GAP
Objective: establish exactly what the 23.6.0 evidence represents and close the largest unaudited platform gap. Current notes say some console probe logs are labelled 23.6.0 but the firmware version is not in the log; fsp-srv/csrng are FS.kip1/spl.kip1 in INI1/Package2 title 0100000000000819, not standalone NCAs, and this mapping also applies to 23.0.0. No comparable filesystem/kernel artifacts were available in the earlier collection.
Inputs:
- reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md
- reports/artifact-package2-kip1-extract/ARTIFACT_PACKAGE2_KIP1_EXTRACT.md
- reports/i18n-codec-runtime-236-identity_v2/I18N_CODEC_RUNTIME_236_IDENTITY.md
- RESEARCH_SUMMARY.md latest corrections
- SOURCE_MAP.md and manifests/ inventory
Tasks:
1. Inventory available 23.0.0, 23.5.0 and 23.6.0 artifacts with file size, SHA-256, source and confidence.
2. Separate user-reported firmware, device metadata, log labels, buildinfo consistency and cryptographic authenticity.
3. Verify the Package2/INI1 mapping for FS.kip1 and SPL.kip1 and explain why these are not standalone NCAs.
4. Identify precisely which filesystem, kernel and Package2 components are still missing for a comparable audit.
5. Provide a reproducible, non-invasive acquisition and validation checklist. Do not request or publish console keys or secrets.
6. Produce a version/artifact matrix and prioritize the next audit boundary based on what can actually be acquired.
Required verdict: ARTIFACT_IDENTITY_CONFIRMED_FOR_SCOPE, PARTIAL, or UNKNOWN.
${common}
OUTPUT FILE (REQUIRED): ARTIFACT_IDENTITY_FILESYSTEM_GAP.md`,
    text: taskText('Inventory versioned artifacts, verify Package2 component mapping and define the missing filesystem/kernel evidence.', 'Zmapuj artefakty podľa verzií, over mapovanie Package2 a urč chýbajúce dôkazy filesystemu a kernelu.', ['Version/hash/source inventory', 'Firmware identity confidence separated', 'FS.kip1 and SPL.kip1 mapping verified', 'Missing artifacts and acquisition plan'], ['Inventár verzií/hashov/zdrojov', 'Oddelená istota identity firmvéru', 'Overené mapovanie FS.kip1 a SPL.kip1', 'Chýbajúce artefakty a plán získania']),
  },
];
