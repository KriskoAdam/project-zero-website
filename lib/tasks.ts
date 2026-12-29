import type { Locale } from '@/lib/content';

/** PROJECT ZERO Research Phase 3 task seed.
 * The public /tasks page displays only these ten Phase 3 tasks (1.0-10.0).
 * Earlier task records, claims, submissions and report files are retained
 * in storage/repository history and are not deleted by this phase switch.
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
    id: 'bsdsocket-end-to-end-count-contract',
    number: '1.0',
    icon: 'network',
    color: '#ef4444',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: End-to-End Message and Iovec Count Contract',
    output: 'BSDSOCKET_END_TO_END_COUNT_CONTRACT.md',
    prompt: `AI TASK 1.0 — BSDSOCKET END-TO-END MESSAGE AND IOVEC COUNT CONTRACT
Objective: determine whether the parser-layer count gaps from Phase 2 are bounded by a separately proven caller or transport contract, without treating an absent check as an exploit.
Inputs (exact repository paths):
- reports/bsdsocket-message-count-validation/BSDSOCKET_MESSAGE_COUNT_AUDIT.md
- reports/bsdsocket-iovec-count-validation/BSDSOCKET_IOVEC_VALIDATION.md
- reports/bsdsocket-retail-service-reachability/BSDSOCKET_RETAIL_REACHABILITY.md
- reports/bsdsocket-zero-length-descriptor-read/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md
- reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md
Tasks:
1. Reconstruct the count values for commands 0x1d and 0x1e from the client-facing request through the final allocation and loop.
2. Reconcile message count, iovec count, element width, allocation arithmetic, signedness and all narrowing/widening conversions.
3. Identify every independently proven limit before the handler; distinguish protocol specification, client convention, service policy and an enforced server-side check.
4. Verify whether the 0x400 guard applies to the relevant count, both commands, and all paths; do not generalize beyond its actual branch.
5. Produce a path matrix for normal, error, zero-count and allocation-failure cases, marking unproven transitions UNKNOWN.
6. State the smallest missing artifact or instruction trace needed to prove an effective upper bound.
Required verdict: END_TO_END_BOUND_PROVEN, PARSER_GAP_ONLY, EFFECTIVE_BOUND_UNKNOWN or UNKNOWN.
No malformed live requests, payload construction, exploit claims or destructive testing.
${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_END_TO_END_COUNT_CONTRACT.md`,
    text: taskText('Reconcile Phase 2 message/iovec count findings with all proven upstream limits.', 'Zosúlaď zistenia o počte správ a iovec s preukázanými limitmi na vyšších vrstvách.', ['Both commands traced end to end', 'Arithmetic and conversions reconciled', 'Enforced limits distinguished from conventions', 'Unknown edges and counter-evidence listed'], ['Oba príkazy sledované end-to-end', 'Zosúladená aritmetika a konverzie', 'Oddelené vynucované limity od konvencií', 'Vymenované neznáme hrany a protidôkazy']),
  },
  {
    id: 'bsdsocket-descriptor-transport-contract',
    number: '2.0',
    icon: 'network',
    color: '#ef4444',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Descriptor Transport and Zero-Length Contract',
    output: 'BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md',
    prompt: `AI TASK 2.0 — BSDSOCKET DESCRIPTOR TRANSPORT AND ZERO-LENGTH CONTRACT
Objective: independently establish the transport-level pointer/length contract relevant to the Phase 2 zero-length descriptor investigation.
Inputs (exact repository paths):
- reports/bsdsocket-zero-length-descriptor-read/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md
- reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md
- reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md
- reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md
Tasks:
1. Identify the exact IPC transport and descriptor forms used by the selected bsdsocket commands.
2. Trace descriptor address, declared size, direction, mapping and ownership from client construction to server handler.
3. Verify zero-length behavior separately for each descriptor kind; do not transfer rules between HIPC, CMIF, mapped and copied buffers.
4. Compare client-side descriptor construction with server-side decode and any kernel/IPC contract evidence actually present.
5. Reconcile the Phase 2 first-read ordering with the proven transport contract and explain what pointer validity does and does not guarantee.
6. Produce a command-by-command evidence table and identify missing build-matched client/server artifacts.
Required verdict: ZERO_LENGTH_CONTRACT_PROVEN, TRANSPORT_RULE_ONLY, CONTRACT_UNKNOWN or UNKNOWN.
No malformed IPC, console probing or assumptions imported from unrelated Horizon versions.
${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md`,
    text: taskText('Prove descriptor pointer/length semantics at the transport boundary for bsdsocket.', 'Preukáž význam ukazovateľa a dĺžky deskriptora na transportnej hranici bsdsocket.', ['Descriptor kinds identified exactly', 'Client and server paths compared', 'Zero-length behavior separated by transport', 'Pointer validity limits documented'], ['Presne určené typy deskriptorov', 'Porovnané cesty klienta a servera', 'Správanie nulovej dĺžky oddelené podľa transportu', 'Zdokumentované limity platnosti ukazovateľa']),
  },
  {
    id: 'bsdsocket-retail-command-path-proof',
    number: '3.0',
    icon: 'ipc',
    color: '#38c8f0',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'bsdsocket: Retail Command Path and Caller Constraints',
    output: 'BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md',
    prompt: `AI TASK 3.0 — BSDSOCKET RETAIL COMMAND PATH AND CALLER CONSTRAINTS
Objective: close the remaining gap between the Phase 2 service-binding map and a proven retail client-to-handler path for commands 0x1d and 0x1e.
Inputs (exact repository paths):
- reports/bsdsocket-retail-service-reachability/BSDSOCKET_RETAIL_REACHABILITY.md
- reports/bsdsocket-end-to-end-count-contract/BSDSOCKET_END_TO_END_COUNT_CONTRACT.md (if available; otherwise mark that branch UNKNOWN)
- reports/bsdsocket-descriptor-transport-contract/BSDSOCKET_DESCRIPTOR_TRANSPORT_CONTRACT.md (if available; otherwise mark that branch UNKNOWN)
- reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md
- reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md
Tasks:
1. Trace service acquisition, session creation, command construction and dispatch for 0x1d and 0x1e using matching artifacts.
2. Identify concrete retail clients and distinguish observed callers from hypothetical clients.
3. Reconcile service ACLs, registration, command dispatch, caller permissions and actual client callsites as separate facts.
4. Verify whether the relevant client can supply the audited count/descriptor fields and under which preconditions.
5. Keep nsd:a/nsd:u and build variants separate; do not infer a client path from an ACL or command-table entry.
6. Provide a reachability graph with every edge labelled VERIFIED, INFERRED, NOT TESTED or UNKNOWN.
Required verdict: RETAIL_PATH_CONFIRMED, RETAIL_PATH_NOT_ESTABLISHED, PARTIAL or UNKNOWN.
No attempts to bypass access controls or send malformed requests.
${common}
OUTPUT FILE (REQUIRED): BSDSOCKET_RETAIL_COMMAND_PATH_PROOF.md`,
    text: taskText('Trace concrete retail callers and constraints for bsdsocket message-vector commands.', 'Sleduj konkrétnych retail volajúcich a obmedzenia príkazov bsdsocket pre vektory správ.', ['Client-to-handler path traced', 'Caller-controlled fields established or UNKNOWN', 'ACL and reachability kept distinct', 'All graph edges evidence-labelled'], ['Sledovaná cesta klient-handler', 'Polia ovládané klientom preukázané alebo UNKNOWN', 'Oddelené ACL a dosiahnuteľnosť', 'Všetky hrany grafu označené dôkazmi']),
  },
  {
    id: 'wc01-vtable-relocation-target-resolution',
    number: '4.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'WC-01: XPath Vtable Relocation and +0xa0 Target Resolution',
    output: 'WC01_VTABLE_RELOCATION_TARGETS.md',
    prompt: `AI TASK 4.0 — WC-01 XPATH VTABLE RELOCATION AND +0xa0 TARGET RESOLUTION
Objective: resolve the currently UNKNOWN target set for XPath-related virtual dispatch at vtable slot +0xa0 using the exact matching relocation-bearing artifact.
Inputs (exact repository paths):
- reports/wc01-xpath-virtual-dispatch/WC01_XPATH_VIRTUAL_DISPATCH.md
- reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md
- reports/wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md
- Existing exact core_3 webkit_wkc NROs, relocation-bearing sections, symbol maps and hash manifests referenced by those reports
Tasks:
1. Re-identify exact NROs by filename, build label, byte size and SHA-256 before analysis.
2. Recover the complete relocation-bearing vtable region; document relocation types, addends, load-bias assumptions and the exact reconstruction algorithm.
3. Enumerate the relevant XPath vtables and resolve every slot +0xa0 target without relying on raw unrelocated byte matches.
4. Verify each target's function boundary, CFI entry, symbol identity (if available), and address convention.
5. Keep core_0/core_3 and firmware versions separate; no cross-build offset transfer.
6. Reconcile the earlier UNKNOWN finding and include negative-search coverage and counter-evidence.
Required verdict: VTABLE_TARGETS_RESOLVED, TARGET_SET_PARTIAL or UNKNOWN.
This is static analysis only. Do not execute binaries or attempt OOM/crash tests.
${common}
OUTPUT FILE (REQUIRED): WC01_VTABLE_RELOCATION_TARGETS.md`,
    text: taskText('Resolve XPath vtable +0xa0 targets from relocation-bearing WebKit artifacts.', 'Urči ciele XPath vtable +0xa0 z WebKit artefaktov s relokáciami.', ['Relocation method reproducible', 'All scoped +0xa0 targets enumerated', 'Function boundaries and hashes verified', 'Core/build boundaries preserved'], ['Reprodukovateľná metóda relokácií', 'Vymenované všetky ciele +0xa0 v rozsahu', 'Overené hranice funkcií a hashe', 'Zachované hranice jadier a buildov']),
  },
  {
    id: 'wc01-xpath-page-to-sink-reachability',
    number: '5.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'WC-01: XPath Page-to-Sink Reachability Proof',
    output: 'WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md',
    prompt: `AI TASK 5.0 — WC-01 XPATH PAGE-TO-SINK REACHABILITY PROOF
Objective: determine whether page-controlled XPath input can reach the specific allocation/null-use sink after the vtable target set is resolved.
Inputs (exact repository paths):
- reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md
- reports/wc01-xpath-virtual-dispatch/WC01_XPATH_VIRTUAL_DISPATCH.md
- reports/wc01-vtable-relocation-target-resolution/WC01_VTABLE_RELOCATION_TARGETS.md (if available; otherwise target branch UNKNOWN)
- reports/wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md
Tasks:
1. Build a single evidence graph from page input and JavaScript API exposure through XPath parsing/evaluation, virtual dispatch, candidate target and allocation/use site.
2. Verify each call edge and data-flow edge independently; distinguish direct calls, virtual calls, callbacks and inferred semantic names.
3. Establish whether the page controls the relevant XPath expression and whether the target is selected under ordinary supported operation.
4. Identify guards, feature flags, null checks, error paths and alternative dispatch targets.
5. Reconcile 23.0.0/23.5.0 evidence without transferring conclusions to 23.6.0 or another build.
6. If any edge is absent, mark it UNKNOWN and specify the exact binary or runtime log needed; do not fill gaps by analogy.
7. Propose a benign validation plan only if static evidence is insufficient; do not execute it.
Required verdict: PAGE_TO_SINK_CONFIRMED, STATIC_PATH_ONLY, PATH_NOT_ESTABLISHED or UNKNOWN.
No OOM induction, crash claims, exploit development or console testing.
${common}
OUTPUT FILE (REQUIRED): WC01_XPATH_PAGE_TO_SINK_REACHABILITY.md`,
    text: taskText('Join the page-facing XPath input path to the candidate allocation sink, or identify the missing edge.', 'Prepoj vstup XPath ovládaný stránkou s kandidátnym alokačným sinkom alebo urč chýbajúcu hranu.', ['Page API and XPath data flow traced', 'Virtual target independently evidenced', 'Guards and alternative targets checked', 'Missing edges remain UNKNOWN'], ['Sledované API stránky a XPath dáta', 'Nezávisle doložený virtuálny cieľ', 'Preverené ochrany a alternatívne ciele', 'Chýbajúce hrany ostávajú UNKNOWN']),
  },
  {
    id: 'wc01-serializer-runtime-binding-exposure',
    number: '6.0',
    icon: 'layers',
    color: '#f59e0b',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'WC-01: Serializer Runtime Binding and Page Exposure',
    output: 'WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md',
    prompt: `AI TASK 6.0 — WC-01 SERIALIZER RUNTIME BINDING AND PAGE EXPOSURE
Objective: determine whether the statically recovered XMLSerializer/serializeToString binding is actually registered and exposed to page script in the scoped retail WebKit builds.
Inputs (exact repository paths):
- reports/wc01-serializer-binding-audit/WC01_SERIALIZER_BINDING_AUDIT.md
- reports/wc01-page-reachability/WC01_PAGE_REACHABILITY_AUDIT.md
- reports/wc01-xpath-virtual-dispatch/WC01_XPATH_VIRTUAL_DISPATCH.md
- Exact matching core_0/core_3 WebKit, BrowserDll and applet artifacts referenced by the reports
Tasks:
1. Trace binding descriptor, registration table, initialization caller and JavaScript global/interface exposure.
2. Distinguish compiled binding presence, registration, feature-flag gating, runtime object creation and page-observable API exposure.
3. Trace the exact argument conversion and wrapper path into the serializer implementation and allocation site.
4. Compare core_0 and core_3 independently, including build hashes and symbol/address conventions.
5. Identify whether page-controlled strings and DOM state reach the relevant allocation; separate static data flow from runtime reachability.
6. Record negative searches and missing host/applicable applet artifacts; no similarly named substitute.
Required verdict: PAGE_API_EXPOSURE_CONFIRMED, BINDING_PRESENT_EXPOSURE_UNKNOWN, NOT_EXPOSED_FOR_SCOPE or UNKNOWN.
No runtime exploitability, crash or OOM claim without independent evidence.
${common}
OUTPUT FILE (REQUIRED): WC01_SERIALIZER_RUNTIME_BINDING_EXPOSURE.md`,
    text: taskText('Verify runtime registration and page exposure of the statically identified serializer binding.', 'Over registráciu a sprístupnenie staticky identifikovaného serializer bindingu stránke.', ['Descriptor-to-registration path mapped', 'Feature gates and host initialization checked', 'Page exposure distinguished from compiled code', 'Core/build scope and unknowns explicit'], ['Zmapovaná cesta descriptor-registrácia', 'Preverené feature flagy a inicializácia hostiteľa', 'Oddelené sprístupnenie stránky od skompilovaného kódu', 'Jasný rozsah jadier/buildov a neznáme']),
  },
  {
    id: 'peer-wkc-host-registration-coverage',
    number: '7.0',
    icon: 'layers',
    color: '#a78bfa',
    priority: 'medium',
    status: 'active',
    assignee: null,
    title: 'Peer_WKC: Host-Applet Registration Coverage',
    output: 'PEER_WKC_HOST_REGISTRATION_COVERAGE.md',
    prompt: `AI TASK 7.0 — PEER_WKC HOST-APPLET REGISTRATION COVERAGE
Objective: establish which shipped web applet hosts register each Peer_WKC callback table, especially pasteboard, across the exact available builds.
Inputs (exact repository paths):
- reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md
- reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md
- reports/peer-wkc-provider-callers/PEER_WKC_PROVIDER_CALLERS.md
- reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md
- reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md
Tasks:
1. Inventory all available web applet NSOs/NPDMs and their build labels; record hashes and sizes.
2. Enumerate imports, relocations and callsites for all five callback setters in every available host.
3. Bind each host to the exact peer_wkc/webkit_wkc NRO hashes using NRR or equivalent local evidence.
4. Determine which callback tables are constructed, passed, left zero-initialized or cleared by each host.
5. Treat absence as scoped only to the fully enumerated artifact set; list missing applets/builds explicitly.
6. Separate applet identity, registration presence, exactly-once behavior and runtime reachability.
Required verdict: HOST_COVERAGE_COMPLETE_FOR_SCOPE, REGISTRATION_PARTIAL or UNKNOWN.
Do not infer that an unlisted applet never registers a callback.
${common}
OUTPUT FILE (REQUIRED): PEER_WKC_HOST_REGISTRATION_COVERAGE.md`,
    text: taskText('Map callback registration across the available retail web applet hosts and builds.', 'Zmapuj registráciu callbackov naprieč dostupnými retail web appletmi a buildmi.', ['Host inventory and hashes complete for scope', 'Setter imports and callsites enumerated', 'NRR-to-NRO binding evidenced', 'Absence claims strictly scoped'], ['Inventár hostiteľov a hashov v rozsahu', 'Vymenované importy a callsites setterov', 'Doložené väzby NRR na NRO', 'Tvrdenia o absencii striktne ohraničené']),
  },
  {
    id: 'peer-wkc-callback-lifetime-synchronization',
    number: '8.0',
    icon: 'layers',
    color: '#a78bfa',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'Peer_WKC: Callback Lifetime and Teardown Synchronization',
    output: 'PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md',
    prompt: `AI TASK 8.0 — PEER_WKC CALLBACK LIFETIME AND TEARDOWN SYNCHRONIZATION
Objective: determine whether callback target and provider lifetimes are protected across registration, replacement, clearing, invocation and host teardown.
Inputs (exact repository paths):
- reports/peer-wkc-callback-setter-callers/PEER_WKC_CALLBACK_CALLERS.md
- reports/peer-wkc-provider-teardown-lifetime/PEER_WKC_PROVIDER_TEARDOWN.md
- reports/peer-wkc-table-construction/PEER_WKC_TABLE_CONSTRUCTION.md
- reports/peer-wkc-lifecycle-ownership/PEER_WKC_LIFECYCLE_OWNERSHIP.md
- reports/peer-wkc-provider-lifecycle/PEER_WKC_PROVIDER_LIFECYCLE.md
- reports/peer-wkc-host-registration-coverage/PEER_WKC_HOST_REGISTRATION_COVERAGE.md (if available; otherwise host-coverage branch UNKNOWN)
Tasks:
1. Reconstruct each setter's write/clear behavior and every observed consumer read/dispatch path.
2. Identify the true owner of each callback table and every pointer-valued field; distinguish code pointers from context/object pointers.
3. Trace provider creation, retain/release, replacement, deregistration, destruction and module unload.
4. Search for locks, atomics, refcounts, thread-affinity constraints, barriers and quiescence; state the exact inspected scope.
5. Determine whether a callback can execute concurrently with table mutation or provider destruction; do not infer concurrency from lock-free code alone.
6. Reconcile the Phase 2 UNKNOWN verdict with new evidence and include counterexamples/alternative safe designs.
7. Propose a benign project-owned test only for residual questions; do not execute teardown races or malformed callbacks.
Required verdict: LIFETIME_PROVEN_FOR_SCOPE, LIFETIME_GAP_PROVEN, PARTIAL or UNKNOWN.
No use-after-free, race or vulnerability claim without a complete ownership, synchronization and reachability chain.
${common}
OUTPUT FILE (REQUIRED): PEER_WKC_CALLBACK_LIFETIME_SYNCHRONIZATION.md`,
    text: taskText('Trace callback ownership and synchronization through replacement and teardown.', 'Sleduj vlastníctvo callbackov a synchronizáciu počas výmeny a ukončenia.', ['Table owners and pointer fields classified', 'Mutation and consumer paths mapped', 'Concurrency and teardown synchronization checked', 'No unsupported UAF/race claim'], ['Určení vlastníci tabuliek a typy ukazovateľov', 'Zmapované zmeny a cesty konzumentov', 'Preverená synchronizácia súbehu a teardownu', 'Bez nepodloženého UAF/race tvrdenia']),
  },
  {
    id: 'ipc-cmif-command-descriptor-matrix',
    number: '9.0',
    icon: 'ipc',
    color: '#38c8f0',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'IPC: Build-Matched CMIF Command and Descriptor Matrix',
    output: 'IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md',
    prompt: `AI TASK 9.0 — IPC BUILD-MATCHED CMIF COMMAND AND DESCRIPTOR MATRIX
Objective: replace broad descriptor assumptions with a build-matched, command-specific CMIF request/descriptor matrix for the already audited bsdsocket, fsp-srv and nifm paths.
Inputs (exact repository paths):
- reports/ipc-cmif-descriptor-boundary-audit/IPC_CMIF_DESCRIPTOR_BOUNDARY_AUDIT.md
- reports/ipc-dispatch-auth-boundaries/IPC_DISPATCH_AUTH_BOUNDARIES.md
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md
- reports/ipc-client-callsite-survey/IPC_CLIENT_CALLSITE_SURVEY.md
- reports/bsdsocket-zero-length-descriptor-read/BSDSOCKET_ZERO_LENGTH_BUFFER_AUDIT.md
- reports/bsdsocket-retail-service-reachability/BSDSOCKET_RETAIL_REACHABILITY.md
- Existing exact fsp-srv and nifm client/server reports cited by the named IPC reports
Tasks:
1. Select a bounded set of commands with both client and server evidence; justify every selection.
2. Reconstruct raw HIPC message layout, CMIF header/domain metadata, descriptors, handles and buffer mapping separately.
3. Record per command descriptor type, count, size, direction, alignment, address/size encoding and ownership evidence.
4. Match client construction to server decode for the same firmware/build; do not combine unrelated versions.
5. Correct earlier descriptor-size/direction/ownership statements where context or vtable evidence was insufficient.
6. Explicitly identify commands for which only one side exists; mark the missing side UNKNOWN.
7. Include machine-readable TSV/CSV matrix and a minimal reproducibility script if practical.
Required verdict: COMMAND_MATRIX_RECONCILED, PARTIAL or UNKNOWN.
Static protocol audit only; no malformed IPC or access-control bypass.
${common}
OUTPUT FILE (REQUIRED): IPC_CMIF_COMMAND_DESCRIPTOR_MATRIX.md`,
    text: taskText('Build a command-specific CMIF descriptor matrix from matched client and server evidence.', 'Vytvor maticu CMIF deskriptorov pre konkrétne príkazy z párovaných dôkazov klienta a servera.', ['Bounded command set justified', 'Client/server builds matched', 'Descriptor semantics recorded per command', 'Unsupported fields remain UNKNOWN'], ['Odôvodnený obmedzený výber príkazov', 'Spárované buildy klienta a servera', 'Význam deskriptorov zaznamenaný pre každý príkaz', 'Nepodložené polia ostávajú UNKNOWN']),
  },
  {
    id: 'firmware-236-package2-component-reproducibility',
    number: '10.0',
    icon: 'lock',
    color: '#22c55e',
    priority: 'high',
    status: 'active',
    assignee: null,
    title: 'Firmware: 23.6.0 Package2/INI1 Component Reproducibility',
    output: 'FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md',
    prompt: `AI TASK 10.0 — FIRMWARE 23.6.0 PACKAGE2/INI1 COMPONENT REPRODUCIBILITY
Objective: close the artifact-provenance gaps that block reliable 23.6.0 component attribution, especially embedded FS.kip1/SPL.kip1 and the build-matched binaries required by Phase 3.
Inputs (exact repository paths):
- reports/firmware-artifact-provenance-reproducibility/FIRMWARE_236_ARTIFACT_PROVENANCE.md
- reports/artifact-identity-and-filesystem-gap/ARTIFACT_IDENTITY_FILESYSTEM_GAP.md
- reports/artifact-acquisition-236/ARTIFACT_ACQUISITION_236.md
- reports/ipc-server-dispatch-decode_v3/IPC_SERVER_DISPATCH_DECODE.md
- Existing bsdsocket, WebKit and Peer_WKC artifact manifests cited by those reports
Tasks:
1. Reconcile the exact source archive/container identity, Package2 identity, INI1 contents and extracted KIP1 component identities.
2. Demonstrate the FS.kip1 and SPL.kip1 extraction path from Package2/INI1; do not search only for standalone NCAs or label embedded components ABSENT.
3. Recompute file sizes and SHA-256 for each available input/output and compare against recorded manifests.
4. Separate archive identity, internal build consistency, Nintendo cryptographic authenticity and physical-console attribution.
5. Identify exact build-matched 23.6.0 server, BrowserDll, applet and client artifacts needed for Tasks 1-9; distinguish available, missing, stale-hash and carried-forward files.
6. Provide a reproducible extraction/verification manifest and dependency matrix; do not request or expose console keys, secrets or copyrighted firmware contents.
Required verdict: PACKAGE2_COMPONENTS_REPRODUCED, PROVENANCE_PARTIAL or UNKNOWN.
Do not claim authenticity from filenames, directory labels or a matching hash alone.
${common}
OUTPUT FILE (REQUIRED): FIRMWARE_236_PACKAGE2_COMPONENT_REPRODUCIBILITY.md`,
    text: taskText('Reproduce Package2/INI1 component extraction and verify the 23.6.0 evidence inventory.', 'Zopakuj extrakciu komponentov Package2/INI1 a over inventár dôkazov 23.6.0.', ['Package2 and INI1 chain documented', 'Embedded FS/SPL KIP1 identities verified', 'Hashes and provenance claims reconciled', 'Build dependency matrix delivered'], ['Zdokumentovaný reťazec Package2 a INI1', 'Overené identity vložených FS/SPL KIP1', 'Zosúladené hashe a tvrdenia o pôvode', 'Dodaná matica závislostí buildov']),
  },
];

export const noteEn = "WC-01 console testing remains restricted to Discord #tests-and-results. Upload ALL generated supporting files with the main report.";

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
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Submitted",
    viewReport: "View report",
    status: { active: "Active", 'in-progress': "In progress", done: "Done" },
    commonTitle: "Common Requirements for All Tasks",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Note",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 3 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    badFileType: "Tento typ súboru nie je povolený (binárne spustiteľné súbory sú blokované; skripty ako text sú povolené).",
    submitted: "Odovzdané",
    viewReport: "Zobraziť report",
    status: { active: "Aktívna", 'in-progress': "Prebieha", done: "Hotová" },
    commonTitle: "Spoločné požiadavky pre všetky úlohy",
    common: ["Zdokumentovať potvrdené pozorovania (len fakty)", "Poskytnúť dôkazy (adresy, offsety, inštrukcie, referencie, hashe)", "Priložiť call graph (relevantné funkcie a vzťahy)", "Uviesť nevyriešené otázky", "Poskytnúť jasný záver: CONFIRMED, REFUTED alebo UNKNOWN"],
    noteTitle: "Poznámka",
    note: "Tieto úlohy bežia paralelne s WC-01, ktorá zostáva samostatným vyšetrovaním s vysokou prioritou (XPath virtual dispatch).",
    metaTitle: "Výskumné úlohy — PROJECT ZERO | Bezpečnostný výskum Nintendo Switch Mariko",
    metaDescription: "Current PROJECT ZERO Research Phase 2 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Enviado",
    viewReport: "Ver informe",
    status: { active: "Activa", 'in-progress': "En curso", done: "Hecha" },
    commonTitle: "Requisitos comunes para todas las tareas",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Nota",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 2 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Eingereicht",
    viewReport: "Bericht ansehen",
    status: { active: "Aktiv", 'in-progress': "Läuft", done: "Fertig" },
    commonTitle: "Gemeinsame Anforderungen für alle Aufgaben",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Hinweis",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 2 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Soumis",
    viewReport: "Voir le rapport",
    status: { active: "Active", 'in-progress': "En cours", done: "Terminée" },
    commonTitle: "Exigences communes à toutes les tâches",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Note",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 2 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "Enviado",
    viewReport: "Ver relatório",
    status: { active: "Ativa", 'in-progress': "Em curso", done: "Concluída" },
    commonTitle: "Requisitos comuns a todas as tarefas",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "Nota",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 2 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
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
    badFileType: "That file type is not accepted (binary executables are blocked; scripts as text are accepted).",
    submitted: "提出済み",
    viewReport: "レポートを見る",
    status: { active: "進行可能", 'in-progress': "進行中", done: "完了" },
    commonTitle: "全タスク共通要件",
    common: ["Document confirmed observations (facts only)", "Provide evidence (addresses, offsets, instructions, references, hashes)", "Include a call graph (relevant functions and relationships)", "List unresolved questions", "Provide a clear conclusion: CONFIRMED, REFUTED or UNKNOWN"],
    noteTitle: "注記",
    note: "WC-01 console testing lives only in Discord #tests-and-results, not on this page. Upload ALL files your AI generated, not only the main report.",
    metaTitle: "Research Tasks — PROJECT ZERO | Nintendo Switch Mariko Security Research",
    metaDescription: "Current PROJECT ZERO Research Phase 2 tasks for Nintendo Switch Mariko: bsdsocket three-handler input audit, I18N runtime/23.6.0 identity, fsp-srv dispatch, csrng output audit, nifm client artifacts, lp2p remaining commands, fsp-srv path handler audit.",
  },
};
