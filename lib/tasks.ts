import { locales, type Locale } from '@/lib/content';
export type TaskStatus = 'active' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskIcon = 'network' | 'lock' | 'certificate' | 'layers' | 'ipc' | 'nfc' | 'i18n';
export interface TaskText { description: string; checklist: string[]; }
export interface ResearchTask { id: string; number: string; title: string; summary?: string; prompt: string; output: string; priority: TaskPriority; phase?: number; tags?: string[]; icon: TaskIcon; color: string; status: TaskStatus; assignee: string | null; assigneeDiscord?: string | null; reportUrl?: string | null; updatedAt?: string; createdAt?: string; due?: string; reviewed?: boolean; text: Record<Locale, TaskText>; }
function taskText(description: string, checklist: string[]): Record<Locale, TaskText> { return Object.fromEntries(locales.map((l) => [l, { description, checklist }])) as Record<Locale, TaskText>; }
const rules = ' Work only on your own device / own firmware dump. Static analysis first; do not run untrusted payloads. Never include secrets, keys, tokens or personal data in the report. Separate confirmed facts, strong inferences, and speculation. Cite exact functions, addresses, offsets, and evidence files. Mark negative results clearly. Submit one self-contained English Markdown report with hashes/provenance and a verdict at the top.';
function task(number: number, id: string, title: string, icon: TaskIcon, color: string, tags: string[], output: string, description: string, checklist: string[], prompt: string): ResearchTask { return { id, number: String(number), title, summary: description, prompt: prompt + rules, output, priority: 'high', phase: 6, tags, icon, color, status: 'active', assignee: null, assigneeDiscord: null, reportUrl: null, updatedAt: '2026-12-30', createdAt: '2026-12-30', due: '2027-03-31', reviewed: false, text: taskText(description, checklist) }; }
const checklist = ['Read the full prompt before starting', 'Static analysis first; cite exact evidence', 'Separate confirmed / inferred / speculative', 'Submit one English Markdown report with verdict at top'];
export const researchTasks: ResearchTask[] = [
 task(1,'phase6-1-wc01-page-to-native-exposure','WC-01 Page-to-Native Execution and Exposure Closure','layers','#7c5cff',['WC-01','WebKit','page-to-native','exposure'],'PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md','Prove or refute a complete page-to-native chain: entry trigger, receiver ownership, and memory-unsafe consequence, or formally close WC-01 as non-page-reachable.',checklist,`PHASE 6 TASK 1 — WC-01 PAGE-TO-NATIVE EXECUTION AND EXPOSURE CLOSURE

CONTEXT
Previous reports established that WC-01 is a real 4,704-byte object with vtable VA 0x7102e3cd90, slots +0x70 through +0x90, and a real serializer call at 0x71009b5d00 through slot +0x80. The original XPath hypothesis was refuted: slot +0x80's XPath-like argument is a service-name-like string. The serializer requires receiver ownership and lifetime validation. WebKit JavaScript/XPath exposure, the WC-01 entry trigger, and any memory-unsafe consequence remain unproven.

OBJECTIVE
Prove or refute a complete page-to-native chain from browser-controlled input to a WC-01 virtual call, including receiver ownership and a memory-safety consequence. If no such chain exists, formally close WC-01 as non-page-reachable or not presently exploitable.

REQUIRED WORK
1. Enumerate all static constructors, allocators, factories, deserializers, and registration paths that create or publish WC-01 objects.
2. Enumerate all callers of WC-01 vtable slots +0x70, +0x78, +0x80, +0x88, and +0x90.
3. For each caller, trace backward to the nearest external trigger: web page, JavaScript binding, DOM/XPath API, IPC, file parser, network service, or internal-only caller.
4. Determine whether a web page can create, obtain, replace, corrupt, or influence a WC-01 receiver or its vtable pointer.
5. Determine whether browser-controlled strings, lengths, counts, node types, or object identities reach the serializer or any WC-01 slot.
6. Analyse receiver lifetime: allocation, reference counting, ownership transfer, destruction, stale-reference possibility, and type-confusion possibility.
7. Inspect every WC-01 slot and reachable callee for unsafe memory operations, unchecked lengths/counts, integer overflow, OOB access, UAF, double free, type confusion, or unchecked casts.
8. Distinguish a native internal API from a page-exposed API. Do not infer JavaScript reachability from WebKit proximity.
9. Reconcile all prior WC-01 reports and explicitly correct any superseded claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_01_WC01_PAGE_TO_NATIVE_EXPOSURE.md

REQUIRED SECTIONS
- Verdict
- WC-01 object and vtable summary
- Constructors and publication paths
- Complete slot-caller inventory
- External-trigger trace
- Receiver ownership and lifetime
- Browser-controlled data trace
- Memory-safety analysis
- Complete exploitability chain or exact broken link
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- Every WC-01 slot caller is listed or explicitly marked unresolved.
- Every claimed external trigger has a complete call/data-flow chain.
- Receiver ownership is proven, not assumed.
- A vulnerability is claimed only if attacker control, reachable unsafe operation, and consequence are all demonstrated.
- If the chain is broken, identify the exact missing link and recommend closing or downgrading WC-01.

Do not repeat the refuted XPath claim. Do not claim exploitability from vtable presence alone.`),
 task(2,'phase6-2-bsd-pre-handler-allocation','BSD Pre-Handler Allocation and Input Contract Closure','network','#00c2a8',['BSD','allocation','descriptor','input-validation'],'PHASE6_02_BSD_PRE_HANDLER_ALLOCATION.md','Trace allocation, descriptor parsing, and input validation before BSD command dispatch to find any pre-handler memory-safety boundary.',checklist,`PHASE 6 TASK 2 — BSD PRE-HANDLER ALLOCATION AND INPUT CONTRACT CLOSURE

CONTEXT
Previous BSD reports established a 1,184-entry dispatch table, approximately 1,175 populated handlers, a 16-byte input header, descriptor-table-based buffer mapping, validation in 0x710001a3c0, and a safe copy helper 0x7100019f50. Client reachability and command authorization remain incomplete. The highest-risk unresolved area is allocation, descriptor parsing, and input validation before command dispatch.

OBJECTIVE
Determine whether attacker-controlled BSD input can cause unsafe allocation, descriptor parsing, mapping, copying, or dispatch before or during handler entry.

REQUIRED WORK
1. Reconstruct the complete BSD receive path from transport entry to command dispatch.
2. Identify every allocation whose size depends on attacker-controlled header fields, descriptor fields, counts, lengths, or command IDs.
3. Check integer overflow, truncation, signedness, alignment, minimum/maximum size, and allocation-failure handling.
4. Reconstruct descriptor parsing and mapping, including descriptor count, type, offset, length, permissions, and duplicate/overlapping descriptors.
5. Verify exactly which fields are validated by 0x710001a3c0 and which fields remain unvalidated.
6. Trace the safe copy helper 0x7100019f50 and identify any copy path that bypasses it.
7. Determine whether malformed input can reach dispatch with inconsistent header, descriptor, or buffer state.
8. Analyse error paths for leaks, double free, UAF, stale mappings, or partially initialized objects.
9. Separate client-reachable commands from internal or privileged commands where evidence permits.
10. Reconcile prior BSD reports and correct superseded reachability or validation claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_02_BSD_PRE_HANDLER_ALLOCATION.md

REQUIRED SECTIONS
- Verdict
- Complete receive-to-dispatch path
- Input and descriptor structures
- Attacker-controlled allocation inventory
- Validation matrix
- Copy-path analysis
- Error-path lifetime analysis
- Reachability and authorization status
- Candidate vulnerabilities or exact closure reasoning
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- Every attacker-sized allocation is listed with its size expression and validation.
- Every descriptor field is classified as validated, partially validated, or unvalidated.
- Every copy path is identified.
- No vulnerability is claimed without attacker control, reachable unsafe operation, and consequence.
- If the pre-handler boundary is safe, state the exact checks that close it.

Do not repeat the full handler inventory unless needed to prove reachability.`),
 task(3,'phase6-3-peer-wkc-cross-variant-teardown','Peer_WKC Registration and Teardown Closure','layers','#ff7a59',['Peer_WKC','callback','lifecycle','teardown'],'PHASE6_03_PEER_WKC_REGISTRATION_TEARDOWN.md','Resolve Peer_WKC registration, callback ownership, and teardown across variants, including use-after-free and double-registration risks.',checklist,`PHASE 6 TASK 3 — PEER_WKC CROSS-VARIANT REGISTRATION AND TEARDOWN CLOSURE

CONTEXT
Previous reports refuted the original Peer_WKC ownership hypothesis and established a 0x98-byte object, vtable VA 0x7102e2b6c0, 44 registration call sites, callback slots +0x10/+0x18/+0x20/+0x28, and ownership through [x8+0x60]. External lifecycle, teardown, finalization, and cross-variant consistency remain unresolved.

OBJECTIVE
Determine whether Peer_WKC registration, callback invocation, teardown, or finalization can produce UAF, double free, stale callback invocation, type confusion, or another memory-safety issue.

REQUIRED WORK
1. Inventory all Peer_WKC constructors, allocators, registration sites, unregistration sites, destructors, and finalizers.
2. For each of the 44 registration sites, identify the owner, callback object, context pointer, lifetime guarantee, and teardown path.
3. Trace callback slots +0x10, +0x18, +0x20, and +0x28 from registration to invocation.
4. Determine whether callbacks can run after owner destruction, during teardown, or concurrently with finalization.
5. Check reference counting, weak references, locks, generation counters, and nulling of callback/context pointers.
6. Analyse duplicate registration, replacement registration, failed registration, and partial-registration error paths.
7. Compare all available firmware/module variants and identify inconsistent ownership or teardown behaviour.
8. Determine the external trigger, if any, that creates, registers, invokes, or destroys Peer_WKC objects.
9. Reconcile all prior Peer_WKC reports and explicitly retire refuted ownership claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_03_PEER_WKC_REGISTRATION_TEARDOWN.md

REQUIRED SECTIONS
- Verdict
- Object, vtable, and ownership model
- Registration-site inventory
- Callback invocation paths
- Teardown and finalization paths
- Lifetime and concurrency analysis
- Error and duplicate-registration paths
- Cross-variant comparison
- External-trigger analysis
- Candidate vulnerabilities or exact closure reasoning
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- All 44 registration sites are classified.
- Every callback slot has an ownership and lifetime verdict.
- Teardown is traced to final release.
- Cross-variant differences are explicitly listed.
- A vulnerability is claimed only with a complete trigger-to-consequence chain.

Do not repeat the refuted original ownership hypothesis as if it were current.`),
 task(4,'phase6-4-nfc-input-parser-provenance','NFC Physical Input-to-Parser Provenance Closure','nfc','#ffb020',['NFC','parser','provenance','physical-input'],'PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md','Trace physical NFC input through transport and framing into parsers to prove attacker control or close the surface.',checklist,`PHASE 6 TASK 4 — NFC PHYSICAL INPUT-TO-PARSER PROVENANCE CLOSURE

CONTEXT
Previous reports identified NFC-related modules, transport boundaries, and parser candidates, but did not prove a complete chain from physically supplied NFC data to a memory-unsafe parser operation. Parser presence alone is not evidence of attacker control.

OBJECTIVE
Prove or refute that attacker-controlled NFC tag/card data reaches a parser with unsafe length, count, offset, type, or lifetime handling.

REQUIRED WORK
1. Inventory NFC modules, services, drivers, transports, and parser entry points.
2. Trace data from the physical NFC interface through firmware/driver/service layers to each parser.
3. Identify framing, APDU, NDEF, TLV, or vendor-specific record parsing.
4. For each parser, list attacker-controlled fields: lengths, counts, offsets, types, nested records, and payloads.
5. Check bounds validation, integer overflow, recursion/nesting limits, allocation sizing, copying, and error handling.
6. Determine whether malformed or truncated records can reach unsafe operations.
7. Analyse object lifetime across asynchronous NFC events, tag removal, timeout, and cancellation.
8. Separate data supplied by a physical tag from data generated internally or supplied by a privileged process.
9. Reconcile prior NFC reports and remove unsupported parser-reachability claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_04_NFC_INPUT_TO_PARSER_PROVENANCE.md

REQUIRED SECTIONS
- Verdict
- NFC component inventory
- Physical-input-to-parser data flow
- Parser and record-format inventory
- Attacker-controlled field matrix
- Bounds and allocation analysis
- Asynchronous lifetime analysis
- Candidate vulnerabilities or exact closure reasoning
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- Every parser claim includes a complete provenance chain.
- Every attacker-controlled length/count/offset is classified by validation status.
- Tag-removal and asynchronous error paths are analysed.
- No vulnerability is claimed from parser presence alone.
- If physical input cannot reach an unsafe parser, identify the exact blocking boundary.

Do not treat internal test data or privileged IPC data as physical NFC input.`),
 task(5,'phase6-5-settings-ipc-value-consumer','Settings IPC Value-to-Consumer Audit','ipc','#4da3ff',['Settings','IPC','authorization','value-trace'],'PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md','Audit Settings IPC values from producer to consumer for type, length, range, and authorization mismatches.',checklist,`PHASE 6 TASK 5 — SETTINGS IPC VALUE-TO-CONSUMER AUDIT

CONTEXT
Previous reports mapped parts of the Settings IPC surface but did not complete a value-by-value trace from IPC producer to final consumer. The main unresolved risk is a mismatch between the type, length, range, or authorization assumptions at the IPC boundary and those at the consumer.

OBJECTIVE
Determine whether a lower-privileged or otherwise untrusted Settings IPC caller can supply a value that causes unsafe behaviour in a downstream consumer.

REQUIRED WORK
1. Inventory Settings IPC services, interfaces, commands, and value types.
2. For each command, identify caller privilege, authorization checks, input structure, and output structure.
3. Trace every variable-length, counted, indexed, enum, boolean, string, and numeric value to its final consumer.
4. Compare validation at the IPC boundary with assumptions at the consumer.
5. Check integer range, signedness, truncation, enum validity, string termination, encoding, length, count, and index handling.
6. Identify values stored persistently and later consumed by a more privileged component.
7. Analyse race conditions between validation, storage, notification, and consumption.
8. Check error paths for partially updated settings or inconsistent state.
9. Reconcile prior Settings reports and correct unsupported privilege or reachability claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_05_SETTINGS_IPC_VALUE_TO_CONSUMER.md

REQUIRED SECTIONS
- Verdict
- Settings IPC inventory
- Caller and authorization matrix
- Value-to-consumer trace table
- Validation-versus-consumer-assumption matrix
- Persistent-value analysis
- Race and partial-update analysis
- Candidate vulnerabilities or exact closure reasoning
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- Every in-scope value is traced to a consumer or marked unresolved.
- Caller privilege is proven for every claimed reachable command.
- Boundary validation and consumer assumptions are compared explicitly.
- Persistent and cross-privilege flows are identified.
- No vulnerability is claimed without caller control, reachable unsafe use, and consequence.

Do not infer privilege from service naming alone.`),
 task(6,'phase6-6-tls-certificate-crl-enforcement','TLS Certificate and CRL Enforcement Closure','certificate','#2ecc71',['TLS','certificate','CRL','validation'],'PHASE6_06_TLS_CERTIFICATE_CRL_ENFORCEMENT.md','Verify certificate, hostname, expiry, chain, and CRL/revocation enforcement end to end, including error-path bypasses.',checklist,`PHASE 6 TASK 6 — TLS CERTIFICATE AND CRL ENFORCEMENT CLOSURE

CONTEXT
Previous reports identified TLS and certificate-validation components, but did not prove end-to-end enforcement of chain validation, hostname verification, expiry, revocation/CRL handling, and error-path behaviour.

OBJECTIVE
Determine whether invalid, expired, revoked, mismatched, or malformed certificates can be accepted, or whether validation errors can be bypassed or downgraded.

REQUIRED WORK
1. Inventory TLS clients, certificate parsers, trust stores, validation callbacks, and CRL/revocation components.
2. Trace certificate data from network input to final accept/reject decision.
3. Verify chain building, trust-anchor selection, signature verification, expiry, key usage, extended key usage, hostname/SAN matching, and algorithm restrictions.
4. Determine whether CRL or other revocation checking is implemented, invoked, cached, updated, and enforced.
5. Analyse behaviour when CRL data is missing, expired, malformed, unreachable, or fails signature validation.
6. Check error paths for fail-open behaviour, ignored return values, partial validation, and fallback to insecure mode.
7. Identify differences between services or firmware variants.
8. Separate certificate parsing memory-safety issues from validation-logic issues.
9. Reconcile prior TLS reports and correct unsupported enforcement claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_06_TLS_CERTIFICATE_CRL_ENFORCEMENT.md

REQUIRED SECTIONS
- Verdict
- TLS and certificate component inventory
- Certificate accept/reject data flow
- Validation-check matrix
- CRL/revocation analysis
- Error-path and fail-open analysis
- Service/variant differences
- Candidate vulnerabilities or exact closure reasoning
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- Every validation check is marked enforced, partially enforced, not enforced, or unresolved.
- CRL behaviour is proven from code paths, not component presence.
- Every error path has a fail-open/fail-closed verdict.
- Network attacker control is distinguished from local configuration control.
- No bypass is claimed without a complete accept-path trace.

Do not claim revocation enforcement merely because CRL code or data exists.`),
 task(7,'phase6-7-ipc-descriptor-authorization','IPC Cross-Service Descriptor and Authorization Reconciliation','ipc','#e84393',['IPC','descriptor','authorization','cross-service'],'PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md','Reconcile descriptor handling and authorization across IPC services to find inconsistent trust boundaries.',checklist,`PHASE 6 TASK 7 — IPC CROSS-SERVICE DESCRIPTOR AND AUTHORIZATION RECONCILIATION

CONTEXT
Previous reports analysed individual IPC services, including BSD and CMIF-related contracts, but did not reconcile descriptor handling, buffer mapping, caller identity, and authorization consistently across services. Inconsistent assumptions between services are a likely source of missed boundary errors.

OBJECTIVE
Build a cross-service IPC trust-boundary model and identify any service where descriptor, buffer, length, count, or caller-authorization handling is weaker than the common contract.

REQUIRED WORK
1. Inventory in-scope IPC services, transports, command dispatchers, and descriptor formats.
2. For each service, document caller identity, privilege checks, session creation, and command authorization.
3. Compare descriptor parsing, buffer mapping, permissions, offset/length validation, count validation, and copy behaviour.
4. Identify services that trust caller-supplied pointers, handles, lengths, counts, types, or object identities.
5. Check for confused-deputy flows where one service forwards caller-controlled data to a more privileged service.
6. Analyse handle/object lifetime across IPC calls, session teardown, and asynchronous completion.
7. Compare error handling and partial-failure behaviour across services.
8. Rank inconsistencies by attacker reachability and potential consequence.
9. Reconcile prior IPC reports and explicitly resolve contradictory contract claims.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_07_IPC_DESCRIPTOR_AUTHORIZATION_RECONCILIATION.md

REQUIRED SECTIONS
- Verdict
- IPC service inventory
- Caller identity and authorization matrix
- Descriptor and buffer-handling matrix
- Cross-service inconsistency analysis
- Confused-deputy analysis
- Handle and session lifetime analysis
- Ranked candidate vulnerabilities or exact closure reasoning
- Corrections to earlier reports
- Remaining unknowns
- Evidence and provenance

ACCEPTANCE CRITERIA
- Every in-scope service appears in both authorization and descriptor matrices.
- Differences from the common contract are explicitly identified.
- Caller privilege and reachability are proven, not assumed.
- Confused-deputy claims include the full forwarding chain.
- No vulnerability is claimed without attacker control, reachable unsafe use, and consequence.

Do not duplicate the BSD pre-handler task; use BSD only as a comparison point where necessary.`),
 task(8,'phase6-8-evidence-ledger-exit-review','Project-Wide Evidence Ledger and Phase 6 Exit Review','layers','#95a5a6',['evidence-ledger','exit-review','reconciliation'],'PHASE6_08_EVIDENCE_LEDGER_EXIT_REVIEW.md','Build the final evidence ledger across all reports and Phase 6 results, with claim status and next-phase decision.',checklist,`PHASE 6 TASK 8 — PROJECT-WIDE EVIDENCE LEDGER AND PHASE 6 EXIT REVIEW

CONTEXT
The project corpus contains approximately 200 report-bearing records, including the 8 Phase 5 reports, with duplicate Markdown contents and some superseded or contradictory claims. Phase 6 Tasks 1–7 are intended to close the highest-value unresolved boundaries.

OBJECTIVE
Create a single authoritative evidence ledger for the whole project and decide, based on evidence, whether Phase 6 closes the current research direction or identifies a justified next phase.

REQUIRED WORK
1. Inventory all reports used, including the 8 Phase 5 reports and all Phase 6 reports.
2. Deduplicate exact duplicate contents and identify near-duplicate or superseding reports.
3. Extract every material security claim and classify it as confirmed, refuted, superseded, unresolved, or unsupported.
4. For each confirmed claim, cite the strongest primary evidence.
5. For each refuted or superseded claim, cite the report that refuted or replaced it.
6. Resolve contradictions between reports or mark them explicitly unresolved.
7. Summarise the final status of WC-01, BSD, Peer_WKC, NFC, Settings IPC, TLS/CRL, and cross-service IPC.
8. State whether any reproducible vulnerability or jailbreak has been demonstrated.
9. Identify only evidence-justified next steps. Do not reopen closed hypotheses without new evidence.
10. Produce a Phase 6 exit decision: close, continue targeted research, or pivot, with reasoning.

DELIVERABLE
Submit one English Markdown report named:
PHASE6_08_EVIDENCE_LEDGER_EXIT_REVIEW.md

REQUIRED SECTIONS
- Executive verdict
- Corpus inventory and deduplication
- Claim-status ledger
- Refuted and superseded claims
- Contradiction resolution
- Final status by research area
- Demonstrated vulnerabilities or explicit none
- Remaining unknowns ranked by value
- Phase 6 exit decision
- Evidence-justified next steps
- Evidence and provenance

ACCEPTANCE CRITERIA
- Report count and deduplication method are explicit.
- Every material claim has a status and evidence citation.
- Contradictions are resolved or explicitly left unresolved.
- Closed hypotheses are not reopened without new evidence.
- The exit decision follows from the ledger, not from speculation.

Do not invent missing report contents. Mark unavailable or unreadable material explicitly.`),
];
export const seedTasks = researchTasks;

/**
 * Task-page UI strings (English only, same for every locale).
 * One typed object on purpose: the previous Object.assign chain let
 * later keys silently overwrite earlier ones (priority/status changed
 * type three times) and a missing key crashed the whole page.
 * tests/tasks-validation.test.mjs asserts every ui.* key used by the
 * components exists here.
 */
const ui = {
  nav: 'Research tasks',
  eyebrow: 'PROJECT ZERO',
  title: 'Research tasks',
  heading: 'Research tasks',
  intro: 'Phase 6 research tasks. Claim a task, copy its AI prompt, and submit the required Markdown report.',
  metaTitle: 'Research tasks',
  metaDescription: 'Phase 6 research tasks for PROJECT ZERO.',
  kicker: 'Phase 6 · evidence-first research',
  subheading: 'Revised Phase 6 tasks based on all project reports, including the Phase 5 reports. Each task includes a ready-to-copy AI prompt and a required Markdown report.',
  phase: 'Phase 6',
  phaseLabel: 'Phase',
  task: 'Task',
  tasks: 'tasks',
  priority: 'Priority',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  priorityLabels: { high: 'High', medium: 'Medium', low: 'Low' },
  status: {
    active: 'Active',
    open: 'Open',
    claimed: 'Claimed',
    'in-progress': 'In progress',
    review: 'In review',
    done: 'Done',
    completed: 'Completed',
  },
  statusLabels: {
    active: 'Active',
    'in-progress': 'In progress',
    review: 'In review',
    done: 'Done',
  },
  available: 'Available',
  free: 'Available',
  taken: 'Claimed',
  claimed: 'Claimed',
  claimedBy: 'Claimed by',
  open: 'Open',
  active: 'Active',
  done: 'Done',
  inProgress: 'In progress',
  reviewed: 'Reviewed',
  assignee: 'Assignee',
  due: 'Due',
  output: 'Required output',
  checklist: 'Checklist',
  prompt: 'AI prompt',
  copy: 'Copy prompt',
  copyPrompt: 'Copy AI prompt',
  copied: 'Copied',
  showPrompt: 'Show AI prompt',
  hidePrompt: 'Hide AI prompt',
  claim: 'Claim task',
  claimHint: 'Enter your name and Discord username to claim this task.',
  claimDone: 'Task claimed.',
  unclaim: 'Release',
  release: 'Release',
  releaseDone: 'Task released.',
  reopen: 'Reopen',
  reopenDone: 'Task reopened.',
  yourName: 'Your name / Discord',
  namePlaceholder: 'Your name',
  discordPlaceholder: 'Discord username',
  name: 'Name',
  discord: 'Discord',
  claiming: 'Claiming...',
  submitReview: 'Submit for review',
  submitReport: 'Submit report',
  submitReportHint: 'Paste the report link or a summary for review.',
  submitReportDone: 'Report submitted for review.',
  reportPlaceholder: 'Report link or summary',
  reportUrl: 'Report URL',
  report: 'Report',
  markDone: 'Mark done',
  doneDone: 'Task marked done.',
  uploadTitle: 'Upload report',
  uploadHint: 'Upload your completed Markdown report or supporting files.',
  uploadReport: 'Upload report',
  dropHere: 'Drop files here',
  chooseFile: 'Choose file',
  chooseFolder: 'Choose folder',
  selectedFiles: 'Selected files',
  clearFiles: 'Clear files',
  uploading: 'Uploading…',
  thankYou: 'Thank you — report received.',
  uploadError: 'Upload failed. Please try again.',
  uploadNotConfigured: 'Upload is not configured.',
  fileTooLarge: 'File is too large.',
  badFileType: 'Unsupported file type.',
  submitted: 'Submitted',
  viewReport: 'View report',
  commonTitle: 'Common rules',
  common: [
    'Work only on your own device and your own firmware dump.',
    'Static analysis first; do not run untrusted payloads. Never include secrets, keys, tokens or personal data in the report.',
    'Separate confirmed facts, strong inferences, and speculation.',
    'Cite exact functions, addresses, offsets, and evidence files.',
    'Submit one self-contained English Markdown report with a verdict at the top.',
  ],
  noteTitle: 'Before you start',
  note: 'Claim a task before working on it so work is not duplicated. Tasks 1–7 can be worked independently; Task 8 is the final evidence ledger and exit review.',
  footerTitle: 'Submit your report',
  footerText: 'Upload the completed Markdown report for your claimed task.',
  backHome: 'Back home',
  all: 'All',
  search: 'Search tasks',
  noTasks: 'No tasks found.',
  save: 'Save',
  cancel: 'Cancel',
  addTask: 'Add task',
  edit: 'Edit',
  delete: 'Delete',
  error: 'Something went wrong. Please try again.',
  success: 'Saved.',
};
export type TasksUi = typeof ui;
export const tasksUi: Record<Locale, TasksUi> = Object.fromEntries(
  locales.map((locale) => [locale, ui]),
) as Record<Locale, TasksUi>;
